/**
 * 进程间通信的单一契约。
 *
 * 主进程的 handlers 与 preload 的 commands 都以此为准实现，
 * renderer 也只依赖这里——从而三个进程在类型层面真正解耦。
 */
import type { CloudConfig } from "./dji";
import type { DockGeneration, ThemeMode, WorkMode } from "./ipc-schemas";

export type { DockGeneration, ThemeMode, WorkMode };

/** MQTT 连接状态机。 */
export type MqttConnectionState =
  | "connecting"
  | "connected"
  | "reconnecting"
  | "disconnected"
  | "error";

/** 主进程广播的连接状态事件。 */
export interface MqttStatusEvent {
  cloudId: string | null;
  state: MqttConnectionState;
  /** 使用的 MQTT 协议版本，本项目固定为 5（MQTT 5.0）。 */
  protocolVersion: 5;
  error?: string;
}

/** 主进程转发的一条 MQTT 报文。 */
export interface MqttMessageEvent {
  cloudId: string;
  topic: string;
  /** 原始报文（UTF-8 字符串）。 */
  payload: string;
  timestamp: number;
}

/** 通用的操作结果。 */
export interface OperationResult {
  ok: boolean;
  error?: string;
}

/** 主进程持久化的应用配置快照（密码在落盘时已由 safeStorage 加密）。 */
export interface PersistedAppState {
  clouds: CloudConfig[];
  activeCloudId: string | null;
  dockNames: Record<string, string>;
  dockGenerations: Record<string, DockGeneration>;
  workMode: WorkMode;
  themeMode: ThemeMode;
}

/** renderer -> main 的请求式（invoke）接口。 */
export interface IpcApi {
  ping(): Promise<string>;

  /** 连接（或切换）到指定 Cloud 的 MQTT Broker，使用 MQTT 5.0。 */
  mqttConnect(cloud: CloudConfig): Promise<OperationResult>;
  /** 断开当前 MQTT 连接。 */
  mqttDisconnect(): Promise<OperationResult>;
  /** 向指定 topic 发布一条报文（仅在非 observer 模式下允许）。 */
  mqttPublish(topic: string, payload: string): Promise<OperationResult>;
  /** 查询当前连接状态。 */
  mqttGetStatus(): Promise<MqttStatusEvent>;
  /** 打开 DRC 指令飞行窗口。 */
  openDrcStation(params: { dockSn: string; dockName: string; aircraftSn?: string }): Promise<void>;

  /** 加密持久化配置读写（electron-store + safeStorage）。 */
  storageLoad(): Promise<PersistedAppState>;
  storageSaveClouds(clouds: CloudConfig[], activeCloudId: string | null): Promise<OperationResult>;
  storageSetDockName(sn: string, name: string): Promise<OperationResult>;
  storageSetDockGeneration(sn: string, generation: DockGeneration): Promise<OperationResult>;
  storageSetWorkMode(mode: WorkMode): Promise<OperationResult>;
  storageSetThemeMode(mode: ThemeMode): Promise<OperationResult>;

  /** 窗口控制（无边框窗口的自定义标题栏用）。 */
  windowMinimize(): Promise<void>;
  windowMaximize(): Promise<void>;
  windowClose(): Promise<void>;
}

/** main -> renderer 的事件订阅接口，返回取消订阅函数。 */
export interface RendererEvents {
  onMqttStatus(callback: (event: MqttStatusEvent) => void): () => void;
  /** 50ms 批处理转发的 MQTT 报文列表，降低高频 OSD 跨进程开销。 */
  onMqttMessagesBatch(callback: (events: MqttMessageEvent[]) => void): () => void;
  onMaximizeChange(callback: (maximized: boolean) => void): () => void;
}

/** 暴露给 renderer 的 `window.commands` 形状：IPC 调用 + 事件订阅。 */
export interface RendererCommands extends IpcApi, RendererEvents {}

/** 主进程 -> 渲染进程的事件通道名。 */
export const IPC_EVENTS = {
  mqttStatus: "mqtt:status",
  mqttMessagesBatch: "mqtt:messagesBatch",
  maximizeChange: "window:maximizeChange",
} as const;
