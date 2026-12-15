/**
 * DJI Cloud API 指令飞行（DRC）与直播图传协议引擎。
 *
 * 严格对齐 docs/dock2/drc.md、docs/dock3/drc.md、docs/dock4/drc.md 与 live.md：
 * - 所有 services 下行报文均携带唯一 tid / bid / timestamp 与非空 data 对象
 * - drc/down 杆量控制（stick_control）严格约束在 [364, 1684]（1024 回中）
 * - 解析 drc/up（osd_info_push / hsi_info_push / delay_info_push / heart_beat）
 *   与 events（joystick_invalid_notify / takeoff_to_point_progress / fly_to_point_progress / drc_status_notify）
 */
import type { CloudConfig } from "../dji";
import { lookupErrorCode } from "./inspector";
import type { MonitoredAircraft, MonitoredDock } from "./types";

export const DRC_STICK_MIN = 364;
export const DRC_STICK_CENTER = 1024;
export const DRC_STICK_MAX = 1684;
export const DRC_STICK_SPAN = 660;
export const DRC_HEARTBEAT_INTERVAL_MS = 1000;
export const DRC_CONTROL_INTERVAL_MS = 100; // 10 Hz（官方推荐 5–10 Hz）
export const DRC_HSI_CLEAR_MM = 60000;

export type DrcControlMode = "stick_control" | "drone_control";
export type DrcSensitivityPreset = "precision" | "standard" | "sport";

export const DRC_SENSITIVITY_SCALE: Record<DrcSensitivityPreset, number> = {
  precision: 0.35,
  standard: 0.65,
  sport: 1.0,
};

export interface DrcStickState {
  roll: number;
  pitch: number;
  throttle: number;
  yaw: number;
  gimbal_pitch: number;
}

export interface DrcNormalizedAxes {
  /** 左右横滚 [-1, 1]，正值向右 */
  roll: number;
  /** 前后俯仰 [-1, 1]，正值向前 */
  pitch: number;
  /** 上下升降 [-1, 1]，正值上升 */
  throttle: number;
  /** 左右偏航 [-1, 1]，正值顺时针 */
  yaw: number;
  /** 云台俯仰 [-1, 1]，正值抬头 */
  gimbalPitch: number;
}

export interface DrcBrokerConfig {
  address: string;
  client_id: string;
  username: string;
  password: string;
  expire_time: number;
  enable_tls: boolean;
}

export interface DrcModeEnterParams {
  mqtt_broker: DrcBrokerConfig;
  osd_frequency: number;
  hsi_frequency: number;
}

export interface DrcTakeoffParams {
  target_latitude: number;
  target_longitude: number;
  target_height: number;
  security_takeoff_height: number;
  rth_mode: number;
  rth_altitude: number;
  rc_lost_action: number;
  commander_mode_lost_action: number;
  commander_flight_mode: number;
  commander_flight_height: number;
  max_speed: number;
  flight_safety_advance_check?: boolean;
}

export interface DrcFlyToParams {
  latitude: number;
  longitude: number;
  height: number;
  max_speed: number;
}

export interface DrcHsiSnapshot {
  upDistanceMm: number | null;
  downDistanceMm: number | null;
  frontMm: number | null;
  rightMm: number | null;
  backMm: number | null;
  leftMm: number | null;
  aroundDistancesMm: number[];
  upEnable: boolean;
  upWork: boolean;
  downEnable: boolean;
  downWork: boolean;
  horizontalEnable: boolean;
  horizontalWork: boolean;
  updatedAt: number;
}

export interface DrcDelaySnapshot {
  sdrCmdDelayMs: number | null;
  stickDelayMs: number | null;
  liveviewDelays: Array<{ videoId: string; delayMs: number }>;
  updatedAt: number;
}

export interface DrcOsdSnapshot {
  attitudeHead: number | null;
  latitude: number | null;
  longitude: number | null;
  height: number | null;
  elevation: number | null;
  ultrasonicHeight: number | null;
  speedX: number | null;
  speedY: number | null;
  speedZ: number | null;
  horizontalSpeed: number | null;
  verticalSpeed: number | null;
  homeDistance: number | null;
  windSpeed: number | null;
  gimbalPitch: number | null;
  gimbalRoll: number | null;
  gimbalYaw: number | null;
  updatedAt: number;
}

export interface DrcTaskProgressSnapshot {
  kind: "takeoff" | "flyto";
  status: string;
  result: number;
  remainingDistance: number | null;
  remainingTime: number | null;
  updatedAt: number;
}

