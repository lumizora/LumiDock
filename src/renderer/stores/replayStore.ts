import type { MqttMessageEvent } from "@shared/ipc";
import { type JsonlRecord, parseJsonlSession } from "@shared/protocol";
import { create } from "zustand";
import { useDeviceStore } from "./deviceStore";
import { usePacketStore } from "./packetStore";

export const OFFLINE_REPLAY_CLOUD_ID = "__replay__";

export type ReplaySpeed = 1 | 2 | 5 | 0; // 0 = 即时全量注入

interface ReplayState {
  filePath: string | null;
  records: JsonlRecord[];
  skippedLines: number;
  durationMs: number;
  cursor: number;
  isPlaying: boolean;
  speed: ReplaySpeed;
  targetCloudId: string;

  loadSession: (filePath: string, content: string) => void;
  play: () => void;
  pause: () => void;
  stop: () => void;
  setSpeed: (speed: ReplaySpeed) => void;
  stepOnce: () => void;
  replayAllInstant: () => void;
  clearSession: () => void;
}

let timer: ReturnType<typeof setTimeout> | null = null;

function clearTimer(): void {
  if (timer) {
    clearTimeout(timer);
    timer = null;
  }
}

function toMqttEvent(record: JsonlRecord, cloudId: string): MqttMessageEvent {
  return {
    cloudId,
    topic: record.topic,
    payload: record.payload,
    timestamp: record.timestamp,
  };
}

function clearReplayBuffers(): void {
  useDeviceStore.getState().clearCloud(OFFLINE_REPLAY_CLOUD_ID);
  if (typeof window !== "undefined" && typeof window.commands?.packetsClear === "function") {
    void usePacketStore.getState().clearCloud(OFFLINE_REPLAY_CLOUD_ID);
  }
}

function emitRecords(records: JsonlRecord[], cloudId: string): void {
  if (records.length === 0) return;
  const events = records.map((r) => toMqttEvent(r, cloudId));
  useDeviceStore.getState().ingestBatch(events);
  if (typeof window !== "undefined" && typeof window.commands?.packetsIngestReplay === "function") {
    void window.commands.packetsIngestReplay(events).then((stats) => {
      if (stats) usePacketStore.getState().updateStats(stats);
    });
  }
}

export const useReplayStore = create<ReplayState>((set, get) => {
  const scheduleNext = () => {
    clearTimer();
    const state = get();
    if (!state.isPlaying) return;
    if (state.cursor >= state.records.length) {
      set({ isPlaying: false });
      return;
    }

    if (state.speed === 0) {
      const remaining = state.records.slice(state.cursor);
      emitRecords(remaining, state.targetCloudId);
      set({ cursor: state.records.length, isPlaying: false });
      return;
    }

    const current = state.records[state.cursor]!;
    emitRecords([current], state.targetCloudId);
    const nextCursor = state.cursor + 1;

    if (nextCursor >= state.records.length) {
      set({ cursor: nextCursor, isPlaying: false });
      return;
    }

    set({ cursor: nextCursor });
    const nextRec = state.records[nextCursor]!;
    const rawDelta = Math.max(0, nextRec.timestamp - current.timestamp);
    // 限制单步最大等待 1500ms，避免长静默间隙拖慢回放体验
    const delayMs = Math.max(15, Math.min(1500, Math.round(rawDelta / state.speed)));
    timer = setTimeout(scheduleNext, delayMs);
  };

  return {
    filePath: null,
    records: [],
    skippedLines: 0,
    durationMs: 0,
    cursor: 0,
    isPlaying: false,
    speed: 1,
    targetCloudId: OFFLINE_REPLAY_CLOUD_ID,

    loadSession: (filePath, content) => {
      clearTimer();
      clearReplayBuffers();
      const parsed = parseJsonlSession(content);
      set({
        filePath,
        records: parsed.records,
        skippedLines: parsed.skippedLines,
        durationMs: parsed.durationMs,
        cursor: 0,
        isPlaying: false,
        targetCloudId: OFFLINE_REPLAY_CLOUD_ID,
      });
    },

    play: () => {
      const state = get();
      if (state.records.length === 0) return;
      if (state.cursor >= state.records.length) {
        clearReplayBuffers();
        set({ cursor: 0, isPlaying: true });
      } else {
        set({ isPlaying: true });
      }
      scheduleNext();
    },

    pause: () => {
      clearTimer();
      set({ isPlaying: false });
    },

    stop: () => {
      clearTimer();
      clearReplayBuffers();
      set({ cursor: 0, isPlaying: false });
    },

    setSpeed: (speed) => {
      set({ speed });
    },

    stepOnce: () => {
      clearTimer();
      const state = get();
      if (state.cursor >= state.records.length) return;
      const rec = state.records[state.cursor]!;
      emitRecords([rec], state.targetCloudId);
      set({ cursor: state.cursor + 1, isPlaying: false });
    },

    replayAllInstant: () => {
      clearTimer();
      const state = get();
      if (state.records.length === 0) return;
      const remaining = state.records.slice(state.cursor);
      if (remaining.length === 0) {
        clearReplayBuffers();
        emitRecords(state.records, state.targetCloudId);
      } else {
        emitRecords(remaining, state.targetCloudId);
      }
      set({ cursor: state.records.length, isPlaying: false });
    },

    clearSession: () => {
      clearTimer();
      clearReplayBuffers();
      set({
        filePath: null,
        records: [],
        skippedLines: 0,
        durationMs: 0,
        cursor: 0,
        isPlaying: false,
      });
    },
  };
});
