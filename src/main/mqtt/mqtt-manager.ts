/**
 * 主进程 MQTT 5.0 客户端管理器。
 *
 * - 覆盖 DJI Cloud API 完整双向主题（含 requests / status_reply / drc/down）
 * - 采用 50ms 批处理 IPC 转发（或满 200 条立即冲刷），防止高频 OSD 引发渲染卡顿
 * - 在主进程安全边界强制执行 workMode（observer 模式下拦截任何 publish）
 */
import { BrowserWindow } from "electron";
import mqtt, { type MqttClient } from "mqtt";
import type { CloudConfig } from "../../shared/dji";
import {
  IPC_EVENTS,
  type MqttMessageEvent,
  type MqttStatusEvent,
  type WorkMode,
} from "../../shared/ipc";
import { recordPacket } from "./capture-recorder";
import { mergePartialTelemetryEvent } from "./coalesce";

/** DJI Cloud API 完整双向订阅主题。 */
export const SUBSCRIBE_TOPICS = [
  "thing/product/+/state",
  "thing/product/+/state_reply",
  "thing/product/+/osd",
  "thing/product/+/drc/up",
  "thing/product/+/drc/down",
  "thing/product/+/services",
  "thing/product/+/services_reply",
  "thing/product/+/events",
  "thing/product/+/events_reply",
  "thing/product/+/requests",
  "thing/product/+/requests_reply",
  "sys/product/+/status",
  "sys/product/+/status_reply",
] as const;

const MAIN_FLUSH_MS = 500;
const MAIN_BACKGROUND_FLUSH_MS = 2000;
const DRC_FAST_FLUSH_MS = 40;
const DRC_NORMAL_FLUSH_MS = 100;
const BATCH_MAX_SIZE = 200;
const LOCAL_ECHO_TTL_MS = 5_000;

export type WindowRole = "main" | "drc";

let client: MqttClient | null = null;
let currentCloudId: string | null = null;
let currentState: MqttStatusEvent["state"] = "disconnected";
let currentWorkMode: WorkMode = "observer";
let lastError: string | undefined;

const registeredWindows = new Map<BrowserWindow, WindowRole>();

/** 主窗口独立缓冲（彻底隔离 drc/up 高频流，后台时自动降频防 IPC 积压卡死）。 */
let mainMessageBuffer: MqttMessageEvent[] = [];
let mainCoalescedTelemetry = new Map<string, MqttMessageEvent>();
let mainFlushTimer: ReturnType<typeof setTimeout> | null = null;

/** DRC 飞行子窗口独立缓冲（40ms 低延时直推 drc/up 与控制回执）。 */
let drcMessageBuffer: MqttMessageEvent[] = [];
let drcCoalescedTelemetry = new Map<string, MqttMessageEvent>();
let drcFlushTimer: ReturnType<typeof setTimeout> | null = null;
let drcFlushIsFast = false;

function setCoalescedEvent(
  map: Map<string, MqttMessageEvent>,
  key: string,
  message: MqttMessageEvent,
  mergeDataFields: boolean,
): void {
  if (!mergeDataFields) {
    map.set(key, message);
    return;
  }
  const prev = map.get(key);
  map.set(key, prev ? mergePartialTelemetryEvent(prev, message) : message);
}

let packetSink: ((event: MqttMessageEvent) => void) | null = null;
/**
 * 防止客户端订阅 `+/services` 后，部分 Broker 忽略 MQTT 5.0 `nl: true` 导致
 * 本机 `publish()` 的下行指令被 Broker 回弹再次入库（出现重复的指令下发记录）。
 */
const recentLocalPublishes = new Map<string, number>();

function makePublishKey(cloudId: string, topic: string, payload: string): string {
  return `${cloudId}\0${topic}\0${payload}`;
}

function markLocalPublish(cloudId: string, topic: string, payload: string): string {
  const now = Date.now();
  for (const [k, ts] of recentLocalPublishes) {
    if (now - ts > LOCAL_ECHO_TTL_MS) recentLocalPublishes.delete(k);
  }
  const key = makePublishKey(cloudId, topic, payload);
  recentLocalPublishes.set(key, now);
  return key;
}

function consumeLocalPublishEcho(cloudId: string, topic: string, payload: string): boolean {
  const key = makePublishKey(cloudId, topic, payload);
  const ts = recentLocalPublishes.get(key);
  if (ts == null) return false;
  recentLocalPublishes.delete(key);
  return Date.now() - ts <= LOCAL_ECHO_TTL_MS;
}