export const JOYSTICK_INVALID_REASONS: Record<number, string> = {
  0: "遥控器或链路失联",
  1: "触发低电量返航，杆量接管中止",
  2: "触发低电量强制降落",
  3: "靠近限飞区，杆量被限制",
  4: "遥控器夺权（例如触发返航或 B 控接管）",
};

export const DRC_STATE_LABELS: Record<number, string> = {
  0: "未连接",
  1: "连接中",
  2: "已连接",
};

export function createNeutralStick(): DrcStickState {
  return {
    roll: DRC_STICK_CENTER,
    pitch: DRC_STICK_CENTER,
    throttle: DRC_STICK_CENTER,
    yaw: DRC_STICK_CENTER,
    gimbal_pitch: DRC_STICK_CENTER,
  };
}

export function createZeroAxes(): DrcNormalizedAxes {
  return {
    roll: 0,
    pitch: 0,
    throttle: 0,
    yaw: 0,
    gimbalPitch: 0,
  };
}

export function clampStickValue(value: number): number {
  if (!Number.isFinite(value)) return DRC_STICK_CENTER;
  return Math.max(DRC_STICK_MIN, Math.min(DRC_STICK_MAX, Math.round(value)));
}

export function isStickNeutral(stick: DrcStickState): boolean {
  return (
    stick.roll === DRC_STICK_CENTER &&
    stick.pitch === DRC_STICK_CENTER &&
    stick.throttle === DRC_STICK_CENTER &&
    stick.yaw === DRC_STICK_CENTER &&
    stick.gimbal_pitch === DRC_STICK_CENTER
  );
}

/**
 * 将归一化摇杆/按键/手柄轴 [-1, 1] 转换为 DJI stick_control 整数 [364, 1684]。
 */
export function normalizeAxisToStick(
  normalized: number,
  sensitivity: DrcSensitivityPreset = "standard",
  deadzone = 0.06,
): number {
  if (!Number.isFinite(normalized)) return DRC_STICK_CENTER;
  const clamped = Math.max(-1, Math.min(1, normalized));
  if (Math.abs(clamped) < deadzone) return DRC_STICK_CENTER;
  const scale = DRC_SENSITIVITY_SCALE[sensitivity];
  const rescaled =
    (Math.sign(clamped) * (Math.abs(clamped) - deadzone)) / Math.max(0.01, 1 - deadzone);
  return clampStickValue(DRC_STICK_CENTER + rescaled * scale * DRC_STICK_SPAN);
}

/**
 * 合并屏幕虚拟摇杆、键盘与物理手柄输入（按通道取幅值更大的有效输入）。
 */
export function mergeNormalizedAxes(
  ...sources: ReadonlyArray<Partial<DrcNormalizedAxes>>
): DrcNormalizedAxes {
  const out = createZeroAxes();
  const keys: Array<keyof DrcNormalizedAxes> = ["roll", "pitch", "throttle", "yaw", "gimbalPitch"];
  for (const key of keys) {
    let best = 0;
    for (const src of sources) {
      const val = src[key];
      if (typeof val === "number" && Number.isFinite(val) && Math.abs(val) > Math.abs(best)) {
        best = Math.max(-1, Math.min(1, val));
      }
    }
    out[key] = best;
  }
  return out;
}

export function axesToStickState(
  axes: DrcNormalizedAxes,
  sensitivity: DrcSensitivityPreset = "standard",
): DrcStickState {
  return {
    roll: normalizeAxisToStick(axes.roll, sensitivity),
    pitch: normalizeAxisToStick(axes.pitch, sensitivity),
    throttle: normalizeAxisToStick(axes.throttle, sensitivity),
    yaw: normalizeAxisToStick(axes.yaw, sensitivity),
    gimbal_pitch: normalizeAxisToStick(axes.gimbalPitch, sensitivity),
  };
}

/**
 * 将归一化轴转换为兼容旧协议 `drone_control` 的速度向量。
 */
export function axesToDroneVelocity(
  axes: DrcNormalizedAxes,
  sensitivity: DrcSensitivityPreset = "standard",
): { x: number; y: number; h: number; w: number } {
  const scale = DRC_SENSITIVITY_SCALE[sensitivity];
  const round2 = (n: number) => Math.round(n * 100) / 100;
  return {
    x: round2(axes.pitch * 15 * scale),
    y: round2(axes.roll * 15 * scale),
    h: round2(axes.throttle * (axes.throttle >= 0 ? 5 : 4) * scale),
    w: round2(axes.yaw * 60 * scale),
  };
}

