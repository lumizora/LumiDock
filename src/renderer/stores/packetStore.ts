import type { MqttMessageEvent } from "@shared/ipc";
import { extractPacketMeta, type PacketEntry, parseTopic } from "@shared/protocol";
import { create } from "zustand";

/** 渲染进程环形缓冲上限，防止长时间挂机抓包导致 OOM。 */
export const MAX_PACKETS_PER_CLOUD = 5000;

let nextPacketId = 1;

interface PacketState {
  packetsByCloud: Record<string, PacketEntry[]>;
  isPaused: boolean;

  ingestBatch: (events: MqttMessageEvent[]) => void;
  clearCloud: (cloudId: string) => void;
  setPaused: (paused: boolean) => void;
}

export const usePacketStore = create<PacketState>((set, get) => ({
  packetsByCloud: {},
  isPaused: false,

  ingestBatch: (events) => {
    if (get().isPaused || events.length === 0) return;

    const grouped: Record<string, PacketEntry[]> = {};
    for (const event of events) {
      let parsedJson: Record<string, unknown> | null = null;
      try {
        const val = JSON.parse(event.payload);
        if (val && typeof val === "object" && !Array.isArray(val)) {
          parsedJson = val as Record<string, unknown>;
        }
      } catch {
        // 保留非 JSON 原始载荷
      }

      const meta = extractPacketMeta(parsedJson);
      const entry: PacketEntry = {
        id: nextPacketId++,
        cloudId: event.cloudId,
        topic: event.topic,
        parsedTopic: parseTopic(event.topic),
        payload: event.payload,
        timestamp: event.timestamp,
        method: meta.method,
        tid: meta.tid,
        bid: meta.bid,
        gateway: meta.gateway,
        result: meta.result,
        needReply: meta.needReply,
      };
      const bucket = grouped[event.cloudId];
      if (bucket) {
        bucket.push(entry);
      } else {
        grouped[event.cloudId] = [entry];
      }
    }

    set((state) => {
      const next = { ...state.packetsByCloud };
      for (const [cloudId, added] of Object.entries(grouped)) {
        const prev = next[cloudId] ?? [];
        // 最新报文在前，严格截断在环形容量上限内
        const combined = [...added.reverse(), ...prev];
        next[cloudId] =
          combined.length > MAX_PACKETS_PER_CLOUD
            ? combined.slice(0, MAX_PACKETS_PER_CLOUD)
            : combined;
      }
      return { packetsByCloud: next };
    });
  },

  clearCloud: (cloudId) => {
    set((state) => ({
      packetsByCloud: { ...state.packetsByCloud, [cloudId]: [] },
    }));
  },

  setPaused: (paused) => set({ isPaused: paused }),
}));
