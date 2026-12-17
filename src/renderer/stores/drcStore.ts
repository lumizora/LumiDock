import type { MqttMessageEvent } from "@shared/ipc";
import {
  type DrcDelaySnapshot,
  type DrcHsiSnapshot,
  type DrcOsdSnapshot,
  type DrcTaskProgressSnapshot,
  describeDrcReply,
  JOYSTICK_INVALID_REASONS,
  parseDrcDelayPush,
  parseDrcHsiPush,
  parseDrcOsdPush,
  parseFileUploadCallback,
  parseTopic,
} from "@shared/protocol";
import { produce } from "immer";
import { create } from "zustand";

export type DrcModePhase = "idle" | "entering" | "active" | "exiting" | "error";
export type DrcAuthorityState = "unknown" | "granted" | "failed";

export interface DrcLogEntry {
  id: string;
  timestamp: number;
  level: "info" | "success" | "warning" | "error";
  text: string;
}

export interface DrcTrailPoint {
  lat: number;
  lon: number;
  ts: number;
}

export interface DrcGatewaySession {
  gatewaySn: string;
  drcMode: DrcModePhase;
  flightAuthority: DrcAuthorityState;
  payloadAuthority: Record<string, DrcAuthorityState>;
  heartbeat: {
    lastEchoSeq: number | null;
    lastEchoAt: number | null;
    rttMs: number | null;
  };
  osd: DrcOsdSnapshot | null;
  hsi: DrcHsiSnapshot | null;
  delay: DrcDelaySnapshot | null;
  taskProgress: DrcTaskProgressSnapshot | null;
  lastInvalidNotice: {
    reason: number;
    label: string;
    timestamp: number;
  } | null;
  /** 最近一次 takeoff_to_point / live_start_push 成功或起飞进度更新时间戳，用于驱动图传自动重连 */
  lastStreamWakeAt: number | null;
  trail: DrcTrailPoint[];
  logs: DrcLogEntry[];
}

const MAX_TRAIL_POINTS = 240;
const MAX_LOGS = 40;

const TRACKED_DRC_SERVICE_METHODS = new Set([
  "drc_mode_enter",
  "drc_mode_exit",
  "flight_authority_grab",
  "payload_authority_grab",
  "takeoff_to_point",
  "fly_to_point",
  "fly_to_point_stop",
  "fly_to_point_update",
  "return_home",
  "return_home_cancel",
  "live_start_push",
  "live_stop_push",
  "live_set_quality",
  "live_lens_change",
  "live_camera_change",
  "camera_aim",
  "camera_screen_drag",
  "camera_focal_length_set",
  "camera_frame_zoom",
  "camera_mode_switch",
  "camera_photo_take",
  "camera_photo_stop",
  "camera_recording_start",
  "camera_recording_stop",
  "gimbal_reset",
]);

function createEmptySession(gatewaySn: string): DrcGatewaySession {
  return {
    gatewaySn,
    drcMode: "idle",
    flightAuthority: "unknown",
    payloadAuthority: {},
    heartbeat: {
      lastEchoSeq: null,
      lastEchoAt: null,
      rttMs: null,
    },
    osd: null,
    hsi: null,
    delay: null,
    taskProgress: null,
    lastInvalidNotice: null,
    lastStreamWakeAt: null,
    trail: [],
    logs: [],
  };
}

function getOrCreateSession(
  map: Record<string, DrcGatewaySession>,
  gatewaySn: string,
): DrcGatewaySession {
  let session = map[gatewaySn];
  if (!session) {
    session = createEmptySession(gatewaySn);
    map[gatewaySn] = session;
  }
  return session;
}