/**
 * 从当前已连接的 CloudConfig 自动推导 `drc_mode_enter.data.mqtt_broker`。
 * 协议要求 address 为 `host:port`（不含 mqtt:// 前缀），expire_time 为秒级 Unix 时间戳。
 */
export function deriveDrcBrokerFromCloud(
  cloud: CloudConfig | null,
  gatewaySn: string,
  nowMs = Date.now(),
): DrcBrokerConfig {
  const safeSn = gatewaySn.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 24) || "dock";
  const fallback: DrcBrokerConfig = {
    address: "127.0.0.1:1883",
    client_id: `drc-${safeSn}`,
    username: cloud?.username ?? "",
    password: cloud?.password ?? "",
    expire_time: Math.floor(nowMs / 1000) + 3600,
    enable_tls: false,
  };
  if (!cloud?.brokerUrl) return fallback;
  try {
    const u = new URL(cloud.brokerUrl);
    const isTls = u.protocol === "mqtts:" || u.protocol === "wss:" || u.protocol === "ssl:";
    const defaultPort = isTls ? "8883" : "1883";
    const port = u.port || defaultPort;
    return {
      address: `${u.hostname}:${port}`,
      client_id: `drc-${safeSn}`,
      username: cloud.username ?? "",
      password: cloud.password ?? "",
      expire_time: Math.floor(nowMs / 1000) + 3600,
      enable_tls: isTls,
    };
  } catch {
    return fallback;
  }
}

