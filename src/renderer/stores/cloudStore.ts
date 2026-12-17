import type { CloudConfig, StorageResponderConfig } from "@shared/dji";
import type { MqttStatusEvent, OperationResult, WorkMode } from "@shared/ipc";
import { create } from "zustand";
import { usePacketStore } from "./packetStore";

export async function clearCloudRecords(cloudId: string) {
  const [packets, media] = await Promise.allSettled([
    usePacketStore.getState().clearCloud(cloudId),
    window.commands.mediaClear(cloudId),
  ]);
  if (packets.status === "rejected") throw packets.reason;
  if (media.status === "rejected") throw media.reason;
  if (!media.value.ok) throw new Error(media.value.error ?? "媒体记录清理失败");
}

interface CloudState {
  clouds: CloudConfig[];
  activeCloudId: string | null;
  mqttStatus: MqttStatusEvent;
  workMode: WorkMode;
  hydrated: boolean;

  hydrate: (data: {
    clouds: CloudConfig[];
    activeCloudId: string | null;
    workMode: WorkMode;
  }) => void;
  setMqttStatus: (status: MqttStatusEvent) => void;
  addCloud: (input: Omit<CloudConfig, "id">) => CloudConfig;
  updateCloud: (id: string, input: Omit<CloudConfig, "id">) => void;
  setCloudMediaBaseUrl: (id: string, mediaBaseUrl: string | undefined) => void;
  setCloudStorageSettings: (
    id: string,
    patch: {
      mediaBaseUrl?: string;
      storageResponder?: StorageResponderConfig;
    },
  ) => void;
  deleteCloud: (id: string) => void;
  selectCloud: (id: string) => void;
  reconnect: () => void;
  setWorkMode: (mode: WorkMode) => Promise<OperationResult>;
  publishCommand: (topic: string, payload: string) => Promise<OperationResult>;
}

const DEFAULT_STATUS: MqttStatusEvent = {
  cloudId: null,
  state: "disconnected",
  protocolVersion: 5,
};

export const useCloudStore = create<CloudState>((set, get) => ({
  clouds: [],
  activeCloudId: null,
  mqttStatus: DEFAULT_STATUS,
  workMode: "observer",
  hydrated: false,

  hydrate: ({ clouds, activeCloudId, workMode }) => {
    const validActive =
      activeCloudId && clouds.some((c) => c.id === activeCloudId)
        ? activeCloudId
        : (clouds[0]?.id ?? null);
    set({ clouds, activeCloudId: validActive, workMode, hydrated: true });
  },

  setMqttStatus: (status) => set({ mqttStatus: status }),

  addCloud: (input) => {
    const created: CloudConfig = {
      id: `cloud_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      name: input.name.trim(),
      brokerUrl: input.brokerUrl.trim(),
      username: input.username?.trim() || undefined,
      password: input.password || undefined,
      mediaBaseUrl: input.mediaBaseUrl?.trim() || undefined,
      storageResponder: input.storageResponder,
    };
    const nextClouds = [...get().clouds, created];
    set({ clouds: nextClouds, activeCloudId: created.id });
    void window.commands.storageSaveClouds(nextClouds, created.id);
    void window.commands.mqttConnect(created);
    return created;
  },

  updateCloud: (id, input) => {
    const prev = get().clouds.find((c) => c.id === id);
    const updated: CloudConfig = {
      id,
      name: input.name.trim(),
      brokerUrl: input.brokerUrl.trim(),
      username: input.username?.trim() || undefined,
      password: input.password || undefined,
      mediaBaseUrl: input.mediaBaseUrl?.trim() || undefined,
      storageResponder: input.storageResponder ?? prev?.storageResponder,
    };
    const nextClouds = get().clouds.map((c) => (c.id === id ? updated : c));
    const activeId = get().activeCloudId;
    set({ clouds: nextClouds });
    void window.commands.storageSaveClouds(nextClouds, activeId);
    const mqttChanged =
      !prev ||
      prev.brokerUrl !== updated.brokerUrl ||
      prev.username !== updated.username ||
      prev.password !== updated.password;
    if (activeId === id && mqttChanged) {
      void window.commands.mqttConnect(updated);
    }
  },

  setCloudMediaBaseUrl: (id, mediaBaseUrl) => {
    const normalized = mediaBaseUrl?.trim() || undefined;
    const nextClouds = get().clouds.map((c) =>
      c.id === id ? { ...c, mediaBaseUrl: normalized } : c,
    );
    const activeId = get().activeCloudId;
    set({ clouds: nextClouds });
    void window.commands.storageSaveClouds(nextClouds, activeId);
  },

  setCloudStorageSettings: (id, patch) => {
    const normalizedUrl = patch.mediaBaseUrl?.trim() || undefined;
    const nextClouds = get().clouds.map((c) =>
      c.id === id
        ? {
            ...c,
            mediaBaseUrl: normalizedUrl,
            storageResponder: patch.storageResponder,
          }
        : c,
    );
    const activeId = get().activeCloudId;
    set({ clouds: nextClouds });
    void window.commands.storageSaveClouds(nextClouds, activeId);
  },

  deleteCloud: (id) => {
    const nextClouds = get().clouds.filter((c) => c.id !== id);
    const wasActive = get().activeCloudId === id;
    const nextActive = wasActive ? (nextClouds[0]?.id ?? null) : get().activeCloudId;
    set({ clouds: nextClouds, activeCloudId: nextActive });
    void window.commands.storageSaveClouds(nextClouds, nextActive);

    if (wasActive) {
      const target = nextClouds.find((c) => c.id === nextActive);
      if (target) void window.commands.mqttConnect(target);
      else void window.commands.mqttDisconnect();
    }
  },

  selectCloud: (id) => {
    const target = get().clouds.find((c) => c.id === id);
    if (!target) return;
    set({ activeCloudId: id });
    void window.commands.storageSaveClouds(get().clouds, id);
    void window.commands.mqttConnect(target);
  },

  reconnect: () => {
    const active = get().clouds.find((c) => c.id === get().activeCloudId);
    if (active) void window.commands.mqttConnect(active);
  },

  setWorkMode: async (mode) => {
    const res = await window.commands.storageSetWorkMode(mode);
    if (res.ok) {
      set({ workMode: mode });
    }
    return res;
  },

  publishCommand: (topic, payload) => {
    return window.commands.mqttPublish(topic, payload);
  },
}));