export function setPacketSink(sink: ((event: MqttMessageEvent) => void) | null): void {
  packetSink = sink;
}

export function registerWindow(win: BrowserWindow, role: WindowRole): void {
  registeredWindows.set(win, role);
  win.on("closed", () => {
    registeredWindows.delete(win);
  });
  if (role === "main") {
    const flushNow = () => {
      flushMainBuffer();
    };
    win.on("focus", flushNow);
    win.on("restore", flushNow);
    win.on("show", flushNow);
  }
}

function getLiveWindows(role?: WindowRole): BrowserWindow[] {
  const result: BrowserWindow[] = [];
  for (const [win, winRole] of registeredWindows) {
    if (win.isDestroyed()) {
      registeredWindows.delete(win);
      continue;
    }
    if (!role || winRole === role) {
      result.push(win);
    }
  }
  return result;
}

function isMainWindowBackgrounded(): boolean {
  const mainWins = getLiveWindows("main");
  if (mainWins.length === 0) return true;
  const mainWin = mainWins[0]!;
  if (mainWin.isMinimized() || !mainWin.isVisible()) return true;
  const hasActiveDrc = getLiveWindows("drc").some((w) => !w.isMinimized() && w.isVisible());
  return hasActiveDrc && !mainWin.isFocused();
}

const RENDERER_EVENT_METHODS = [
  '"hms"',
  '"joystick_invalid_notify"',
  '"drc_status_notify"',
  '"takeoff_to_point_progress"',
  '"fly_to_point_progress"',
  '"obstacle_avoidance_notify"',
  '"camera_photo_take_progress"',
  '"file_upload_callback"',
];

function extractFastMethodName(payload: string): string {
  const m = payload.match(/"method"\s*:\s*"([^"]+)"/);
  return m?.[1] ?? "";
}

function isCoalescableTelemetryTopic(topic: string): boolean {
  return topic.endsWith("/osd") || topic.endsWith("/state") || topic.endsWith("/drc/up");
}

function isDeviceStateTopic(topic: string, payload: string): boolean {
  if (isCoalescableTelemetryTopic(topic) || topic.endsWith("/status")) {
    return true;
  }
  // 低频指令回执（如 drc_mode_enter / flight_authority_grab / live_* / camera_*）直推渲染层驱动实时反馈
  if (topic.endsWith("/services_reply")) {
    return true;
  }
  // 低频 HMS 健康告警与 DRC 关键事件直推渲染层，驱动告警中心、起飞前体检与 DRC 驾驶舱
  if (topic.endsWith("/events")) {
    return RENDERER_EVENT_METHODS.some((token) => payload.includes(token));
  }
  return false;
}

function sendToWindows(windows: BrowserWindow[], channel: string, payload: unknown): void {
  for (const win of windows) {
    if (!win.isDestroyed()) {
      win.webContents.send(channel, payload);
    }
  }
}

function broadcastStatus(payload: MqttStatusEvent): void {
  const targets = registeredWindows.size > 0 ? getLiveWindows() : BrowserWindow.getAllWindows();
  sendToWindows(targets, IPC_EVENTS.mqttStatus, payload);
}

function flushMainBuffer(): void {
  if (mainFlushTimer) {
    clearTimeout(mainFlushTimer);
    mainFlushTimer = null;
  }
  if (mainMessageBuffer.length === 0 && mainCoalescedTelemetry.size === 0) return;
  const mainWins = getLiveWindows("main");
  if (mainWins.length === 0) {
    mainMessageBuffer = [];
    mainCoalescedTelemetry = new Map();
    return;
  }
  const batch = [...mainMessageBuffer, ...mainCoalescedTelemetry.values()];
  mainMessageBuffer = [];
  mainCoalescedTelemetry = new Map();
  sendToWindows(mainWins, IPC_EVENTS.mqttMessagesBatch, batch);
}

function flushDrcBuffer(): void {
  if (drcFlushTimer) {
    clearTimeout(drcFlushTimer);
    drcFlushTimer = null;
  }
  drcFlushIsFast = false;
  if (drcMessageBuffer.length === 0 && drcCoalescedTelemetry.size === 0) return;
  const drcWins = getLiveWindows("drc");
  if (drcWins.length === 0) {
    drcMessageBuffer = [];
    drcCoalescedTelemetry = new Map();
    return;
  }
  const batch = [...drcMessageBuffer, ...drcCoalescedTelemetry.values()];
  drcMessageBuffer = [];
  drcCoalescedTelemetry = new Map();
  sendToWindows(drcWins, IPC_EVENTS.mqttMessagesBatch, batch);
}