function appendLogList(
  prevLogs: DrcLogEntry[],
  level: DrcLogEntry["level"],
  text: string,
  timestamp = Date.now(),
): DrcLogEntry[] {
  const entry: DrcLogEntry = {
    id: `${timestamp}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp,
    level,
    text,
  };
  return prevLogs.length >= MAX_LOGS
    ? [entry, ...prevLogs.slice(0, MAX_LOGS - 1)]
    : [entry, ...prevLogs];
}

function appendTrailList(
  prevTrail: DrcTrailPoint[],
  lat: number,
  lon: number,
  ts: number,
): DrcTrailPoint[] | null {
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || (lat === 0 && lon === 0)) return null;
  const last = prevTrail[prevTrail.length - 1];
  if (last) {
    // 约 0.8 米内不重复记录，防止悬停刷满轨迹缓冲
    const dLat = Math.abs(lat - last.lat);
    const dLon = Math.abs(lon - last.lon);
    if (dLat < 0.000007 && dLon < 0.000007) return null;
  }
  const nextPoint: DrcTrailPoint = { lat, lon, ts };
  return prevTrail.length >= MAX_TRAIL_POINTS
    ? [...prevTrail.slice(prevTrail.length - MAX_TRAIL_POINTS + 1), nextPoint]
    : [...prevTrail, nextPoint];
}

function appendLog(
  session: DrcGatewaySession,
  level: DrcLogEntry["level"],
  text: string,
  timestamp = Date.now(),
): void {
  session.logs.unshift({
    id: `${timestamp}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp,
    level,
    text,
  });
  if (session.logs.length > MAX_LOGS) {
    session.logs.length = MAX_LOGS;
  }
}

interface DrcStoreState {
  sessionsByGateway: Record<string, DrcGatewaySession>;
  ingestBatch: (events: MqttMessageEvent[]) => void;
  setDrcModePhase: (gatewaySn: string, phase: DrcModePhase) => void;
  pushLocalLog: (gatewaySn: string, level: DrcLogEntry["level"], text: string) => void;
  clearTrail: (gatewaySn: string) => void;
  clearLogs: (gatewaySn: string) => void;
  resetSession: (gatewaySn: string) => void;
}

