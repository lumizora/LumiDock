import { createWriteStream } from "node:fs";
import fs from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import {
  app,
  BrowserWindow,
  dialog,
  ipcMain,
  Menu,
  nativeImage,
  protocol,
  screen,
  session,
  shell,
} from "electron";
import {
  type CaptureFileResult,
  type CaptureOpenResult,
  IPC_EVENTS,
  type MqttMessageEvent,
  type OperationResult,
  type WindowState,
} from "../shared/ipc";
import {
  cloudConfigSchema,
  mediaClearArgsSchema,
  mediaDeleteArgsSchema,
  mediaDownloadArgsSchema,
  mediaListQuerySchema,
  mediaOpenUrlArgsSchema,
  mqttPublishArgsSchema,
  openDrcStationArgsSchema,
  recordingRevealPathSchema,
  recordingSessionIdSchema,
  recordingStartArgsSchema,
  saveCloudsArgsSchema,
  setDockGenerationArgsSchema,
  setDockNameArgsSchema,
  storageResponderConfigSchema,
  themeModeSchema,
  workModeSchema,
} from "../shared/ipc-schemas";
import type {
  PacketCloudStats,
  PacketWindowQuery,
  TransactionWindowQuery,
} from "../shared/protocol/types";
import * as captureRecorder from "./mqtt/capture-recorder";
import * as mqttManager from "./mqtt/mqtt-manager";
import { ScreenRecordingManager } from "./recording/screen-recorder";
import * as appStore from "./storage/app-store";
import { MediaDatabase } from "./storage/media-db";
import { MediaThumbnailService } from "./storage/media-thumb";
import { PacketDatabase } from "./storage/packet-db";
import {
  maybeRespondStorageConfigRequest,
  testStorageResponderConfig,
} from "./storage/storage-responder";

const RENDERER_URL = process.env.ELECTRON_RENDERER_URL;
const isDev = !app.isPackaged && Boolean(RENDERER_URL);
const isMacOS = process.platform === "darwin";
const isWindows = process.platform === "win32";
const developmentWindowIcon =
  !app.isPackaged && isWindows ? path.join(app.getAppPath(), "build/icon.ico") : undefined;

// 注册原生二进制缩略图协议（必须在 app.whenReady 前声明），零 Base64 IPC 开销，支持 Chromium 原生缓存与快速滚动自动中止
protocol.registerSchemesAsPrivileged([
  {
    scheme: "lumidock-thumb",
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      corsEnabled: true,
    },
  },
]);

let mainWindow: BrowserWindow | null = null;
const drcWindows = new Set<BrowserWindow>();
let packetDb: PacketDatabase | null = null;
let mediaDb: MediaDatabase | null = null;
let mediaThumbService: MediaThumbnailService | null = null;
let screenRecorder: ScreenRecordingManager | null = null;
let pendingMainStats: PacketCloudStats | null = null;
let lastMainStatsSent: PacketCloudStats | null = null;
let lastMainStatsSentAt = 0;
let mainStatsTimer: ReturnType<typeof setTimeout> | null = null;

function flushMainPacketStats(force = false): void {
  if (mainStatsTimer) {
    clearTimeout(mainStatsTimer);
    mainStatsTimer = null;
  }
  if (!pendingMainStats || !mainWindow || mainWindow.isDestroyed()) return;
  const stats = pendingMainStats;
  if (!force && (mainWindow.isMinimized() || !mainWindow.isVisible())) {
    return;
  }
  pendingMainStats = null;
  if (
    !force &&
    lastMainStatsSent &&
    lastMainStatsSent.cloudId === stats.cloudId &&
    lastMainStatsSent.totalCount === stats.totalCount &&
    lastMainStatsSent.rpcCount === stats.rpcCount &&
    lastMainStatsSent.latestId === stats.latestId
  ) {
    return;
  }
  lastMainStatsSent = stats;
  lastMainStatsSentAt = Date.now();
  mainWindow.webContents.send(IPC_EVENTS.packetStats, stats);
}

