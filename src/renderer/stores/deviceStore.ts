import type { MqttMessageEvent } from "@shared/ipc";
import {
  bestLinkGatewayFromMessage,
  createDefaultMonitoredAircraft,
  createDefaultMonitoredDock,
  DOCK_PROFILES,
  type DockGeneration,
  djiDeviceKindFromMessage,
  type GatewayNode,
  isDrcOsdInfoPush,
  type MonitoredAircraft,
  type MonitoredDock,
  mergeAircraftDrcOsdFromMessage,
  mergeAircraftFromMessage,
  mergeDockFromMessage,
  parseTopic,
  parseTopoUpdate,
} from "@shared/protocol";
import { produce } from "immer";
import { create } from "zustand";

interface DeviceState {
  gatewaysByCloud: Record<string, Record<string, GatewayNode>>;
  docksByCloud: Record<string, Record<string, MonitoredDock>>;
  aircraftByCloud: Record<string, Record<string, MonitoredAircraft>>;
  dockNames: Record<string, string>;
  dockGenerations: Record<string, DockGeneration>;

  hydrateMetadata: (
    dockNames: Record<string, string>,
    dockGenerations: Record<string, DockGeneration>,
  ) => void;
  ingestBatch: (events: MqttMessageEvent[]) => void;
  renameDock: (sn: string, name: string) => void;
  setDockGeneration: (sn: string, generation: DockGeneration) => void;
  clearCloud: (cloudId: string) => void;
}

function resolveDockWithMetadata(
  dock: MonitoredDock,
  dockNames: Record<string, string>,
  dockGenerations: Record<string, DockGeneration>,
): MonitoredDock {
  const savedName = dockNames[dock.sn];
  const savedGen = dockGenerations[dock.sn];
  const effectiveGen = savedGen ?? dock.generation;
  if (savedName === undefined && savedGen === undefined) return dock;
  return {
    ...dock,
    name: savedName || dock.name,
    generation: effectiveGen,
    model: effectiveGen ? DOCK_PROFILES[effectiveGen].name : dock.model,
  };
}

