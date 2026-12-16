/**
 * 渲染进程唯一的主进程 IPC <-> Zustand 桥接器。
 *
 * 1. 启动时从主进程 electron-store 加载加密持久化配置（如首次迁移，自动接管旧 localStorage 配置）。
 * 2. 订阅主进程 50ms 批处理 MQTT 事件并一次性分发到 deviceStore 与 packetStore。
 * 3. 路由切换不影响任何实时流状态。
 */
import type { CloudConfig } from "@shared/dji";
import type { DockGeneration, ThemeMode } from "@shared/ipc";
import { useCloudStore } from "./cloudStore";
import { useDeviceStore } from "./deviceStore";
import { useDrcStore } from "./drcStore";
import { usePacketStore } from "./packetStore";
import { useUiStore } from "./uiStore";

const LEGACY_KEYS = {
  clouds: "dji_cloud_configs_v1",
  activeCloudId: "dji_active_cloud_v1",
  dockNames: "dji_dock_names_v1",
  dockGenerations: "dji_dock_generations_v1",
  themeMode: "lumi_theme_mode_v1",
} as const;

function readLegacyJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

let initialized = false;
let cleanupFns: Array<() => void> = [];

export async function initAppStores(): Promise<void> {
  if (initialized) return;
  initialized = true;

  const isDrcWindow = window.location.hash.startsWith("#/drc-station");

  // 1. 按窗口职责订阅主进程事件：
  //    - 主窗口仅更新 deviceStore 与 packetStore（绝不运行 drcStore）
  //    - DRC 飞行子窗口更新 deviceStore 与 drcStore（绝不订阅 packetStats）
  cleanupFns = [
    window.commands.onMqttStatus((status) => {
      useCloudStore.getState().setMqttStatus(status);
    }),
    window.commands.onMqttMessagesBatch((batch) => {
      useDeviceStore.getState().ingestBatch(batch);
      if (isDrcWindow) {
        useDrcStore.getState().ingestBatch(batch);
      }
    }),
  ];
  if (!isDrcWindow) {
    cleanupFns.push(
      window.commands.onPacketStats((stats) => {
        usePacketStore.getState().updateStats(stats);
      }),
    );
  }

  // 2. 加载主进程加密持久化配置
  const persisted = await window.commands.storageLoad();
  let clouds = persisted.clouds;
  let activeCloudId = persisted.activeCloudId;
  const dockNames = persisted.dockNames;
  const dockGenerations = persisted.dockGenerations;
  let themeMode = persisted.themeMode;

  // 3. 一次性无缝迁移旧 localStorage 配置到主进程安全存储
  if (clouds.length === 0) {
    const legacyClouds = readLegacyJson<CloudConfig[]>(LEGACY_KEYS.clouds, []);
    if (legacyClouds.length > 0) {
      clouds = legacyClouds;
      activeCloudId =
        localStorage.getItem(LEGACY_KEYS.activeCloudId) ?? legacyClouds[0]?.id ?? null;
      await window.commands.storageSaveClouds(clouds, activeCloudId);
      localStorage.removeItem(LEGACY_KEYS.clouds);
      localStorage.removeItem(LEGACY_KEYS.activeCloudId);
    }
  }

  if (Object.keys(dockNames).length === 0) {
    const legacyNames = readLegacyJson<Record<string, string>>(LEGACY_KEYS.dockNames, {});
    for (const [sn, name] of Object.entries(legacyNames)) {
      dockNames[sn] = name;
      await window.commands.storageSetDockName(sn, name);
    }
    if (Object.keys(legacyNames).length > 0) localStorage.removeItem(LEGACY_KEYS.dockNames);
  }

  if (Object.keys(dockGenerations).length === 0) {
    const legacyGens = readLegacyJson<Record<string, DockGeneration>>(
      LEGACY_KEYS.dockGenerations,
      {},
    );
    for (const [sn, gen] of Object.entries(legacyGens)) {
      if (gen === "dock2" || gen === "dock3" || gen === "dock4") {
        dockGenerations[sn] = gen;
        await window.commands.storageSetDockGeneration(sn, gen);
      }
    }
    if (Object.keys(legacyGens).length > 0) localStorage.removeItem(LEGACY_KEYS.dockGenerations);
  }

  const legacyTheme = localStorage.getItem(LEGACY_KEYS.themeMode);
  if (legacyTheme === "light" || legacyTheme === "dark") {
    themeMode = legacyTheme as ThemeMode;
    await window.commands.storageSetThemeMode(themeMode);
    localStorage.removeItem(LEGACY_KEYS.themeMode);
  }

  useUiStore.getState().hydrateThemeMode(themeMode);
  useUiStore.getState().hydrateInspectorAutoTail(persisted.inspectorAutoTail);
  useDeviceStore.getState().hydrateMetadata(dockNames, dockGenerations);
  useCloudStore.getState().hydrate({
    clouds,
    activeCloudId,
    workMode: persisted.workMode,
  });

  // 4. 同步主进程当前 MQTT 状态；若未连接且存在激活 Cloud，则自动发起连接
  const status = await window.commands.mqttGetStatus();
  useCloudStore.getState().setMqttStatus(status);

  const effectiveActive = useCloudStore.getState().activeCloudId;
  const activeCloud = clouds.find((c) => c.id === effectiveActive);
  if (
    activeCloud &&
    !(
      status.cloudId === activeCloud.id &&
      (status.state === "connected" || status.state === "connecting")
    )
  ) {
    void window.commands.mqttConnect(activeCloud);
  }
}

export function disposeAppStores(): void {
  for (const fn of cleanupFns) fn();
  cleanupFns = [];
  initialized = false;
}
