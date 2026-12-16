import type { PacketCloudStats } from "@shared/protocol";
import { create } from "zustand";

export const EMPTY_PACKET_STATS: PacketCloudStats = {
  cloudId: "",
  totalCount: 0,
  rpcCount: 0,
  latestId: 0,
};

/**
 * 渲染进程极简抓包统计 Store。
 *
 * 所有原始报文均存储在主进程 SQLite WAL 数据库中，渲染进程绝不缓存全量报文数组，
 * 仅保存轻量级计数（totalCount / rpcCount / latestId）触发按需视口查询。
 */
interface PacketStatsState {
  statsByCloud: Record<string, PacketCloudStats>;
  isPaused: boolean;

  updateStats: (stats: PacketCloudStats) => void;
  refreshStats: (cloudId: string) => Promise<void>;
  clearCloud: (cloudId: string) => Promise<void>;
  setPaused: (paused: boolean) => Promise<void>;
}

export const usePacketStore = create<PacketStatsState>((set) => ({
  statsByCloud: {},
  isPaused: false,

  updateStats: (stats) => {
    set((state) => {
      const prev = state.statsByCloud[stats.cloudId];
      if (
        prev &&
        prev.totalCount === stats.totalCount &&
        prev.rpcCount === stats.rpcCount &&
        prev.latestId === stats.latestId
      ) {
        return state;
      }
      return {
        statsByCloud: { ...state.statsByCloud, [stats.cloudId]: stats },
      };
    });
  },

  refreshStats: async (cloudId) => {
    const stats = await window.commands.packetsGetStats(cloudId);
    set((state) => ({
      statsByCloud: { ...state.statsByCloud, [cloudId]: stats },
    }));
  },

  clearCloud: async (cloudId) => {
    const stats = await window.commands.packetsClear(cloudId);
    set((state) => ({
      statsByCloud: { ...state.statsByCloud, [cloudId]: stats },
    }));
  },

  setPaused: async (paused) => {
    await window.commands.packetsSetPaused(paused);
    set({ isPaused: paused });
  },
}));