/**
 * 抓包统计仅推送给主窗口（DRC 子窗口不挂载协议实验室）；
 * 前台 800ms 节流（避免未打开协议实验室时高频 IPC 扰动），
 * 主窗口被 DRC 窗口遮挡且失焦时自动降频至 2s，切回主窗口瞬间立即补发最新统计。
 */
function broadcastPacketStats(stats: PacketCloudStats): void {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  pendingMainStats = stats;

  if (mainWindow.isMinimized() || !mainWindow.isVisible()) {
    return;
  }

  const hasVisibleDrc = Array.from(drcWindows).some((w) => !w.isDestroyed() && w.isVisible());
  const minIntervalMs = hasVisibleDrc && !mainWindow.isFocused() ? 2000 : 800;
  const elapsed = Date.now() - lastMainStatsSentAt;

  if (elapsed >= minIntervalMs) {
    flushMainPacketStats();
  } else if (!mainStatsTimer) {
    mainStatsTimer = setTimeout(() => flushMainPacketStats(), minIntervalMs - elapsed);
  }
}

// 全局未捕获异常保护，避免主进程静默崩溃
process.on("uncaughtException", (error) => {
  console.error("[main] uncaughtException:", error);
});
process.on("unhandledRejection", (reason) => {
  console.error("[main] unhandledRejection:", reason);
});

// 单实例锁：二次启动时自动唤起已有主窗口
const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on("second-instance", () => {
    if (!mainWindow || mainWindow.isDestroyed()) return;
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  });
}

const isAllowedNavigation = (target: string) => {
  if (target.startsWith("file://")) return true;
  if (isDev && RENDERER_URL && target.startsWith(RENDERER_URL)) return true;
  return false;
};

/**
 * 按开发/生产环境动态注入 CSP 响应头，彻底移除硬编码内网 IP。
 */
const installContentSecurityPolicy = () => {
  const cspDirectives = isDev
    ? [
        "default-src 'self'",
        "script-src 'self' 'unsafe-inline' 'unsafe-eval' 'wasm-unsafe-eval' blob:",
        "worker-src 'self' blob:",
        "style-src 'self' 'unsafe-inline'",
        "img-src 'self' data: blob: http: https: lumidock-thumb:",
        "font-src 'self' data:",
        `connect-src 'self' ${RENDERER_URL ?? "http://localhost:5088"} ws: wss: http: https: data: blob:`,
        "media-src 'self' blob: http: https:",
        "object-src 'none'",
        "base-uri 'self'",
      ].join("; ")
    : [
        "default-src 'self'",
        "script-src 'self' 'unsafe-eval' 'wasm-unsafe-eval' blob:",
        "worker-src 'self' blob:",
        "style-src 'self' 'unsafe-inline'",
        "img-src 'self' data: blob: http: https: lumidock-thumb:",
        "font-src 'self' data:",
        "connect-src 'self' ws: wss: http: https: data: blob:",
        "media-src 'self' blob: http: https:",
        "object-src 'none'",
        "base-uri 'self'",
      ].join("; ");

  session.defaultSession.webRequest.onHeadersReceived((details, callback) => {
    callback({
      responseHeaders: {
        ...details.responseHeaders,
        "Content-Security-Policy": [cspDirectives],
      },
    });
  });
};

const hardenWindow = (win: BrowserWindow) => {
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//.test(url)) void shell.openExternal(url);
    return { action: "deny" };
  });

  win.webContents.on("will-navigate", (event, url) => {
    if (!isAllowedNavigation(url)) event.preventDefault();
  });

  win.webContents.on("before-input-event", (_event, input) => {
    if (input.key === "F12" && input.type === "keyDown") {
      win.webContents.toggleDevTools();
    }
  });
};

const getWindowState = (win: BrowserWindow | null): WindowState => ({
  maximized: win?.isMaximized() ?? false,
  fullScreen: win?.isFullScreen() ?? false,
});

const bindWindowStateEvents = (win: BrowserWindow) => {
  const notifyWindowState = () => {
    if (!win.isDestroyed()) win.webContents.send(IPC_EVENTS.windowStateChange, getWindowState(win));
  };
  win.on("maximize", notifyWindowState);
  win.on("unmaximize", notifyWindowState);
  win.on("enter-full-screen", notifyWindowState);
  win.on("leave-full-screen", notifyWindowState);
};

