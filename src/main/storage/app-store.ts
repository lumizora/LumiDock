import { safeStorage } from "electron";
import Store from "electron-store";
import type { CloudConfig } from "../../shared/dji";
import type { DockGeneration, PersistedAppState, ThemeMode, WorkMode } from "../../shared/ipc";

const ENC_PREFIX = "enc:v1:";
const STORE_NAME = "lumidock-config";

interface StoredCloudConfig extends Omit<CloudConfig, "password"> {
  password?: string;
}

type RawStoreSchema = {
  clouds: StoredCloudConfig[];
  activeCloudId: string | null;
  dockNames: Record<string, string>;
  dockGenerations: Record<string, DockGeneration>;
  workMode: WorkMode;
  themeMode: ThemeMode;
  inspectorAutoTail: boolean;
};

const DEFAULT_STATE: RawStoreSchema = {
  clouds: [],
  activeCloudId: null,
  dockNames: {},
  dockGenerations: {},
  workMode: "observer",
  themeMode: "light",
  inspectorAutoTail: true,
};

const store = new Store<RawStoreSchema>({
  name: STORE_NAME,
  defaults: DEFAULT_STATE,
});

function encryptSecret(plain?: string): string | undefined {
  if (!plain) return undefined;
  try {
    if (safeStorage.isEncryptionAvailable()) {
      const cipher = safeStorage.encryptString(plain);
      return `${ENC_PREFIX}${cipher.toString("base64")}`;
    }
  } catch (err) {
    console.warn("[app-store] safeStorage encrypt failed, storing plaintext:", err);
  }
  return plain;
}

function decryptSecret(stored?: string): string | undefined {
  if (!stored) return undefined;
  if (!stored.startsWith(ENC_PREFIX)) return stored;
  try {
    if (safeStorage.isEncryptionAvailable()) {
      const buf = Buffer.from(stored.slice(ENC_PREFIX.length), "base64");
      return safeStorage.decryptString(buf);
    }
  } catch (err) {
    console.warn("[app-store] safeStorage decrypt failed:", err);
  }
  return undefined;
}

export function loadPersistedState(): PersistedAppState {
  const clouds = (store.get("clouds") ?? []).map((cloud) => ({
    ...cloud,
    password: decryptSecret(cloud.password),
  }));

  return {
    clouds,
    activeCloudId: store.get("activeCloudId") ?? null,
    dockNames: store.get("dockNames") ?? {},
    dockGenerations: store.get("dockGenerations") ?? {},
    workMode: store.get("workMode") ?? "observer",
    themeMode: store.get("themeMode") ?? "light",
    inspectorAutoTail: store.get("inspectorAutoTail") ?? true,
  };
}

export function saveCloudsState(clouds: CloudConfig[], activeCloudId: string | null): void {
  const encrypted: StoredCloudConfig[] = clouds.map((cloud) => ({
    id: cloud.id,
    name: cloud.name,
    brokerUrl: cloud.brokerUrl,
    username: cloud.username,
    password: encryptSecret(cloud.password),
    mediaBaseUrl: cloud.mediaBaseUrl,
  }));
  store.set("clouds", encrypted);
  store.set("activeCloudId", activeCloudId);
}

export function saveDockName(sn: string, name: string): void {
  const current = store.get("dockNames") ?? {};
  store.set("dockNames", { ...current, [sn]: name });
}

export function saveDockGeneration(sn: string, generation: DockGeneration): void {
  const current = store.get("dockGenerations") ?? {};
  store.set("dockGenerations", { ...current, [sn]: generation });
}

export function saveWorkMode(mode: WorkMode): void {
  store.set("workMode", mode);
}

export function saveThemeMode(mode: ThemeMode): void {
  store.set("themeMode", mode);
}

export function saveInspectorAutoTail(autoTail: boolean): void {
  store.set("inspectorAutoTail", autoTail);
}

export function getWorkMode(): WorkMode {
  return store.get("workMode") ?? "observer";
}
