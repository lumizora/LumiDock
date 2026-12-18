import { ipcRenderer } from "electron/renderer";
import type { CloudConfig, StorageResponderConfig } from "../shared/dji";
import {
  type DockGeneration,
  IPC_EVENTS,
  type MqttMessageEvent,
  type MqttStatusEvent,
  type RendererCommands,
  type ThemeMode,
  type WindowState,
  type WorkMode,
} from "../shared/ipc";
import type { MediaListQuery } from "../shared/protocol/media";
import type {
  PacketCloudStats,
  PacketWindowQuery,
  TransactionWindowQuery,
} from "../shared/protocol/types";

function subscribe<T>(channel: string, callback: (event: T) => void): () => void {
  const listener = (_event: unknown, payload: T) => callback(payload);
  ipcRenderer.on(channel, listener);
  return () => {
    ipcRenderer.removeListener(channel, listener);
  };
}

export const commands: RendererCommands = {
  hasNativeWindowControls: process.platform === "darwin",
  ping: () => ipcRenderer.invoke("ping"),

  mqttConnect: (cloud: CloudConfig) => ipcRenderer.invoke("mqtt:connect", cloud),
  mqttDisconnect: () => ipcRenderer.invoke("mqtt:disconnect"),
  mqttPublish: (topic: string, payload: string) =>
    ipcRenderer.invoke("mqtt:publish", topic, payload),
  mqttGetStatus: () => ipcRenderer.invoke("mqtt:getStatus"),
  openDrcStation: (params) => ipcRenderer.invoke("drc:openStation", params),

  storageLoad: () => ipcRenderer.invoke("storage:load"),
  storageSaveClouds: (clouds: CloudConfig[], activeCloudId: string | null) =>
    ipcRenderer.invoke("storage:saveClouds", clouds, activeCloudId),
  storageSetDockName: (sn: string, name: string) =>
    ipcRenderer.invoke("storage:setDockName", sn, name),
  storageSetDockGeneration: (sn: string, generation: DockGeneration) =>
    ipcRenderer.invoke("storage:setDockGeneration", sn, generation),
  storageSetWorkMode: (mode: WorkMode) => ipcRenderer.invoke("storage:setWorkMode", mode),
  storageSetThemeMode: (mode: ThemeMode) => ipcRenderer.invoke("storage:setThemeMode", mode),
  storageSetInspectorAutoTail: (autoTail: boolean) =>
    ipcRenderer.invoke("storage:setInspectorAutoTail", autoTail),

  packetsGetStats: (cloudId: string) => ipcRenderer.invoke("packets:getStats", cloudId),
  packetsQueryWindow: (query: PacketWindowQuery) =>
    ipcRenderer.invoke("packets:queryWindow", query),
  packetsGetDetail: (id: number) => ipcRenderer.invoke("packets:getDetail", id),
  packetsQueryTransactions: (query: TransactionWindowQuery) =>
    ipcRenderer.invoke("packets:queryTransactions", query),
  packetsGetTransactionSteps: (cloudId: string, txKey: string) =>
    ipcRenderer.invoke("packets:getTransactionSteps", cloudId, txKey),
  packetsGetCommandSteps: (cloudId: string, tid: string, bid: string) =>
    ipcRenderer.invoke("packets:getCommandSteps", cloudId, tid, bid),
  packetsClear: (cloudId: string) => ipcRenderer.invoke("packets:clear", cloudId),
  packetsSetPaused: (paused: boolean) => ipcRenderer.invoke("packets:setPaused", paused),
  packetsIngestReplay: (events: MqttMessageEvent[]) =>
    ipcRenderer.invoke("packets:ingestReplay", events),
  packetsExportJsonl: (cloudId: string) => ipcRenderer.invoke("packets:exportJsonl", cloudId),

  captureStart: () => ipcRenderer.invoke("capture:start"),
  captureStop: () => ipcRenderer.invoke("capture:stop"),
  captureGetStatus: () => ipcRenderer.invoke("capture:getStatus"),
  captureExportBuffer: (jsonlContent: string) =>
    ipcRenderer.invoke("capture:exportBuffer", jsonlContent),
  captureOpenJsonl: () => ipcRenderer.invoke("capture:openJsonl"),
  hmsExportReport: (markdownContent: string) =>
    ipcRenderer.invoke("hms:exportReport", markdownContent),

  recordingStart: (params: { dockName: string; extension: "mp4" | "webm" }) =>
    ipcRenderer.invoke("recording:start", params),
  recordingWriteChunk: (sessionId: string, chunk: Uint8Array) =>
    ipcRenderer.invoke("recording:writeChunk", sessionId, chunk),
  recordingStop: (sessionId: string) => ipcRenderer.invoke("recording:stop", sessionId),
  recordingReveal: (filePath: string) => ipcRenderer.invoke("recording:reveal", filePath),

  mediaList: (query: MediaListQuery) => ipcRenderer.invoke("media:list", query),
  mediaDelete: (id: number) => ipcRenderer.invoke("media:delete", id),
  mediaClear: (cloudId: string) => ipcRenderer.invoke("media:clear", cloudId),
  mediaOpenUrl: (url: string) => ipcRenderer.invoke("media:openUrl", url),
  mediaDownload: (url: string, fileName: string) =>
    ipcRenderer.invoke("media:download", url, fileName),
  storageTestResponder: (config: StorageResponderConfig) =>
    ipcRenderer.invoke("storage:testResponder", config),

  windowGetState: () => ipcRenderer.invoke("window:getState"),
  windowMinimize: () => ipcRenderer.invoke("window:minimize"),
  windowMaximize: () => ipcRenderer.invoke("window:maximize"),
  windowClose: () => ipcRenderer.invoke("window:close"),
  windowFitAspectRatio: (width: number, height: number) =>
    ipcRenderer.invoke("window:fitAspectRatio", width, height),

  onMqttStatus: (callback: (event: MqttStatusEvent) => void) =>
    subscribe(IPC_EVENTS.mqttStatus, callback),
  onMqttMessagesBatch: (callback: (events: MqttMessageEvent[]) => void) =>
    subscribe(IPC_EVENTS.mqttMessagesBatch, callback),
  onPacketStats: (callback: (stats: PacketCloudStats) => void) =>
    subscribe(IPC_EVENTS.packetStats, callback),
  onMediaUpdated: (callback: (event: { cloudId: string; total: number }) => void) =>
    subscribe(IPC_EVENTS.mediaUpdated, callback),
  onWindowStateChange: (callback: (state: WindowState) => void) =>
    subscribe(IPC_EVENTS.windowStateChange, callback),
};

export type Commands = RendererCommands;
