/**
 * 进程间通信的单一契约。
 *
 * 主进程的 handlers 与 preload 的 commands 都以此为准实现，
 * renderer 也只依赖这里——从而三个进程在类型层面真正解耦。
 */
import type { CloudConfig, StorageResponderConfig } from "./dji";
import type { DockGeneration, ThemeMode, WorkMode } from "./ipc-schemas";
import type { MediaListQuery, MediaListResult } from "./protocol/media";
import type {
  PacketCloudStats,
  PacketDetailResult,
  PacketFull,
  PacketWindowQuery,
  PacketWindowResult,
  TransactionWindowQuery,
  TransactionWindowResult,
} from "./protocol/types";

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

/** 主进程流式 .jsonl 抓包录制状态。 */
export interface CaptureStatus {
  isRecording: boolean;
  filePath: string | null;
  count: number;
  startedAt: number | null;
}

export interface CaptureFileResult extends OperationResult {
  filePath?: string;
  count?: number;
}

export interface CaptureOpenResult extends OperationResult {
  filePath?: string;
  content?: string;
}

/** 主进程持久化的应用配置快照（密码在落盘时已由 safeStorage 加密）。 */
export interface PersistedAppState {
  clouds: CloudConfig[];
  activeCloudId: string | null;
  dockNames: Record<string, string>;
  dockGenerations: Record<string, DockGeneration>;
  workMode: WorkMode;
  themeMode: ThemeMode;
  inspectorAutoTail: boolean;
}

export interface WindowState {
  maximized: boolean;
  fullScreen: boolean;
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
  storageSetInspectorAutoTail(autoTail: boolean): Promise<OperationResult>;

  /** 主进程 SQLite WAL 抓包引擎查询接口（视口分页摘要 + 按需正文拉取）。 */
  packetsGetStats(cloudId: string): Promise<PacketCloudStats>;
  packetsQueryWindow(query: PacketWindowQuery): Promise<PacketWindowResult>;
  packetsGetDetail(id: number): Promise<PacketDetailResult>;
  packetsQueryTransactions(query: TransactionWindowQuery): Promise<TransactionWindowResult>;
  packetsGetTransactionSteps(cloudId: string, txKey: string): Promise<PacketFull[]>;
  packetsGetCommandSteps(cloudId: string, tid: string, bid: string): Promise<PacketFull[]>;
  packetsClear(cloudId: string): Promise<PacketCloudStats>;
  packetsSetPaused(paused: boolean): Promise<OperationResult>;
  packetsIngestReplay(events: MqttMessageEvent[]): Promise<PacketCloudStats | null>;
  packetsExportJsonl(cloudId: string): Promise<CaptureFileResult>;

  /** 抓包流式录制与 .jsonl 导入导出。 */
  captureStart(): Promise<CaptureFileResult>;
  captureStop(): Promise<CaptureFileResult>;
  captureGetStatus(): Promise<CaptureStatus>;
  captureExportBuffer(jsonlContent: string): Promise<CaptureFileResult>;
  captureOpenJsonl(): Promise<CaptureOpenResult>;
  hmsExportReport(markdownContent: string): Promise<CaptureFileResult>;

  /** 飞行座舱整窗录屏流式落盘（分片直写磁盘，零渲染进程内存累积）。 */
  recordingStart(params: {
    dockName: string;
    extension: "mp4" | "webm";
  }): Promise<{ ok: boolean; sessionId?: string; filePath?: string; error?: string }>;
  recordingWriteChunk(sessionId: string, chunk: Uint8Array): Promise<OperationResult>;
  recordingStop(sessionId: string): Promise<{
    ok: boolean;
    filePath?: string;
    bytesWritten?: number;
    error?: string;
  }>;
  recordingReveal(filePath: string): Promise<OperationResult>;

  /** 航拍媒体库查询、删除、清空、浏览器打开与本地另存。 */
  mediaList(query: MediaListQuery): Promise<MediaListResult>;
  mediaDelete(id: number): Promise<OperationResult>;
  mediaClear(cloudId: string): Promise<OperationResult>;
  mediaOpenUrl(url: string): Promise<OperationResult>;
  mediaDownload(url: string, fileName: string): Promise<CaptureFileResult>;
  storageTestResponder(config: StorageResponderConfig): Promise<{
    ok: boolean;
    message?: string;
    stsUsed?: boolean;
    error?: string;
  }>;

  /** 窗口控制（无边框窗口的自定义标题栏用）。 */
  windowGetState(): Promise<WindowState>;
  windowMinimize(): Promise<void>;
  windowMaximize(): Promise<void>;
  windowClose(): Promise<void>;
  /** 按视频真实宽高比自适应窗口并锁定缩放比例（传 0, 0 解除比例锁定）。 */
  windowFitAspectRatio(width: number, height: number): Promise<void>;
}

/** main -> renderer 的事件订阅接口，返回取消订阅函数。 */
export interface RendererEvents {
  onMqttStatus(callback: (event: MqttStatusEvent) => void): () => void;
  /** 120ms 合并转发的设备遥测批次（按 topic 去重仅保留最新快照给 deviceStore）。 */
  onMqttMessagesBatch(callback: (events: MqttMessageEvent[]) => void): () => void;
  /** 主进程 SQLite 抓包引擎轻量统计通知（~60 字节，不含任何 payload 正文）。 */
  onPacketStats(callback: (stats: PacketCloudStats) => void): () => void;
  onMediaUpdated(callback: (event: { cloudId: string; total: number }) => void): () => void;
  onWindowStateChange(callback: (state: WindowState) => void): () => void;
}

/** 暴露给 renderer 的 `window.commands` 形状：IPC 调用 + 事件订阅。 */
export interface RendererCommands extends IpcApi, RendererEvents {
  readonly hasNativeWindowControls: boolean;
}

/** 主进程 -> 渲染进程的事件通道名。 */
export const IPC_EVENTS = {
  mqttStatus: "mqtt:status",
  mqttMessagesBatch: "mqtt:messagesBatch",
  packetStats: "packets:stats",
  mediaUpdated: "media:updated",
  windowStateChange: "window:stateChange",
} as const;
