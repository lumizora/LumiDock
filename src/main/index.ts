import path from "node:path";
import { app, BrowserWindow, ipcMain, Menu, session, shell } from "electron";
import type { OperationResult } from "../shared/ipc";
import {
  cloudConfigSchema,
  mqttPublishArgsSchema,
  openDrcStationArgsSchema,
  saveCloudsArgsSchema,
  setDockGenerationArgsSchema,
  setDockNameArgsSchema,
  themeModeSchema,
  workModeSchema,
} from "../shared/ipc-schemas";
import * as mqttManager from "./mqtt/mqtt-manager";
import * as appStore from "./storage/app-store";

const RENDERER_URL = process.env.ELECTRON_RENDERER_URL;
const isDev = !app.isPackaged && Boolean(RENDERER_URL);

let mainWindow: BrowserWindow | null = null;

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
        "script-src 'self' 'unsafe-inline'",
        "style-src 'self' 'unsafe-inline'",
        "img-src 'self' data: blob:",
        "font-src 'self' data:",
        `connect-src 'self' ${RENDERER_URL ?? "http://localhost:5088"} ws: wss: http: https:`,
        "media-src 'self' blob: http: https:",
        "object-src 'none'",
        "base-uri 'self'",
      ].join("; ")
    : [
        "default-src 'self'",
        "script-src 'self'",
        "style-src 'self' 'unsafe-inline'",
        "img-src 'self' data: blob:",
        "font-src 'self' data:",
        "connect-src 'self' ws: wss: http: https:",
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

const bindMaximizeEvents = (win: BrowserWindow) => {
  const notifyMaximize = (maximized: boolean) => {
    if (!win.isDestroyed()) win.webContents.send("window:maximizeChange", maximized);
  };
  win.on("maximize", () => notifyMaximize(true));
  win.on("unmaximize", () => notifyMaximize(false));
};

const createWindow = async () => {
  const win = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 960,
    minHeight: 640,
    frame: false,
    backgroundColor: "#f8fafc",
    webPreferences: {
      preload: path.join(import.meta.dirname, "../preload/index.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  mainWindow = win;
  win.on("closed", () => {
    if (mainWindow === win) mainWindow = null;
  });

  hardenWindow(win);
  bindMaximizeEvents(win);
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
    width: 1440,
    height: 900,
    minWidth: 1180,
    minHeight: 720,
    frame: false,
    backgroundColor: "#000000",
    webPreferences: {
      preload: path.join(import.meta.dirname, "../preload/index.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  hardenWindow(win);
  bindMaximizeEvents(win);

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

  // --- Window controls ---
  const windowOf = (event: Electron.IpcMainInvokeEvent) =>
    BrowserWindow.fromWebContents(event.sender);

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
};

if (gotLock) {
  void app.whenReady().then(async () => {
    mqttManager.setWorkMode(appStore.getWorkMode());
    installContentSecurityPolicy();
    registerIpc();
    await createWindow();

    app.on("activate", () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        void createWindow();
      }
    });
  });

  app.on("window-all-closed", () => {
    void mqttManager.disconnect();
    if (process.platform !== "darwin") app.quit();
  });
}