function makeUuid(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `lumidock-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/** 构造符合 DJI Cloud API 规范的 services 下行报文（必带唯一 tid/bid 与 data 对象）。 */
export function buildDrcServicePayload(
  method: string,
  data: Record<string, unknown> = {},
): Record<string, unknown> {
  return {
    tid: makeUuid(),
    bid: makeUuid(),
    timestamp: Date.now(),
    method,
    data,
  };
}

export function buildDrcModeEnterPayload(params: DrcModeEnterParams): Record<string, unknown> {
  return buildDrcServicePayload("drc_mode_enter", {
    mqtt_broker: {
      address: params.mqtt_broker.address.trim(),
      client_id: params.mqtt_broker.client_id.trim(),
      username: params.mqtt_broker.username,
      password: params.mqtt_broker.password,
      expire_time: Math.trunc(params.mqtt_broker.expire_time),
      enable_tls: Boolean(params.mqtt_broker.enable_tls),
    },
    osd_frequency: Math.max(1, Math.min(30, Math.round(params.osd_frequency))),
    hsi_frequency: Math.max(1, Math.min(30, Math.round(params.hsi_frequency))),
  });
}

export function buildDrcModeExitPayload(): Record<string, unknown> {
  return buildDrcServicePayload("drc_mode_exit", {});
}

export function buildFlightAuthorityGrabPayload(): Record<string, unknown> {
  return buildDrcServicePayload("flight_authority_grab", {});
}

export function buildPayloadAuthorityGrabPayload(payloadIndex: string): Record<string, unknown> {
  return buildDrcServicePayload("payload_authority_grab", {
    payload_index: payloadIndex,
  });
}

export function buildStickControlPayload(
  seq: number,
  stick: DrcStickState,
): Record<string, unknown> {
  return {
    seq,
    method: "stick_control",
    data: {
      roll: clampStickValue(stick.roll),
      pitch: clampStickValue(stick.pitch),
      throttle: clampStickValue(stick.throttle),
      yaw: clampStickValue(stick.yaw),
      gimbal_pitch: clampStickValue(stick.gimbal_pitch),
    },
  };
}

export function buildDroneControlPayload(
  seq: number,
  velocity: { x: number; y: number; h: number; w: number },
): Record<string, unknown> {
  return {
    method: "drone_control",
    data: {
      seq,
      x: Math.max(-17, Math.min(17, velocity.x)),
      y: Math.max(-17, Math.min(17, velocity.y)),
      h: Math.max(-4, Math.min(5, velocity.h)),
      w: Math.max(-90, Math.min(90, velocity.w)),
    },
  };
}

export function buildDrcHeartbeatPayload(
  seq: number,
  timestamp = Date.now(),
): Record<string, unknown> {
  return {
    seq,
    method: "heart_beat",
    data: {
      timestamp,
    },
  };
}

/** 紧急刹停悬停（DJI 协议 `drone_emergency_stop`：立即停止飞行器当前运动并悬停，并非空中停桨）。 */
export function buildDroneEmergencyStopPayload(): Record<string, unknown> {
  return {
    method: "drone_emergency_stop",
    data: {},
  };
}

/** 设置指令飞行最大水平速度（`drc_set_flying_max_speed`，单位 m/s，范围 1~15）。 */
export function buildDrcSetFlyingMaxSpeedPayload(speed: number): Record<string, unknown> {
  return {
    method: "drc_set_flying_max_speed",
    data: {
      speed: Math.max(1, Math.min(15, Number(speed.toFixed(1)))),
    },
  };
}

export function buildTakeoffToPointPayload(params: DrcTakeoffParams): Record<string, unknown> {
  return buildDrcServicePayload("takeoff_to_point", {
    flight_id: makeUuid(),
    target_latitude: params.target_latitude,
    target_longitude: params.target_longitude,
    target_height: params.target_height,
    security_takeoff_height: params.security_takeoff_height,
    rth_mode: params.rth_mode,
    rth_altitude: params.rth_altitude,
    rc_lost_action: params.rc_lost_action,
    commander_mode_lost_action: params.commander_mode_lost_action,
    commander_flight_mode: params.commander_flight_mode,
    commander_flight_height: params.commander_flight_height,
    max_speed: params.max_speed,
    ...(typeof params.flight_safety_advance_check === "boolean"
      ? { flight_safety_advance_check: params.flight_safety_advance_check }
      : {}),
  });
}

export function buildFlyToPointPayload(params: DrcFlyToParams): Record<string, unknown> {
  return buildDrcServicePayload("fly_to_point", {
    fly_to_id: makeUuid(),
    max_speed: Math.max(1, Math.min(15, Math.round(params.max_speed))),
    points: [
      {
        latitude: params.latitude,
        longitude: params.longitude,
        height: params.height,
      },
    ],
  });
}

export function buildFlyToPointStopPayload(): Record<string, unknown> {
  return buildDrcServicePayload("fly_to_point_stop", {});
}

export function buildReturnHomePayload(): Record<string, unknown> {
  return buildDrcServicePayload("return_home", {});
}

export function buildReturnHomeCancelPayload(): Record<string, unknown> {
  return buildDrcServicePayload("return_home_cancel", {});
}

export function buildLiveStartPushPayload(params: {
  urlType: number;
  url: string;
  videoId: string;
  videoQuality: number;
}): Record<string, unknown> {
  return buildDrcServicePayload("live_start_push", {
    url_type: params.urlType,
    url: params.url.trim(),
    video_id: params.videoId.trim(),
    video_quality: params.videoQuality,
  });
}

export function buildLiveStopPushPayload(videoId: string): Record<string, unknown> {
  return buildDrcServicePayload("live_stop_push", {
    video_id: videoId.trim(),
  });
}

export function buildLiveSetQualityPayload(
  videoId: string,
  videoQuality: number,
): Record<string, unknown> {
  return buildDrcServicePayload("live_set_quality", {
    video_id: videoId.trim(),
    video_quality: videoQuality,
  });
}

export function buildLiveLensChangePayload(
  videoType: "wide" | "zoom" | "ir" | "normal",
  extra?: { payloadIndex?: string; videoId?: string },
): Record<string, unknown> {
  return buildDrcServicePayload("live_lens_change", {
    video_type: videoType,
    ...(extra?.payloadIndex ? { payload_index: extra.payloadIndex } : {}),
    ...(extra?.videoId ? { video_id: extra.videoId } : {}),
  });
}

export function buildLiveCameraChangePayload(
  videoId: string,
  cameraPosition: 0 | 1,
): Record<string, unknown> {
  return buildDrcServicePayload("live_camera_change", {
    video_id: videoId.trim(),
    camera_position: cameraPosition,
  });
}

export function buildCameraAimPayload(params: {
  payloadIndex: string;
  cameraType: "wide" | "zoom" | "ir";
  locked: boolean;
  x: number;
  y: number;
}): Record<string, unknown> {
  return buildDrcServicePayload("camera_aim", {
    payload_index: params.payloadIndex,
    camera_type: params.cameraType,
    locked: params.locked,
    x: Math.max(0, Math.min(1, Number(params.x.toFixed(4)))),
    y: Math.max(0, Math.min(1, Number(params.y.toFixed(4)))),
  });
}

/**
 * 负载控制 — 画面拖动控制（`camera_screen_drag`）。
 * - `locked: false` 仅云台转，机身不转（`yaw_speed` 生效）
 * - `locked: true` 锁定机头，云台和机身一起转
 * - `pitch_speed` / `yaw_speed` 单位为 degree/s；松手时发送 `(0, 0)` 立即停止云台转动
 */
export function buildCameraScreenDragPayload(params: {
  payloadIndex: string;
  locked: boolean;
  pitchSpeed: number;
  yawSpeed: number;
}): Record<string, unknown> {
  const clampDegPerSec = (v: number) =>
    Number.isFinite(v) ? Math.max(-60, Math.min(60, Math.round(v * 10) / 10)) : 0;
  return buildDrcServicePayload("camera_screen_drag", {
    payload_index: params.payloadIndex,
    locked: Boolean(params.locked),
    pitch_speed: clampDegPerSec(params.pitchSpeed),
    yaw_speed: clampDegPerSec(params.yawSpeed),
  });
}

export function buildCameraFocalLengthPayload(params: {
  payloadIndex: string;
  cameraType: "zoom" | "ir";
  zoomFactor: number;
}): Record<string, unknown> {
  return buildDrcServicePayload("camera_focal_length_set", {
    payload_index: params.payloadIndex,
    camera_type: params.cameraType,
    zoom_factor: Math.max(1, Math.min(200, params.zoomFactor)),
  });
}

export function buildGimbalResetPayload(
  payloadIndex: string,
  resetMode: 0 | 1 | 2 | 3,
): Record<string, unknown> {
  return buildDrcServicePayload("gimbal_reset", {
    payload_index: payloadIndex,
    reset_mode: resetMode,
  });
}

export function buildCameraModeSwitchPayload(
  payloadIndex: string,
  cameraMode: 0 | 1 | 2 | 3,
): Record<string, unknown> {
  return buildDrcServicePayload("camera_mode_switch", {
    payload_index: payloadIndex,
    camera_mode: cameraMode,
  });
}

function asFiniteNumber(v: unknown): number | null {
  return typeof v === "number" && Number.isFinite(v) ? v : null;
}

function minValidDistanceMm(values: number[]): number | null {
  let best: number | null = null;
  for (const v of values) {
    if (!Number.isFinite(v) || v <= 0 || v >= DRC_HSI_CLEAR_MM) continue;
    if (best === null || v < best) best = v;
  }
  return best;
}

/**
 * 解析 `drc/up` 中的 `hsi_info_push`，提取六向最近障碍物距离（mm）。
 * 兼容官方文档表格键名 `around_distances` 与示例键名 `around_distance`，
 * 同时兼容 360° 数组与 4 元素 TOF 数组。
 */
export function parseDrcHsiPush(
  data: Record<string, unknown>,
  timestamp = Date.now(),
): DrcHsiSnapshot {
  const rawAround = Array.isArray(data.around_distances)
    ? data.around_distances
    : Array.isArray(data.around_distance)
      ? data.around_distance
      : [];
  const around = rawAround.filter((n): n is number => typeof n === "number" && Number.isFinite(n));

  let frontMm: number | null = null;
  let rightMm: number | null = null;
  let backMm: number | null = null;
  let leftMm: number | null = null;

  if (around.length === 4) {
    // 夜间 TOF 4 方向回退：[front, right, back, left]
    frontMm = minValidDistanceMm([around[0]!]);
    rightMm = minValidDistanceMm([around[1]!]);
    backMm = minValidDistanceMm([around[2]!]);
    leftMm = minValidDistanceMm([around[3]!]);
  } else if (around.length >= 8) {
    const n = around.length;
    const frontSector: number[] = [];
    const rightSector: number[] = [];
    const backSector: number[] = [];
    const leftSector: number[] = [];
    for (let i = 0; i < n; i++) {
      const deg = (i / n) * 360;
      const d = around[i]!;
      if (deg < 45 || deg >= 315) frontSector.push(d);
      else if (deg >= 45 && deg < 135) rightSector.push(d);
      else if (deg >= 135 && deg < 225) backSector.push(d);
      else leftSector.push(d);
    }
    frontMm = minValidDistanceMm(frontSector);
    rightMm = minValidDistanceMm(rightSector);
    backMm = minValidDistanceMm(backSector);
    leftMm = minValidDistanceMm(leftSector);
  }

  const rawUp = asFiniteNumber(data.up_distance);
  const rawDown = asFiniteNumber(data.down_distance);

  return {
    upDistanceMm: rawUp !== null && rawUp > 0 && rawUp < DRC_HSI_CLEAR_MM ? rawUp : null,
    downDistanceMm: rawDown !== null && rawDown > 0 && rawDown < DRC_HSI_CLEAR_MM ? rawDown : null,
    frontMm,
    rightMm,
    backMm,
    leftMm,
    aroundDistancesMm: around,
    upEnable: Boolean(data.up_enable),
    upWork: Boolean(data.up_work),
    downEnable: Boolean(data.down_enable),
    downWork: Boolean(data.down_work),
    horizontalEnable: Boolean(data.horizontal_enable),
    horizontalWork: Boolean(data.horizontal_work),
    updatedAt: timestamp,
  };
}

export function parseDrcDelayPush(
  data: Record<string, unknown>,
  timestamp = Date.now(),
): DrcDelaySnapshot {
  const rawList = Array.isArray(data.liveview_delay_list) ? data.liveview_delay_list : [];
  const liveviewDelays: Array<{ videoId: string; delayMs: number }> = [];
  for (const item of rawList) {
    if (!item || typeof item !== "object") continue;
    const rec = item as Record<string, unknown>;
    const videoId = typeof rec.video_id === "string" ? rec.video_id : "";
    const delayMs = asFiniteNumber(rec.liveview_delay_time);
    if (videoId && delayMs !== null) {
      liveviewDelays.push({ videoId, delayMs });
    }
  }
  return {
    sdrCmdDelayMs: asFiniteNumber(data.sdr_cmd_delay),
    stickDelayMs: asFiniteNumber(data.stick_delay),
    liveviewDelays,
    updatedAt: timestamp,
  };
}

export function parseDrcOsdPush(
  data: Record<string, unknown>,
  timestamp = Date.now(),
): DrcOsdSnapshot {
  const speedX = asFiniteNumber(data.speed_x);
  const speedY = asFiniteNumber(data.speed_y);
  const speedZ = asFiniteNumber(data.speed_z);
  const horizontalSpeed =
    asFiniteNumber(data.horizontal_speed) ??
    (speedX !== null && speedY !== null ? Math.hypot(speedX, speedY) : null);
  const verticalSpeed = asFiniteNumber(data.vertical_speed) ?? speedZ;

  return {
    attitudeHead: asFiniteNumber(data.attitude_head),
    latitude: asFiniteNumber(data.latitude),
    longitude: asFiniteNumber(data.longitude),
    height: asFiniteNumber(data.height),
    elevation: asFiniteNumber(data.elevation),
    ultrasonicHeight: asFiniteNumber(data.ultrasonic_height),
    speedX,
    speedY,
    speedZ,
    horizontalSpeed,
    verticalSpeed,
    homeDistance: asFiniteNumber(data.home_distance),
    windSpeed: asFiniteNumber(data.wind_speed),
    gimbalPitch: asFiniteNumber(data.gimbal_pitch),
    gimbalRoll: asFiniteNumber(data.gimbal_roll),
    gimbalYaw: asFiniteNumber(data.gimbal_yaw),
    updatedAt: timestamp,
  };
}

/**
 * 从当前机场/飞行器的 OSD 或已知机型推导候选 payload_index（负载云台索引）列表。
 */
export function extractCandidatePayloads(
  dock: MonitoredDock | null,
  aircraft: MonitoredAircraft | null,
): Array<{ value: string; label: string }> {
  const found = new Map<string, string>();
  const add = (index: string, label: string) => {
    if (index && !found.has(index)) found.set(index, label);
  };

  // 1. 优先从飞行器实时 OSD 对象键或 payloads / cameras 字段中自动发现 payload_index
  const rawAircraft = (aircraft ?? {}) as unknown as Record<string, unknown>;
  for (const key of Object.keys(rawAircraft)) {
    if (/^\d+-\d+-\d+$/.test(key)) {
      add(key, `${key} (实时发现)`);
    }
  }
  const rawPayloads = rawAircraft.payloads ?? rawAircraft.cameras;
  if (Array.isArray(rawPayloads)) {
    for (const p of rawPayloads) {
      if (p && typeof p === "object") {
        const rec = p as Record<string, unknown>;
        const idx = rec.payload_index ?? rec.camera_index;
        if (typeof idx === "string" && /^\d+-\d+-\d+$/.test(idx)) {
          add(idx, `${idx} (飞行器负载)`);
        }
      }
    }
  }

  // 2. 按已识别的 Dock 2 / Dock 3 / Dock 4 常见云台负载索引补充
  const gen = dock?.generation;
  if (gen === "dock3") {
    add("99-0-0", "99-0-0 · M4TD 红外多光负载 (Dock 3)");
    add("98-0-0", "98-0-0 · M4D 广角长焦负载 (Dock 3)");
  } else if (gen === "dock2") {
    add("81-0-0", "81-0-0 · M3TD 红外多光负载 (Dock 2)");
    add("80-0-0", "80-0-0 · M3D 广角长焦负载 (Dock 2)");
  } else if (gen === "dock4") {
    add("100-0-0", "100-0-0 · M5TD 多光负载 (Dock 4)");
  } else {
    add("99-0-0", "99-0-0 · M4TD (Dock 3)");
    add("81-0-0", "81-0-0 · M3TD (Dock 2)");
  }

  // 3. 机场本体监控摄像头
  add("165-0-7", "165-0-7 · 机场监控 FPV");

  return Array.from(found.entries()).map(([value, label]) => ({ value, label }));
}

/**
 * 推导推荐的直播 video_id（格式：{device_sn}/{camera_index}/{video_index}）。
 */
export function buildSuggestedVideoId(
  deviceSn: string,
  cameraIndex: string,
  videoIndex = "normal-0",
): string {
  const sn = deviceSn.trim() || "UNKNOWN_SN";
  const cam = cameraIndex.trim() || "99-0-0";
  return `${sn}/${cam}/${videoIndex}`;
}

/**
 * 将飞行器经纬度相对于机场（H 点）转换为本地平面坐标（东向/北向米数、直线距离与方位角）。
 */
export function computeRelativeRadarPosition(
  homeLat: number,
  homeLon: number,
  targetLat: number,
  targetLon: number,
): { eastMeters: number; northMeters: number; distanceMeters: number; bearingDeg: number } {
  const EARTH_R = 6378137;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(targetLat - homeLat);
  const dLon = toRad(targetLon - homeLon);
  const meanLat = toRad((homeLat + targetLat) / 2);

  const northMeters = dLat * EARTH_R;
  const eastMeters = dLon * EARTH_R * Math.cos(meanLat);
  const distanceMeters = Math.hypot(eastMeters, northMeters);
  const bearingDeg = ((Math.atan2(eastMeters, northMeters) * 180) / Math.PI + 360) % 360;

  return { eastMeters, northMeters, distanceMeters, bearingDeg };
}

export function describeDrcReply(method: string, result: number): string {
  if (result === 0) return `${method} 执行成功`;
  const meaning = lookupErrorCode(result);
  return `${method} 失败 (${result}): ${meaning}`;
}

/** 飞行器处于起飞/在空/返航/降落等非停机待命状态的 mode_code 集合（对齐 AIRCRAFT_MODE_MAP）。 */
const AIRBORNE_AIRCRAFT_MODES = new Set([3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 15, 16, 17, 18, 20, 21]);

export interface DrcFlightPhase {
  /** 飞行器是否已起飞或在空中执行任务（为 true 时禁止再次点击「起飞」） */
  isAirborne: boolean;
  /** 飞行器是否正在自动返航（mode_code === 9） */
  isReturning: boolean;
}

/**
 * 综合飞行器 mode_code、机场在舱检测与相对高度判定当前是否在空与是否返航。
 */
export function deriveFlightPhase(
  dock: MonitoredDock | null,
  aircraft: MonitoredAircraft | null,
  relHeight: number | null,
): DrcFlightPhase {
  const mode = aircraft?.mode_code;
  const isReturning = mode === 9;
  const byMode = typeof mode === "number" && AIRBORNE_AIRCRAFT_MODES.has(mode);
  const byHeight = typeof relHeight === "number" && Number.isFinite(relHeight) && relHeight > 1.5;
  const byOutAndUp =
    dock?.drone_in_dock === 0 &&
    typeof relHeight === "number" &&
    Number.isFinite(relHeight) &&
    relHeight > 0.8;

  return {
    isAirborne: byMode || byHeight || byOutAndUp,
    isReturning,
  };
}