function isMainWindowTopic(topic: string, payload: string): boolean {
  if (topic.endsWith("/osd") || topic.endsWith("/state") || topic.endsWith("/status")) {
    return true;
  }
  if (topic.endsWith("/events")) {
    return payload.includes('"hms"');
  }
  return false;
}

function enqueueTelemetryForRenderer(message: MqttMessageEvent): void {
  // 只有影响设备看板状态树与 HMS/DRC 告警的频道才推给渲染进程，全量抓包留在主进程 SQLite
  if (!isDeviceStateTopic(message.topic, message.payload)) return;

  const isDrcUp = message.topic.endsWith("/drc/up");
  const isPartialOsdOrState = message.topic.endsWith("/osd") || message.topic.endsWith("/state");
  const isCoalescable = isCoalescableTelemetryTopic(message.topic);
  const coalesceKey = isDrcUp
    ? `${message.cloudId}:${message.topic}:${extractFastMethodName(message.payload)}`
    : `${message.cloudId}:${message.topic}`;

  // 1. DRC 子窗口：仅在存在活跃 DRC 窗口时入队，以 40ms 低延时直推 drc/up 与控制回执
  if (getLiveWindows("drc").length > 0) {
    if (isCoalescable) {
      setCoalescedEvent(drcCoalescedTelemetry, coalesceKey, message, isPartialOsdOrState);
    } else {
      drcMessageBuffer.push(message);
      if (drcMessageBuffer.length > BATCH_MAX_SIZE) {
        drcMessageBuffer.splice(0, drcMessageBuffer.length - BATCH_MAX_SIZE);
      }
    }
    if (drcMessageBuffer.length + drcCoalescedTelemetry.size >= BATCH_MAX_SIZE) {
      flushDrcBuffer();
    } else if (!drcFlushTimer) {
      drcFlushIsFast = isDrcUp;
      drcFlushTimer = setTimeout(flushDrcBuffer, isDrcUp ? DRC_FAST_FLUSH_MS : DRC_NORMAL_FLUSH_MS);
    } else if (isDrcUp && !drcFlushIsFast) {
      // 防止常规 osd/state 启动的慢定时器把后续到达的 10Hz drc/up 憋住造成位姿台阶跳变
      clearTimeout(drcFlushTimer);
      drcFlushIsFast = true;
      drcFlushTimer = setTimeout(flushDrcBuffer, DRC_FAST_FLUSH_MS);
    }
  }

  // 2. 主窗口：仅接收 osd / state / status / hms（彻底过滤 drc/up、services_reply 与 DRC 专属事件）
  //    osd / state 按字段合并防多子帧互覆，hms 按 topic 覆盖合并，前台 500ms / 后台 2000ms 冲刷
  if (isMainWindowTopic(message.topic, message.payload) && getLiveWindows("main").length > 0) {
    const mainCoalesce = isCoalescable || message.topic.endsWith("/events");
    if (mainCoalesce) {
      setCoalescedEvent(mainCoalescedTelemetry, coalesceKey, message, isPartialOsdOrState);
    } else {
      mainMessageBuffer.push(message);
      if (mainMessageBuffer.length > 50) {
        mainMessageBuffer.splice(0, mainMessageBuffer.length - 50);
      }
    }
    const backgrounded = isMainWindowBackgrounded();
    if (!backgrounded && mainMessageBuffer.length + mainCoalescedTelemetry.size >= BATCH_MAX_SIZE) {
      flushMainBuffer();
    } else if (!mainFlushTimer) {
      mainFlushTimer = setTimeout(
        flushMainBuffer,
        backgrounded ? MAIN_BACKGROUND_FLUSH_MS : MAIN_FLUSH_MS,
      );
    }
  }
}

function clearMessageBuffer(): void {
  if (mainFlushTimer) {
    clearTimeout(mainFlushTimer);
    mainFlushTimer = null;
  }
  if (drcFlushTimer) {
    clearTimeout(drcFlushTimer);
    drcFlushTimer = null;
  }
  mainMessageBuffer = [];
  mainCoalescedTelemetry = new Map();
  drcMessageBuffer = [];
  drcCoalescedTelemetry = new Map();
}