const createWindow = async () => {
  const win = new BrowserWindow({
    title: "LumiDock",
    icon: developmentWindowIcon,
    width: 1280,
    height: 820,
    minWidth: 960,
    minHeight: 640,
    ...(isMacOS
      ? { titleBarStyle: "hidden", trafficLightPosition: { x: 14, y: 17 } }
      : { frame: false }),
    backgroundColor: "#f8fafc",
    webPreferences: {
      preload: path.join(import.meta.dirname, "../preload/index.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  mainWindow = win;
  mqttManager.registerWindow(win, "main");
  win.on("focus", () => flushMainPacketStats(true));
  win.on("restore", () => flushMainPacketStats(true));
  win.on("closed", () => {
    if (mainWindow === win) {
      mainWindow = null;
      pendingMainStats = null;
      lastMainStatsSent = null;
      if (mainStatsTimer) {
        clearTimeout(mainStatsTimer);
        mainStatsTimer = null;
      }
    }
  });

  hardenWindow(win);
  bindWindowStateEvents(win);
  Menu.setApplicationMenu(null);

  if (isDev && RENDERER_URL) {
    await win.loadURL(RENDERER_URL);
  } else {
    await win.loadFile(path.join(import.meta.dirname, "../renderer/index.html"));
  }
};

const createDrcStationWindow = async (params: {
  dockSn: string;
  dockName: string;
  aircraftSn?: string;
}) => {
  const query = new URLSearchParams({
    dockSn: params.dockSn,
    dockName: params.dockName,
  });
  if (params.aircraftSn) query.set("aircraftSn", params.aircraftSn);

  const win = new BrowserWindow({
    title: `LumiDock · ${params.dockName || params.dockSn}`,
    icon: developmentWindowIcon,
    width: 1200,
    height: 900,
    minWidth: 960,
    minHeight: 640,
    ...(isMacOS
      ? { titleBarStyle: "hidden", trafficLightPosition: { x: 14, y: 14 } }
      : { frame: false }),
    backgroundColor: "#000000",
    webPreferences: {
      preload: path.join(import.meta.dirname, "../preload/index.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  const ownerId = win.webContents.id;
  drcWindows.add(win);
  mqttManager.registerWindow(win, "drc");
  win.on("closed", () => {
    drcWindows.delete(win);
    void screenRecorder?.stopAllForOwner(ownerId);
  });

  hardenWindow(win);
  bindWindowStateEvents(win);

  if (isDev && RENDERER_URL) {
    await win.loadURL(`${RENDERER_URL}/#/drc-station?${query.toString()}`);
  } else {
    await win.loadFile(path.join(import.meta.dirname, "../renderer/index.html"), {
      hash: `/drc-station?${query.toString()}`,
    });
  }
};

const toResult = async (action: () => Promise<void> | void): Promise<OperationResult> => {
  try {
    await action();
    return { ok: true };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : String(error) };
  }
};

const registerIpc = () => {
  ipcMain.handle("ping", () => "pong");

  // --- MQTT (5.0) ---
  ipcMain.handle("mqtt:connect", (_event, rawCloud: unknown) =>
    toResult(async () => {
      const cloud = cloudConfigSchema.parse(rawCloud);
      await mqttManager.connect(cloud);
    }),
  );
  ipcMain.handle("mqtt:disconnect", () => toResult(() => mqttManager.disconnect()));
  ipcMain.handle("mqtt:publish", (_event, topic: unknown, payload: unknown) =>
    toResult(async () => {
      const parsed = mqttPublishArgsSchema.parse({ topic, payload });
      await mqttManager.publish(parsed.topic, parsed.payload);
    }),
  );
  ipcMain.handle("mqtt:getStatus", () => mqttManager.getStatus());

  ipcMain.handle("drc:openStation", (_event, rawParams: unknown) => {
    const params = openDrcStationArgsSchema.parse(rawParams);
    return createDrcStationWindow(params);
  });

  // --- Encrypted App Storage ---
  ipcMain.handle("storage:load", () => appStore.loadPersistedState());
  ipcMain.handle("storage:saveClouds", (_event, clouds: unknown, activeCloudId: unknown) =>
    toResult(() => {
      const parsed = saveCloudsArgsSchema.parse({ clouds, activeCloudId });
      appStore.saveCloudsState(parsed.clouds, parsed.activeCloudId);
    }),
  );
  ipcMain.handle("storage:setDockName", (_event, sn: unknown, name: unknown) =>
    toResult(() => {
      const parsed = setDockNameArgsSchema.parse({ sn, name });
      appStore.saveDockName(parsed.sn, parsed.name);
    }),
  );
  ipcMain.handle("storage:setDockGeneration", (_event, sn: unknown, generation: unknown) =>
    toResult(() => {
      const parsed = setDockGenerationArgsSchema.parse({ sn, generation });
      appStore.saveDockGeneration(parsed.sn, parsed.generation);
    }),
  );
  ipcMain.handle("storage:setWorkMode", (_event, rawMode: unknown) =>
    toResult(() => {
      const mode = workModeSchema.parse(rawMode);
      appStore.saveWorkMode(mode);
      mqttManager.setWorkMode(mode);
    }),
  );
  ipcMain.handle("storage:setThemeMode", (_event, rawMode: unknown) =>
    toResult(() => {
      const mode = themeModeSchema.parse(rawMode);
      appStore.saveThemeMode(mode);
    }),
  );
  ipcMain.handle("storage:setInspectorAutoTail", (_event, rawValue: unknown) =>
    toResult(() => {
      appStore.saveInspectorAutoTail(Boolean(rawValue));
    }),
  );

  // --- Main-process SQLite WAL Packet Engine ---
  ipcMain.handle("packets:getStats", (_event, cloudId: string) => {
    if (!packetDb) return { cloudId, totalCount: 0, rpcCount: 0, latestId: 0 };
    return packetDb.getCloudStats(cloudId);
  });
  ipcMain.handle("packets:queryWindow", (_event, query: PacketWindowQuery) => {
    if (!packetDb) return { totalCount: 0, offset: 0, items: [] };
    return packetDb.queryPacketsWindow(query);
  });
  ipcMain.handle("packets:getDetail", (_event, id: number) => {
    if (!packetDb) return { packet: null, prevComparable: null };
    return packetDb.getPacketDetail(id);
  });
  ipcMain.handle("packets:queryTransactions", (_event, query: TransactionWindowQuery) => {
    if (!packetDb) return { totalCount: 0, offset: 0, items: [] };
    return packetDb.queryTransactionsWindow(query);
  });
  ipcMain.handle("packets:getTransactionSteps", (_event, cloudId: string, txKey: string) => {
    if (!packetDb) return [];
    return packetDb.getTransactionSteps(cloudId, txKey);
  });
  ipcMain.handle("packets:getCommandSteps", (_event, cloudId: string, tid: string, bid: string) => {
    if (!packetDb) return [];
    return packetDb.getCommandExecutionSteps(cloudId, tid, bid);
  });
  ipcMain.handle("packets:clear", (_event, cloudId: string) => {
    if (!packetDb) return { cloudId, totalCount: 0, rpcCount: 0, latestId: 0 };
    return packetDb.clearCloud(cloudId);
  });
  ipcMain.handle("packets:setPaused", (_event, paused: boolean) =>
    toResult(() => {
      packetDb?.setPaused(Boolean(paused));
    }),
  );
  ipcMain.handle("packets:ingestReplay", (_event, events: MqttMessageEvent[]) => {
    if (!packetDb || !Array.isArray(events)) return null;
    return packetDb.ingestImmediate(events);
  });
  ipcMain.handle(
    "packets:exportJsonl",
    async (event, cloudId: string): Promise<CaptureFileResult> => {
      if (!packetDb) return { ok: false, error: "抓包引擎尚未初始化" };
      const win = BrowserWindow.fromWebContents(event.sender);
      const stamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
      const dialogOpts: Electron.SaveDialogOptions = {
        title: "导出全部抓包记录 (.jsonl)",
        defaultPath: `lumidock-packets-export-${stamp}.jsonl`,
        filters: [{ name: "JSON Lines", extensions: ["jsonl"] }],
      };
      const res = win
        ? await dialog.showSaveDialog(win, dialogOpts)
        : await dialog.showSaveDialog(dialogOpts);
      if (res.canceled || !res.filePath) {
        return { ok: false, error: "已取消导出" };
      }
      const count = await packetDb.exportCloudToJsonl(cloudId, res.filePath);
      return { ok: true, filePath: res.filePath, count };
    },
  );

  // --- Streaming JSONL Capture & Import/Export ---
  ipcMain.handle("capture:start", async (event): Promise<CaptureFileResult> => {
    const win = BrowserWindow.fromWebContents(event.sender);
    const stamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
    const dialogOpts: Electron.SaveDialogOptions = {
      title: "选择抓包流式录制文件 (.jsonl)",
      defaultPath: `lumidock-capture-${stamp}.jsonl`,
      filters: [{ name: "JSON Lines", extensions: ["jsonl"] }],
    };
    const res = win
      ? await dialog.showSaveDialog(win, dialogOpts)
      : await dialog.showSaveDialog(dialogOpts);
    if (res.canceled || !res.filePath) {
      return { ok: false, error: "已取消录制" };
    }
    captureRecorder.startCapture(res.filePath);
    return { ok: true, filePath: res.filePath, count: 0 };
  });

  ipcMain.handle("capture:stop", async (): Promise<CaptureFileResult> => {
    const summary = await captureRecorder.stopCapture();
    return { ok: true, filePath: summary.filePath ?? undefined, count: summary.count };
  });

  ipcMain.handle("capture:getStatus", () => captureRecorder.getCaptureStatus());

  ipcMain.handle(
    "capture:exportBuffer",
    async (event, rawContent: unknown): Promise<CaptureFileResult> => {
      if (typeof rawContent !== "string") {
        return { ok: false, error: "导出内容必须为字符串" };
      }
      const win = BrowserWindow.fromWebContents(event.sender);
      const stamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
      const dialogOpts: Electron.SaveDialogOptions = {
        title: "导出当前抓包缓冲 (.jsonl)",
        defaultPath: `lumidock-export-${stamp}.jsonl`,
        filters: [{ name: "JSON Lines", extensions: ["jsonl"] }],
      };
      const res = win
        ? await dialog.showSaveDialog(win, dialogOpts)
        : await dialog.showSaveDialog(dialogOpts);
      if (res.canceled || !res.filePath) {
        return { ok: false, error: "已取消导出" };
      }
      await fs.writeFile(res.filePath, rawContent, "utf-8");
      return { ok: true, filePath: res.filePath };
    },
  );

  ipcMain.handle("capture:openJsonl", async (event): Promise<CaptureOpenResult> => {
    const win = BrowserWindow.fromWebContents(event.sender);
    const dialogOpts: Electron.OpenDialogOptions = {
      title: "打开离线回放会话文件 (.jsonl)",
      properties: ["openFile"],
      filters: [{ name: "JSON Lines", extensions: ["jsonl", "log", "txt"] }],
    };
    const res = win
      ? await dialog.showOpenDialog(win, dialogOpts)
      : await dialog.showOpenDialog(dialogOpts);
    if (res.canceled || !res.filePaths[0]) {
      return { ok: false, error: "已取消选择文件" };
    }
    const target = res.filePaths[0];
    const content = await fs.readFile(target, "utf-8");
    return { ok: true, filePath: target, content };
  });

  ipcMain.handle(
    "hms:exportReport",
    async (event, rawContent: unknown): Promise<CaptureFileResult> => {
      if (typeof rawContent !== "string") {
        return { ok: false, error: "报告内容必须为字符串" };
      }
      const win = BrowserWindow.fromWebContents(event.sender);
      const stamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
      const dialogOpts: Electron.SaveDialogOptions = {
        title: "导出 HMS 健康排障报告 (.md)",
        defaultPath: `lumidock-hms-report-${stamp}.md`,
        filters: [{ name: "Markdown", extensions: ["md"] }],
      };
      const res = win
        ? await dialog.showSaveDialog(win, dialogOpts)
        : await dialog.showSaveDialog(dialogOpts);
      if (res.canceled || !res.filePath) {
        return { ok: false, error: "已取消导出" };
      }
      await fs.writeFile(res.filePath, rawContent, "utf-8");
      return { ok: true, filePath: res.filePath };
    },
  );

  // --- Window controls ---
  const windowOf = (event: Electron.IpcMainInvokeEvent) =>
    BrowserWindow.fromWebContents(event.sender);

  ipcMain.handle("window:getState", (event) => getWindowState(windowOf(event)));
  ipcMain.handle("window:minimize", (event) => {
    windowOf(event)?.minimize();
  });
  ipcMain.handle("window:maximize", (event) => {
    const win = windowOf(event);
    if (!win) return;
    if (win.isMaximized()) win.unmaximize();
    else win.maximize();
  });
  ipcMain.handle("window:close", (event) => {
    windowOf(event)?.close();
  });
  ipcMain.handle("window:fitAspectRatio", (event, rawW: unknown, rawH: unknown) => {
    const win = windowOf(event);
    if (!win) return;
    const w = typeof rawW === "number" && Number.isFinite(rawW) ? rawW : 0;
    const h = typeof rawH === "number" && Number.isFinite(rawH) ? rawH : 0;
    if (w <= 0 || h <= 0) return;
    if (win.isMaximized() || win.isFullScreen()) return;

    const ratio = Math.max(0.5, Math.min(3, w / h));
    const [curW = 0, curH = 0] = win.getContentSize();
    if (curW > 0 && curH > 0 && Math.abs(curW / curH - ratio) <= 0.015) {
      return;
    }

    const bounds = win.getBounds();
    const workArea = screen.getDisplayMatching(bounds).workArea;
    const maxW = Math.max(960, workArea.width - 32);
    const maxH = Math.max(640, workArea.height - 32);

    // 以当前内容高度为基准对齐视频宽高比，并约束在工作区与最小尺寸范围内
    let targetH = Math.max(640, Math.min(curH || bounds.height, maxH));
    let targetW = Math.round(targetH * ratio);

    if (targetW > maxW) {
      targetW = maxW;
      targetH = Math.round(targetW / ratio);
    }
    if (targetW < 960) {
      targetW = 960;
      targetH = Math.round(targetW / ratio);
    }
    if (targetH > maxH) {
      targetH = maxH;
      targetW = Math.round(targetH * ratio);
    }

    if (Math.abs(targetW - curW) <= 4 && Math.abs(targetH - curH) <= 4) {
      return;
    }

    // 仅在尺寸确需变化时单次 setContentSize（不再反复调用 setAspectRatio 触发 Windows 无边框右缘回弹跳动）
    win.setContentSize(targetW, targetH);
    const nextBounds = win.getBounds();
    const maxAllowedX = workArea.x + workArea.width - nextBounds.width;
    const maxAllowedY = workArea.y + workArea.height - nextBounds.height;
    if (nextBounds.x > maxAllowedX || nextBounds.y > maxAllowedY) {
      win.setPosition(
        Math.max(workArea.x, Math.min(maxAllowedX, nextBounds.x)),
        Math.max(workArea.y, Math.min(maxAllowedY, nextBounds.y)),
      );
    }
  });

  // --- 飞行座舱整窗录屏流式落盘 ---
  ipcMain.handle("recording:start", (event, rawParams: unknown) => {
    try {
      if (!screenRecorder) return { ok: false, error: "录屏服务尚未就绪" };
      const parsed = recordingStartArgsSchema.parse(rawParams);
      const { sessionId, filePath } = screenRecorder.start(
        event.sender.id,
        parsed.dockName,
        parsed.extension,
      );
      return { ok: true, sessionId, filePath };
    } catch (error) {
      return { ok: false, error: error instanceof Error ? error.message : String(error) };
    }
  });
  ipcMain.handle("recording:writeChunk", (_event, rawSessionId: unknown, rawChunk: unknown) =>
    toResult(async () => {
      if (!screenRecorder) throw new Error("录屏服务尚未就绪");
      const sessionId = recordingSessionIdSchema.parse(rawSessionId);
      if (!(rawChunk instanceof Uint8Array)) {
        throw new Error("无效的录屏二进制分片");
      }
      await screenRecorder.writeChunk(sessionId, rawChunk);
    }),
  );
  ipcMain.handle("recording:stop", async (_event, rawSessionId: unknown) => {
    try {
      if (!screenRecorder) return { ok: false, error: "录屏服务尚未就绪" };
      const sessionId = recordingSessionIdSchema.parse(rawSessionId);
      const result = await screenRecorder.stop(sessionId);
      return { ok: true, filePath: result.filePath, bytesWritten: result.bytesWritten };
    } catch (error) {
      return { ok: false, error: error instanceof Error ? error.message : String(error) };
    }
  });
  ipcMain.handle("recording:reveal", (_event, rawFilePath: unknown) =>
    toResult(() => {
      if (!screenRecorder) throw new Error("录屏服务尚未就绪");
      const filePath = recordingRevealPathSchema.parse(rawFilePath);
      if (!screenRecorder.isPathWithinBaseDir(filePath)) {
        throw new Error("仅允许打开 LumiDock 录像目录中的文件");
      }
      shell.showItemInFolder(filePath);
    }),
  );

  // --- 航拍媒体库（MinIO / 对象存储自动记录、预览与下载） ---
  ipcMain.handle("media:list", (_event, rawQuery: unknown) => {
    const query = mediaListQuerySchema.parse(rawQuery);
    return mediaDb?.list(query) ?? { items: [], total: 0, storageConfigs: [] };
  });
  ipcMain.handle("media:delete", (_event, rawId: unknown) =>
    toResult(() => {
      const { id } = mediaDeleteArgsSchema.parse({ id: rawId });
      mediaDb?.deleteById(id);
    }),
  );
  ipcMain.handle("media:clear", (_event, rawCloudId: unknown) =>
    toResult(() => {
      const { cloudId } = mediaClearArgsSchema.parse({ cloudId: rawCloudId });
      mediaDb?.clearCloud(cloudId);
    }),
  );
  ipcMain.handle("media:openUrl", (_event, rawUrl: unknown) =>
    toResult(async () => {
      const { url } = mediaOpenUrlArgsSchema.parse({ url: rawUrl });
      await shell.openExternal(url);
    }),
  );
  ipcMain.handle(
    "media:download",
    async (event, rawUrl: unknown, rawFileName: unknown): Promise<CaptureFileResult> => {
      try {
        const { url, fileName } = mediaDownloadArgsSchema.parse({
          url: rawUrl,
          fileName: rawFileName,
        });
        const safeName = fileName.replace(/[<>:"/\\|?*]/g, "_").trim() || "media-file";
        const parentWin = windowOf(event) ?? mainWindow;
        const saveOptions = {
          title: "保存航拍媒体文件",
          defaultPath: path.join(app.getPath("downloads"), safeName),
        };
        const chosen = parentWin
          ? await dialog.showSaveDialog(parentWin, saveOptions)
          : await dialog.showSaveDialog(saveOptions);
        if (chosen.canceled || !chosen.filePath) {
          return { ok: false, error: "已取消保存" };
        }

        const resp = await fetch(url);
        if (!resp.ok || !resp.body) {
          throw new Error(`HTTP ${resp.status} ${resp.statusText}`);
        }
        const nodeStream = Readable.fromWeb(
          resp.body as unknown as import("node:stream/web").ReadableStream,
        );
        await pipeline(nodeStream, createWriteStream(chosen.filePath));
        return { ok: true, filePath: chosen.filePath };
      } catch (error) {
        return { ok: false, error: error instanceof Error ? error.message : String(error) };
      }
    },
  );
  ipcMain.handle("storage:testResponder", async (_event, rawConfig: unknown) => {
    try {
      const config = storageResponderConfigSchema.parse(rawConfig);
      return await testStorageResponderConfig(config);
    } catch (error) {
      return { ok: false, error: error instanceof Error ? error.message : String(error) };
    }
  });
};

/**
 * 为飞行座舱一键整窗录屏提供零弹窗媒体源授权：
 * 直接绑定发起请求的 WebFrameMain（支持窗口遮挡仍稳定录制），音频按用户开关按需接入系统回环音频。
 */
const installDisplayMediaHandler = () => {
  session.defaultSession.setDisplayMediaRequestHandler((request, callback) => {
    const frame = request.frame;
    if (!frame) {
      callback({});
      return;
    }
    if (request.audioRequested) {
      if (process.platform === "win32") {
        callback({ video: frame, audio: "loopback" });
      } else {
        callback({ video: frame, audio: frame, enableLocalEcho: true });
      }
      return;
    }
    callback({ video: frame });
  });
};

const installThumbnailProtocol = () => {
  protocol.handle("lumidock-thumb", async (request) => {
    try {
      if (!mediaThumbService) {
        return new Response(null, { status: 503 });
      }
      const reqUrl = new URL(request.url);
      const targetUrl = reqUrl.searchParams.get("u");
      if (!targetUrl || !/^https?:\/\//i.test(targetUrl)) {
        return new Response(null, { status: 400 });
      }
      const buf = await mediaThumbService.getThumbnailBuffer(targetUrl, request.signal);
      if (!buf || buf.length === 0) {
        return new Response(null, { status: request.signal.aborted ? 499 : 404 });
      }
      return new Response(new Uint8Array(buf), {
        status: 200,
        headers: {
          "Content-Type": "image/jpeg",
          "Cache-Control": "public, max-age=31536000, immutable",
        },
      });
    } catch {
      return new Response(null, { status: 502 });
    }
  });
};

if (gotLock) {
  void app.whenReady().then(async () => {
    if (isWindows) {
      app.setAppUserModelId(app.isPackaged ? "com.alwaysmissly.lumidock" : process.execPath);
    }
    if (!app.isPackaged && isMacOS) {
      app.dock?.setIcon(path.join(app.getAppPath(), "build/dock-icon.png"));
    }
    const dbPath = path.join(app.getPath("userData"), "lumidock-packets.db");
    const mediaDbPath = path.join(app.getPath("userData"), "lumidock-media.db");
    const thumbCacheDir = path.join(app.getPath("userData"), "media-thumbs");
    packetDb = new PacketDatabase(dbPath, broadcastPacketStats);
    mediaDb = new MediaDatabase(mediaDbPath);
    mediaThumbService = new MediaThumbnailService(thumbCacheDir, (buffer, width, quality) => {
      try {
        const img = nativeImage.createFromBuffer(buffer);
        if (img.isEmpty()) return null;
        const size = img.getSize();
        const resized = size.width > width ? img.resize({ width, quality: "good" }) : img;
        return resized.toJPEG(quality);
      } catch {
        return null;
      }
    });
    screenRecorder = new ScreenRecordingManager(path.join(app.getPath("videos"), "LumiDock"));
    mqttManager.setPacketSink((msg) => {
      packetDb?.enqueue(msg);
      const mediaChange = mediaDb?.ingestMqttEvent(msg);
      if (mediaChange && mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send(IPC_EVENTS.mediaUpdated, mediaChange);
      }

      // 接管应答模式下自动响应机场 `storage_config_get`（module=0 媒体上传）请求
      if (
        mqttManager.getWorkMode() === "auto-responder" &&
        msg.topic.endsWith("/requests") &&
        msg.payload.includes("storage_config_get")
      ) {
        const cloud = appStore.getCloudById(msg.cloudId);
        void maybeRespondStorageConfigRequest(msg, {
          workMode: mqttManager.getWorkMode(),
          config: cloud?.storageResponder,
          publish: (topic, payload) => mqttManager.publish(topic, payload),
        }).catch((err) => {
          console.error("[storage-responder] auto-reply failed:", err);
        });
      }
    });
    mqttManager.setWorkMode(appStore.getWorkMode());
    installContentSecurityPolicy();
    installDisplayMediaHandler();
    installThumbnailProtocol();
    registerIpc();
    await createWindow();

    app.on("activate", () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        void createWindow();
      }
    });
  });

  app.on("window-all-closed", () => {
    if (!isMacOS) app.quit();
  });

  app.on("will-quit", () => {
    mqttManager.setPacketSink(null);
    packetDb?.close();
    packetDb = null;
    mediaDb?.close();
    mediaDb = null;
    void screenRecorder?.stopAll();
    void captureRecorder.stopCapture();
    void mqttManager.disconnect();
  });
}
