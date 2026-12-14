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

const BATCH_FLUSH_MS = 50;
const BATCH_MAX_SIZE = 200;

let client: MqttClient | null = null;
let currentCloudId: string | null = null;
let currentState: MqttStatusEvent["state"] = "disconnected";
let currentWorkMode: WorkMode = "observer";
let lastError: string | undefined;

let messageBuffer: MqttMessageEvent[] = [];
let flushTimer: ReturnType<typeof setTimeout> | null = null;

function broadcast(channel: string, payload: unknown): void {
  for (const win of BrowserWindow.getAllWindows()) {
    if (!win.isDestroyed()) {
      win.webContents.send(channel, payload);
    }
  }
}

function flushMessageBuffer(): void {
  if (flushTimer) {
    clearTimeout(flushTimer);
    flushTimer = null;
  }
  if (messageBuffer.length === 0) return;
  const batch = messageBuffer;
  messageBuffer = [];
  broadcast(IPC_EVENTS.mqttMessagesBatch, batch);
}

function enqueueMessage(message: MqttMessageEvent): void {
  messageBuffer.push(message);
  if (messageBuffer.length >= BATCH_MAX_SIZE) {
    flushMessageBuffer();
    return;
  }
  if (!flushTimer) {
    flushTimer = setTimeout(flushMessageBuffer, BATCH_FLUSH_MS);
  }
}

function clearMessageBuffer(): void {
  if (flushTimer) {
    clearTimeout(flushTimer);
    flushTimer = null;
  }
  messageBuffer = [];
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
  broadcast(IPC_EVENTS.mqttStatus, buildStatus());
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

  const clientId = `lumi_monitor_${Math.random().toString(16).slice(2, 10)}`;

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
      next.subscribe(topic, { qos: 1 }, (err) => {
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
    enqueueMessage({
      cloudId: currentCloudId,
      topic,
      payload: payload.toString("utf-8"),
      timestamp: Date.now(),
    });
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
  await new Promise<void>((resolve, reject) => {
    active.publish(topic, payload, { qos: 1, retain: false }, (err) => {
      if (err) reject(err);
      else resolve();
    });
  });
}
