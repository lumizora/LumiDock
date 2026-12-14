import { ipcRenderer } from "electron/renderer";
import type { CloudConfig } from "../shared/dji";
import {
  type DockGeneration,
  IPC_EVENTS,
  type MqttMessageEvent,
  type MqttStatusEvent,
  type RendererCommands,
  type ThemeMode,
  type WorkMode,
} from "../shared/ipc";

function subscribe<T>(channel: string, callback: (event: T) => void): () => void {
  const listener = (_event: unknown, payload: T) => callback(payload);
  ipcRenderer.on(channel, listener);
  return () => {
    ipcRenderer.removeListener(channel, listener);
  };
}

export const commands: RendererCommands = {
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

  windowMinimize: () => ipcRenderer.invoke("window:minimize"),
  windowMaximize: () => ipcRenderer.invoke("window:maximize"),
  windowClose: () => ipcRenderer.invoke("window:close"),

  onMqttStatus: (callback: (event: MqttStatusEvent) => void) =>
    subscribe(IPC_EVENTS.mqttStatus, callback),
  onMqttMessagesBatch: (callback: (events: MqttMessageEvent[]) => void) =>
    subscribe(IPC_EVENTS.mqttMessagesBatch, callback),
  onMaximizeChange: (callback: (maximized: boolean) => void) =>
    subscribe(IPC_EVENTS.maximizeChange, callback),
};

export type Commands = RendererCommands;