export const useDrcStore = create<DrcStoreState>((set) => ({
  sessionsByGateway: {},

  ingestBatch: (events) => {
    if (events.length === 0) return;

    // 25Hz DRC 热路径采用显式按需浅拷贝（零 Immer Proxy / autoFreeze），无变更直接短路返回原 state
    set((state) => {
      let nextSessions = state.sessionsByGateway;
      const clonedGateways = new Set<string>();
      let mutated = false;

      const ensureMutableSession = (gatewaySn: string): DrcGatewaySession => {
        if (nextSessions === state.sessionsByGateway) {
          nextSessions = { ...state.sessionsByGateway };
        }
        if (!clonedGateways.has(gatewaySn)) {
          const prev = nextSessions[gatewaySn];
          nextSessions[gatewaySn] = prev ? { ...prev } : createEmptySession(gatewaySn);
          clonedGateways.add(gatewaySn);
        }
        mutated = true;
        return nextSessions[gatewaySn]!;
      };

      for (const event of events) {
        const parsedTopic = parseTopic(event.topic);
        const topicSn = parsedTopic.sn;
        if (!topicSn) continue;

        if (
          parsedTopic.channel !== "drc_up" &&
          parsedTopic.channel !== "services_reply" &&
          parsedTopic.channel !== "events" &&
          parsedTopic.channel !== "osd"
        ) {
          continue;
        }

        let json: Record<string, unknown>;
        try {
          const parsed = JSON.parse(event.payload);
          if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) continue;
          json = parsed as Record<string, unknown>;
        } catch {
          continue;
        }

        const gatewaySn =
          typeof json.gateway === "string" && json.gateway.length > 0 ? json.gateway : topicSn;
        const method = typeof json.method === "string" ? json.method : "";
        const data =
          json.data && typeof json.data === "object" && !Array.isArray(json.data)
            ? (json.data as Record<string, unknown>)
            : null;

        // 普通 OSD：同步机场 drc_state 及飞行器 GPS 轨迹点（仅针对已建会话网关，静置无变更零拷贝）
        if (parsedTopic.channel === "osd" && data) {
          const existing = nextSessions[gatewaySn];
          if (existing) {
            let nextMode = existing.drcMode;
            if (typeof data.drc_state === "number") {
              if (data.drc_state === 2) nextMode = "active";
              else if (data.drc_state === 1 && existing.drcMode === "idle") {
                nextMode = "entering";
              } else if (data.drc_state === 0 && existing.drcMode === "active") {
                nextMode = "idle";
              }
            }
            const nextTrail =
              typeof data.latitude === "number" &&
              typeof data.longitude === "number" &&
              typeof data.elevation === "number" &&
              typeof data.attitude_head === "number"
                ? appendTrailList(existing.trail, data.latitude, data.longitude, event.timestamp)
                : null;
            if (nextMode !== existing.drcMode || nextTrail !== null) {
              const session = ensureMutableSession(gatewaySn);
              session.drcMode = nextMode;
              if (nextTrail !== null) session.trail = nextTrail;
            }
          }
          continue;
        }

        // 1. drc/up 频道：心跳回包、高频 OSD、HSI 六向避障、延时信息、急停回执
        if (parsedTopic.channel === "drc_up" && data) {
          const session = ensureMutableSession(gatewaySn);

          if (method === "heart_beat") {
            const sentTs = typeof data.timestamp === "number" ? data.timestamp : null;
            const seq =
              typeof json.seq === "number"
                ? json.seq
                : typeof data.seq === "number"
                  ? data.seq
                  : null;
            const rtt =
              sentTs !== null ? Math.max(0, Math.min(10_000, event.timestamp - sentTs)) : null;
            session.heartbeat = {
              lastEchoSeq: seq,
              lastEchoAt: event.timestamp,
              rttMs: rtt,
            };
            if (session.drcMode === "entering" || session.drcMode === "idle") {
              session.drcMode = "active";
            }
            continue;
          }

          if (method === "hsi_info_push") {
            session.hsi = parseDrcHsiPush(data, event.timestamp);
            continue;
          }

          if (method === "delay_info_push") {
            session.delay = parseDrcDelayPush(data, event.timestamp);
            continue;
          }

          if (method === "osd_info_push" || (!method && typeof data.attitude_head === "number")) {
            const osd = parseDrcOsdPush(data, event.timestamp);
            session.osd = osd;
            if (osd.latitude !== null && osd.longitude !== null) {
              const nextTrail = appendTrailList(
                session.trail,
                osd.latitude,
                osd.longitude,
                event.timestamp,
              );
              if (nextTrail !== null) session.trail = nextTrail;
            }
            continue;
          }

          if (method === "drone_emergency_stop") {
            const result = typeof data.result === "number" ? data.result : 0;
            session.logs = appendLogList(
              session.logs,
              result === 0 ? "warning" : "error",
              result === 0 ? "已触发紧急刹停悬停" : describeDrcReply(method, result),
              event.timestamp,
            );
            continue;
          }

          if (method === "drc_set_flying_max_speed") {
            const result = typeof data.result === "number" ? data.result : 0;
            session.logs = appendLogList(
              session.logs,
              result === 0 ? "success" : "error",
              result === 0 ? "最大飞行速度设置成功" : describeDrcReply(method, result),
              event.timestamp,
            );
            continue;
          }

          if (method === "drone_control" && typeof data.result === "number" && data.result !== 0) {
            session.logs = appendLogList(
              session.logs,
              "error",
              describeDrcReply(method, data.result),
              event.timestamp,
            );
          }
          continue;
        }

        // 2. services_reply 频道：DRC 建链 / 权控 / 起飞 / 直播 / 负载回执
        if (
          parsedTopic.channel === "services_reply" &&
          data &&
          TRACKED_DRC_SERVICE_METHODS.has(method)
        ) {
          const session = ensureMutableSession(gatewaySn);
          const result = typeof data.result === "number" ? data.result : -1;

          if (method === "drc_mode_enter") {
            session.drcMode = result === 0 ? "active" : "error";
          } else if (method === "drc_mode_exit") {
            session.drcMode = result === 0 ? "idle" : session.drcMode;
            if (result === 0) {
              session.heartbeat = { lastEchoSeq: null, lastEchoAt: null, rttMs: null };
            }
          } else if (method === "flight_authority_grab") {
            session.flightAuthority = result === 0 ? "granted" : "failed";
          } else if (method === "payload_authority_grab") {
            const output =
              data.output && typeof data.output === "object"
                ? (data.output as Record<string, unknown>)
                : null;
            const pIdx =
              typeof output?.payload_index === "string" ? output.payload_index : "default";
            session.payloadAuthority = {
              ...session.payloadAuthority,
              [pIdx]: result === 0 ? "granted" : "failed",
            };
          } else if (
            (method === "takeoff_to_point" || method === "live_start_push") &&
            result === 0
          ) {
            session.lastStreamWakeAt = event.timestamp;
          }

          // 画面拖动属于高频持续指令，仅在出错时记录回执日志避免刷屏
          if (method === "camera_screen_drag" && result === 0) {
            continue;
          }
          session.logs = appendLogList(
            session.logs,
            result === 0 ? "success" : "error",
            describeDrcReply(method, result),
            event.timestamp,
          );
          continue;
        }

        // 3. events 频道：DRC 状态变化、杆量失效通知、一键起飞 / 指点飞行进度
        if (parsedTopic.channel === "events" && data) {
          if (
            method !== "joystick_invalid_notify" &&
            method !== "drc_status_notify" &&
            method !== "takeoff_to_point_progress" &&
            method !== "fly_to_point_progress" &&
            method !== "obstacle_avoidance_notify" &&
            method !== "camera_photo_take_progress"
          ) {
            continue;
          }
          const session = ensureMutableSession(gatewaySn);

          if (method === "joystick_invalid_notify") {
            const reason = typeof data.reason === "number" ? data.reason : -1;
            const label = JOYSTICK_INVALID_REASONS[reason] ?? `未知杆量失效原因 (${reason})`;
            session.lastInvalidNotice = { reason, label, timestamp: event.timestamp };
            session.logs = appendLogList(
              session.logs,
              "warning",
              `杆量失效：${label}`,
              event.timestamp,
            );
          } else if (method === "drc_status_notify") {
            const nextState = typeof data.drc_state === "number" ? data.drc_state : -1;
            if (nextState === 2) session.drcMode = "active";
            else if (nextState === 1) session.drcMode = "entering";
            else if (nextState === 0) session.drcMode = "idle";
          } else if (method === "takeoff_to_point_progress" || method === "fly_to_point_progress") {
            const status = typeof data.status === "string" ? data.status : "unknown";
            const result = typeof data.result === "number" ? data.result : 0;
            session.taskProgress = {
              kind: method === "takeoff_to_point_progress" ? "takeoff" : "flyto",
              status,
              result,
              remainingDistance:
                typeof data.remaining_distance === "number" ? data.remaining_distance : null,
              remainingTime: typeof data.remaining_time === "number" ? data.remaining_time : null,
              updatedAt: event.timestamp,
            };
            if (method === "takeoff_to_point_progress" && result === 0) {
              session.lastStreamWakeAt = event.timestamp;
            }
            const prefix = method === "takeoff_to_point_progress" ? "一键起飞" : "指点飞行";
            session.logs = appendLogList(
              session.logs,
              result !== 0 || status === "task_failed" ? "error" : "info",
              `${prefix}进度：${status}${result !== 0 ? ` (${result})` : ""}`,
              event.timestamp,
            );
          } else if (method === "obstacle_avoidance_notify") {
            session.logs = appendLogList(
              session.logs,
              "warning",
              "飞行器触发主动避障事件",
              event.timestamp,
            );
          } else if (method === "camera_photo_take_progress") {
            const output =
              data.output && typeof data.output === "object"
                ? (data.output as Record<string, unknown>)
                : null;
            const status = typeof output?.status === "string" ? output.status : "unknown";
            session.logs = appendLogList(
              session.logs,
              "info",
              `拍照进度：${status}`,
              event.timestamp,
            );
          } else if (method === "file_upload_callback") {
            const uploaded = parseFileUploadCallback(json, gatewaySn, event.timestamp);
            if (uploaded) {
              const kindText =
                uploaded.kind === "video" ? "录像" : uploaded.kind === "photo" ? "照片" : "文件";
              session.logs = appendLogList(
                session.logs,
                "success",
                `已上传航拍${kindText}：${uploaded.name}（可在主窗口媒体库查看）`,
                event.timestamp,
              );
            }
          }
        }
      }

      if (!mutated) return state;
      return { sessionsByGateway: nextSessions };
    });
  },

  setDrcModePhase: (gatewaySn, phase) => {
    set(
      produce<DrcStoreState>((draft) => {
        const session = getOrCreateSession(draft.sessionsByGateway, gatewaySn);
        session.drcMode = phase;
      }),
    );
  },

  pushLocalLog: (gatewaySn, level, text) => {
    set(
      produce<DrcStoreState>((draft) => {
        const session = getOrCreateSession(draft.sessionsByGateway, gatewaySn);
        appendLog(session, level, text);
      }),
    );
  },

  clearTrail: (gatewaySn) => {
    set(
      produce<DrcStoreState>((draft) => {
        const session = draft.sessionsByGateway[gatewaySn];
        if (session) session.trail = [];
      }),
    );
  },

  clearLogs: (gatewaySn) => {
    set(
      produce<DrcStoreState>((draft) => {
        const session = draft.sessionsByGateway[gatewaySn];
        if (session) session.logs = [];
      }),
    );
  },

  resetSession: (gatewaySn) => {
    set(
      produce<DrcStoreState>((draft) => {
        draft.sessionsByGateway[gatewaySn] = createEmptySession(gatewaySn);
      }),
    );
  },
}));