export const useDeviceStore = create<DeviceState>((set) => ({
  gatewaysByCloud: {},
  docksByCloud: {},
  aircraftByCloud: {},
  dockNames: {},
  dockGenerations: {},

  hydrateMetadata: (dockNames, dockGenerations) => {
    set(
      produce<DeviceState>((draft) => {
        draft.dockNames = dockNames;
        draft.dockGenerations = dockGenerations;
        for (const cloudDocks of Object.values(draft.docksByCloud)) {
          for (const sn of Object.keys(cloudDocks)) {
            const dock = cloudDocks[sn];
            if (dock) {
              cloudDocks[sn] = resolveDockWithMetadata(dock, dockNames, dockGenerations);
            }
          }
        }
      }),
    );
  },

  ingestBatch: (events) => {
    if (events.length === 0) return;

    set(
      produce<DeviceState>((draft) => {
        for (const event of events) {
          const parsedTopic = parseTopic(event.topic);
          const topicSn = parsedTopic.sn;
          if (!topicSn) continue;

          let json: Record<string, unknown>;
          try {
            const parsed = JSON.parse(event.payload);
            if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) continue;
            json = parsed as Record<string, unknown>;
          } catch {
            continue;
          }

          const cloudId = event.cloudId;
          draft.gatewaysByCloud[cloudId] ??= {};
          draft.docksByCloud[cloudId] ??= {};
          draft.aircraftByCloud[cloudId] ??= {};

          const gateways = draft.gatewaysByCloud[cloudId]!;
          const docks = draft.docksByCloud[cloudId]!;
          const aircrafts = draft.aircraftByCloud[cloudId]!;

          // 1. 拓扑更新（sys/product/{gateway_sn}/status）
          if (parsedTopic.channel === "status" && json.method === "update_topo") {
            const gw = parseTopoUpdate(topicSn, json, event.timestamp);
            if (!gw) continue;
            gateways[topicSn] = gw;

            const subs = Object.values(gw.subDevices);
            const aircraftSub = subs.find((s) => s.domain === "0");
            const relaySub = subs.find((s) => s.domain === "6");

            if (gw.isExternalGroundStation) {
              // O4 地面站 (8-135-0) 下挂 Dock 4 (9-131-0)
              for (const sub of subs) {
                if (sub.domain !== "9" || sub.type !== 131) continue;
                const existing = docks[sub.sn] ?? createDefaultMonitoredDock(sub.sn);
                existing.gatewaySn = gw.sn;
                existing.generation = draft.dockGenerations[sub.sn] ?? "dock4";
                existing.model = DOCK_PROFILES[existing.generation].name;
                existing.name = draft.dockNames[sub.sn] || existing.name;
                existing.relaySn = relaySub?.sn ?? existing.relaySn;
                existing.lastReport = event.timestamp;
                if (aircraftSub) {
                  existing.sub_device = {
                    device_sn: aircraftSub.sn,
                    device_model_key: aircraftSub.modelKey ?? "0-130-0",
                    device_online_status: 1,
                    device_paired: 1,
                  };
                  existing.aircraft =
                    aircrafts[aircraftSub.sn] ??
                    existing.aircraft ??
                    createDefaultMonitoredAircraft(aircraftSub.sn);
                }
                docks[sub.sn] = existing;
              }
            } else if (gw.generation === "dock2" || gw.generation === "dock3") {
              // Dock 2 / Dock 3 自身即网关
              const existing = docks[gw.sn] ?? createDefaultMonitoredDock(gw.sn);
              existing.gatewaySn = gw.sn;
              existing.generation = draft.dockGenerations[gw.sn] ?? gw.generation;
              existing.model = DOCK_PROFILES[existing.generation].name;
              existing.name = draft.dockNames[gw.sn] || existing.name;
              existing.lastReport = event.timestamp;
              if (aircraftSub) {
                existing.sub_device = {
                  device_sn: aircraftSub.sn,
                  device_model_key: aircraftSub.modelKey,
                  device_online_status: 1,
                  device_paired: 1,
                };
                existing.aircraft =
                  aircrafts[aircraftSub.sn] ??
                  existing.aircraft ??
                  createDefaultMonitoredAircraft(aircraftSub.sn);
              }
              docks[gw.sn] = existing;
            }
            continue;
          }

          // 2. DRC 高频 OSD（thing/product/{gateway_sn}/drc/up）
          if (isDrcOsdInfoPush(event.topic, json)) {
            const targetDock = Object.values(docks).find(
              (d) => d.sn === topicSn || d.gatewaySn === topicSn,
            );
            const acSn = targetDock?.sub_device?.device_sn ?? targetDock?.aircraft?.sn;
            if (targetDock && acSn) {
              const baseAc =
                aircrafts[acSn] ?? targetDock.aircraft ?? createDefaultMonitoredAircraft(acSn);
              const nextAc = mergeAircraftDrcOsdFromMessage(baseAc, json, event.timestamp);
              aircrafts[acSn] = nextAc;
              targetDock.aircraft = nextAc;
            }
            continue;
          }

          // 3. 普通状态/OSD 遥测（state / osd）
          if (parsedTopic.channel !== "osd" && parsedTopic.channel !== "state") {
            continue;
          }

          const kind = djiDeviceKindFromMessage(json);
          if (kind === "dock") {
            const existing = docks[topicSn] ?? createDefaultMonitoredDock(topicSn);
            const merged = mergeDockFromMessage(existing, json, event.timestamp);
            const withMeta = resolveDockWithMetadata(
              merged,
              draft.dockNames,
              draft.dockGenerations,
            );
            const subSn = withMeta.sub_device?.device_sn;
            if (subSn && aircrafts[subSn]) {
              withMeta.aircraft = aircrafts[subSn]!;
            }
            docks[topicSn] = withMeta;
          } else if (kind === "aircraft") {
            const baseAc = aircrafts[topicSn] ?? createDefaultMonitoredAircraft(topicSn);
            const mergedAc = mergeAircraftFromMessage(baseAc, json, event.timestamp);
            aircrafts[topicSn] = mergedAc;

            // 将最新飞行器遥测挂载回关联的机场
            const linkGateway = bestLinkGatewayFromMessage(json);
            for (const dock of Object.values(docks)) {
              const matchesSub = dock.sub_device?.device_sn === topicSn;
              const matchesGateway =
                linkGateway != null &&
                (dock.sn === linkGateway || dock.gatewaySn === linkGateway) &&
                (!dock.sub_device?.device_sn || dock.sub_device.device_sn === topicSn);
              if (matchesSub || matchesGateway) {
                dock.aircraft = mergedAc;
                if (!dock.sub_device) {
                  dock.sub_device = {
                    device_sn: topicSn,
                    device_model_key: null,
                    device_online_status: 1,
                    device_paired: 1,
                  };
                }
              }
            }
          }
        }
      }),
    );
  },

  renameDock: (sn, name) => {
    void window.commands.storageSetDockName(sn, name);
    set(
      produce<DeviceState>((draft) => {
        draft.dockNames[sn] = name;
        for (const cloudDocks of Object.values(draft.docksByCloud)) {
          if (cloudDocks[sn]) {
            cloudDocks[sn]!.name = name;
          }
        }
      }),
    );
  },

  setDockGeneration: (sn, generation) => {
    void window.commands.storageSetDockGeneration(sn, generation);
    set(
      produce<DeviceState>((draft) => {
        draft.dockGenerations[sn] = generation;
        for (const cloudDocks of Object.values(draft.docksByCloud)) {
          const dock = cloudDocks[sn];
          if (dock) {
            dock.generation = generation;
            dock.model = DOCK_PROFILES[generation].name;
          }
        }
      }),
    );
  },

  clearCloud: (cloudId) => {
    set(
      produce<DeviceState>((draft) => {
        delete draft.gatewaysByCloud[cloudId];
        delete draft.docksByCloud[cloudId];
        delete draft.aircraftByCloud[cloudId];
      }),
    );
  },
}));