function buildStatus(): MqttStatusEvent {
  return {
    cloudId: currentCloudId,
    state: currentState,
    protocolVersion: 5,
    error: lastError,
  };
}

function setState(state: MqttStatusEvent["state"], error?: string): void {
  currentState = state;
  lastError = error;
  broadcastStatus(buildStatus());
}

export function setWorkMode(mode: WorkMode): void {
  currentWorkMode = mode;
}

export function getWorkMode(): WorkMode {
  return currentWorkMode;
}

export function getStatus(): MqttStatusEvent {
  return buildStatus();
}

/** 断开当前连接（若有）。 */
export async function disconnect(): Promise<void> {
  clearMessageBuffer();
  recentLocalPublishes.clear();
  const existing = client;
  client = null;
  if (!existing) {
    return;
  }
  await new Promise<void>((resolve) => {
    existing.end(true, {}, () => resolve());
  });
  setState("disconnected");
  currentCloudId = null;
}

/** 连接（或切换）到指定 Cloud，使用 MQTT 5.0。 */
export async function connect(cloud: CloudConfig): Promise<void> {
  await disconnect();

  currentCloudId = cloud.id;
  setState("connecting");

  const clientId = `lumidock_monitor_${Math.random().toString(16).slice(2, 10)}`;

  const next = mqtt.connect(cloud.brokerUrl, {
    protocolVersion: 5,
    clientId,
    username: cloud.username || undefined,
    password: cloud.password || undefined,
    clean: true,
    keepalive: 60,
    reconnectPeriod: 4000,
    connectTimeout: 10_000,
    properties: {
      sessionExpiryInterval: 0,
    },
  });

  client = next;

  next.on("connect", () => {
    if (client !== next) return;
    setState("connected");
    for (const topic of SUBSCRIBE_TOPICS) {
      // MQTT 5.0 nl (No Local): 不回弹本客户端自己发布的下行报文，同时保留监控其他端下发的能力
      next.subscribe(topic, { qos: 1, nl: true }, (err) => {
        if (err) {
          console.error(`[mqtt] subscribe failed: ${topic}`, err.message);
        }
      });
    }
  });

  next.on("reconnect", () => {
    if (client !== next) return;
    setState("reconnecting");
  });

  next.on("close", () => {
    if (client !== next) return;
    if (currentState !== "error") {
      setState("disconnected");
    }
  });

  next.on("error", (err: Error) => {
    if (client !== next) return;
    setState("error", err.message);
  });

  next.on("message", (topic, payload) => {
    if (client !== next || currentCloudId == null) return;
    const payloadStr = payload.toString("utf-8");
    if (consumeLocalPublishEcho(currentCloudId, topic, payloadStr)) {
      return;
    }
    const msg: MqttMessageEvent = {
      cloudId: currentCloudId,
      topic,
      payload: payloadStr,
      timestamp: Date.now(),
    };
    recordPacket(msg);
    packetSink?.(msg);
    enqueueTelemetryForRenderer(msg);
  });
}

/** 向指定 topic 发布报文（QoS 1），在只读观测模式下强制拦截。 */
export async function publish(topic: string, payload: string): Promise<void> {
  if (currentWorkMode === "observer") {
    throw new Error("当前处于只读观测模式（Safe Observer），已拦截下行指令发布");
  }
  const active = client;
  if (!active || currentState !== "connected") {
    throw new Error("MQTT 未连接，无法发送指令");
  }
  const publishCloudId = currentCloudId;
  const dedupKey = publishCloudId != null ? markLocalPublish(publishCloudId, topic, payload) : null;
  try {
    await new Promise<void>((resolve, reject) => {
      active.publish(topic, payload, { qos: 1, retain: false }, (err) => {
        if (err) reject(err);
        else resolve();
      });
    });
  } catch (error) {
    if (dedupKey) recentLocalPublishes.delete(dedupKey);
    throw error;
  }

  // 回显本地发出的下行报文到录制流与 SQLite 引擎，便于事务链准确计算 RTT
  if (publishCloudId != null) {
    const echo: MqttMessageEvent = {
      cloudId: publishCloudId,
      topic,
      payload,
      timestamp: Date.now(),
    };
    recordPacket(echo);
    packetSink?.(echo);
  }
}
