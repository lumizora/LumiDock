import type { MqttMessageEvent } from "@shared/ipc";
import {
  bestLinkGatewayFromMessage,
  createDefaultMonitoredAircraft,
  createDefaultMonitoredDock,
  DOCK_PROFILES,
  type DockGeneration,
  djiDeviceKindFromMessage,
  type GatewayNode,
  type HmsAlarmRecord,
  isDrcOsdInfoPush,
  type MonitoredAircraft,
  type MonitoredDock,
  mergeAircraftDrcOsdFromMessage,
  mergeAircraftFromMessage,
  mergeDockFromMessage,
  parseHmsEventMessage,
  parseTopic,
  parseTopoUpdate,
} from "@shared/protocol";
import { produce } from "immer";
import { create } from "zustand";

interface DeviceState {
  gatewaysByCloud: Record<string, Record<string, GatewayNode>>;
  docksByCloud: Record<string, Record<string, MonitoredDock>>;
  aircraftByCloud: Record<string, Record<string, MonitoredAircraft>>;
  hmsByCloud: Record<string, Record<string, HmsAlarmRecord>>;
  dockNames: Record<string, string>;
  dockGenerations: Record<string, DockGeneration>;

  hydrateMetadata: (
    dockNames: Record<string, string>,
    dockGenerations: Record<string, DockGeneration>,
  ) => void;
  ingestBatch: (events: MqttMessageEvent[]) => void;
  renameDock: (sn: string, name: string) => void;
  setDockGeneration: (sn: string, generation: DockGeneration) => void;
  clearInactiveHms: (cloudId: string) => void;
  clearCloud: (cloudId: string) => void;
}

function resolveDockWithMetadata(
  dock: MonitoredDock,
  dockNames: Record<string, string>,
  dockGenerations: Record<string, DockGeneration>,
): MonitoredDock {
  const savedName = dockNames[dock.sn];
  const savedGen = dockGenerations[dock.sn];
  // 报文自动识别始终优先，手动指定仅作为无法识别时的兜底
  const effectiveGen = dock.generation ?? savedGen ?? null;
  if (savedName === undefined && effectiveGen === dock.generation) return dock;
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
  hmsByCloud: {},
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

    // 热路径采用显式按需浅拷贝（零 Immer Proxy / autoFreeze 分配），仅克隆实际发生变更的云分支
    set((state) => {
      let nextGatewaysByCloud = state.gatewaysByCloud;
      let nextDocksByCloud = state.docksByCloud;
      let nextAircraftByCloud = state.aircraftByCloud;
      let nextHmsByCloud = state.hmsByCloud;

      const clonedGatewaysClouds = new Set<string>();
      const clonedDocksClouds = new Set<string>();
      const clonedAircraftClouds = new Set<string>();
      const clonedHmsClouds = new Set<string>();

      const getMutableGateways = (cloudId: string): Record<string, GatewayNode> => {
        if (!clonedGatewaysClouds.has(cloudId)) {
          if (nextGatewaysByCloud === state.gatewaysByCloud) {
            nextGatewaysByCloud = { ...state.gatewaysByCloud };
          }
          nextGatewaysByCloud[cloudId] = { ...(nextGatewaysByCloud[cloudId] ?? {}) };
          clonedGatewaysClouds.add(cloudId);
        }
        return nextGatewaysByCloud[cloudId]!;
      };

      const getMutableDocks = (cloudId: string): Record<string, MonitoredDock> => {
        if (!clonedDocksClouds.has(cloudId)) {
          if (nextDocksByCloud === state.docksByCloud) {
            nextDocksByCloud = { ...state.docksByCloud };
          }
          nextDocksByCloud[cloudId] = { ...(nextDocksByCloud[cloudId] ?? {}) };
          clonedDocksClouds.add(cloudId);
        }
        return nextDocksByCloud[cloudId]!;
      };

      const getMutableAircrafts = (cloudId: string): Record<string, MonitoredAircraft> => {
        if (!clonedAircraftClouds.has(cloudId)) {
          if (nextAircraftByCloud === state.aircraftByCloud) {
            nextAircraftByCloud = { ...state.aircraftByCloud };
          }
          nextAircraftByCloud[cloudId] = { ...(nextAircraftByCloud[cloudId] ?? {}) };
          clonedAircraftClouds.add(cloudId);
        }
        return nextAircraftByCloud[cloudId]!;
      };

      const getMutableHms = (cloudId: string): Record<string, HmsAlarmRecord> => {
        if (!clonedHmsClouds.has(cloudId)) {
          if (nextHmsByCloud === state.hmsByCloud) {
            nextHmsByCloud = { ...state.hmsByCloud };
          }
          nextHmsByCloud[cloudId] = { ...(nextHmsByCloud[cloudId] ?? {}) };
          clonedHmsClouds.add(cloudId);
        }
        return nextHmsByCloud[cloudId]!;
      };

      let mutated = false;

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

        // 0. HMS 健康告警事件（thing/product/{device_sn}/events, method=hms）
        if (parsedTopic.channel === "events" && json.method === "hms") {
          const parsedHms = parseHmsEventMessage(topicSn, json, event.timestamp);
          if (!parsedHms) continue;

          const currentHms = nextHmsByCloud[cloudId];
          const activeIds = new Set(parsedHms.items.map((item) => item.id));
          let hasToDeactivate = false;
          if (currentHms) {
            for (const existing of Object.values(currentHms)) {
              if (
                existing.deviceSn === parsedHms.deviceSn &&
                existing.active &&
                !activeIds.has(existing.id)
              ) {
                hasToDeactivate = true;
                break;
              }
            }
          }
          if (!hasToDeactivate && parsedHms.items.length === 0) {
            continue;
          }

          const hmsMap = getMutableHms(cloudId);
          mutated = true;

          if (hasToDeactivate) {
            for (const [id, existing] of Object.entries(hmsMap)) {
              if (
                existing.deviceSn === parsedHms.deviceSn &&
                existing.active &&
                !activeIds.has(existing.id)
              ) {
                hmsMap[id] = { ...existing, active: false };
              }
            }
          }
          for (const nextItem of parsedHms.items) {
            const prev = hmsMap[nextItem.id];
            hmsMap[nextItem.id] = prev
              ? {
                  ...nextItem,
                  firstSeen: prev.firstSeen,
                  lastSeen: event.timestamp,
                  active: true,
                }
              : nextItem;
          }
          // 仅限制已消除历史告警上限（200 条），避免长时间挂机内存膨胀
          let inactiveCount = 0;
          for (const item of Object.values(hmsMap)) {
            if (!item.active) inactiveCount += 1;
          }
          if (inactiveCount > 200) {
            const inactive = Object.values(hmsMap)
              .filter((a) => !a.active)
              .sort((a, b) => a.lastSeen - b.lastSeen);
            for (const stale of inactive.slice(0, inactive.length - 200)) {
              delete hmsMap[stale.id];
            }
          }
          continue;
        }

        // 1. 拓扑更新（sys/product/{gateway_sn}/status）
        if (parsedTopic.channel === "status" && json.method === "update_topo") {
          const gw = parseTopoUpdate(topicSn, json, event.timestamp);
          if (!gw) continue;

          const gateways = getMutableGateways(cloudId);
          gateways[topicSn] = gw;
          mutated = true;

          const subs = Object.values(gw.subDevices);
          const aircraftSub = subs.find((s) => s.domain === "0");
          const relaySub = subs.find((s) => s.domain === "6");
          const aircrafts = nextAircraftByCloud[cloudId] ?? {};

          if (gw.isExternalGroundStation) {
            // O4 地面站 (8-135-0) 下挂 Dock 4 (9-131-0)
            const docks = getMutableDocks(cloudId);
            for (const sub of subs) {
              if (sub.domain !== "9" || sub.type !== 131) continue;
              const base = docks[sub.sn] ?? createDefaultMonitoredDock(sub.sn);
              const nextDock: MonitoredDock = {
                ...base,
                gatewaySn: gw.sn,
                generation: "dock4",
                model: DOCK_PROFILES.dock4.name,
                name: state.dockNames[sub.sn] || base.name,
                relaySn: relaySub?.sn ?? base.relaySn,
                lastReport: event.timestamp,
              };
              if (aircraftSub) {
                nextDock.sub_device = {
                  device_sn: aircraftSub.sn,
                  device_model_key: aircraftSub.modelKey ?? "0-130-0",
                  device_online_status: 1,
                  device_paired: 1,
                };
                nextDock.aircraft =
                  aircrafts[aircraftSub.sn] ??
                  base.aircraft ??
                  createDefaultMonitoredAircraft(aircraftSub.sn);
              }
              docks[sub.sn] = nextDock;
            }
          } else if (gw.generation === "dock2" || gw.generation === "dock3") {
            // Dock 2 / Dock 3 自身即网关
            const docks = getMutableDocks(cloudId);
            const base = docks[gw.sn] ?? createDefaultMonitoredDock(gw.sn);
            const nextDock: MonitoredDock = {
              ...base,
              gatewaySn: gw.sn,
              generation: gw.generation,
              model: DOCK_PROFILES[gw.generation].name,
              name: state.dockNames[gw.sn] || base.name,
              lastReport: event.timestamp,
            };
            if (aircraftSub) {
              nextDock.sub_device = {
                device_sn: aircraftSub.sn,
                device_model_key: aircraftSub.modelKey,
                device_online_status: 1,
                device_paired: 1,
              };
              nextDock.aircraft =
                aircrafts[aircraftSub.sn] ??
                base.aircraft ??
                createDefaultMonitoredAircraft(aircraftSub.sn);
            }
            docks[gw.sn] = nextDock;
          }
          continue;
        }

        // 2. DRC 高频 OSD（thing/product/{gateway_sn}/drc/up）
        if (isDrcOsdInfoPush(event.topic, json)) {
          const readDocks = nextDocksByCloud[cloudId];
          if (!readDocks) continue;
          const targetDock = Object.values(readDocks).find(
            (d) => d.sn === topicSn || d.gatewaySn === topicSn,
          );
          const acSn = targetDock?.sub_device?.device_sn ?? targetDock?.aircraft?.sn;
          if (targetDock && acSn) {
            const aircrafts = getMutableAircrafts(cloudId);
            const docks = getMutableDocks(cloudId);
            const baseAc =
              aircrafts[acSn] ?? targetDock.aircraft ?? createDefaultMonitoredAircraft(acSn);
            const nextAc = mergeAircraftDrcOsdFromMessage(baseAc, json, event.timestamp);
            aircrafts[acSn] = nextAc;
            docks[targetDock.sn] = { ...targetDock, aircraft: nextAc };
            mutated = true;
          }
          continue;
        }

        // 3. 普通状态/OSD 遥测（state / osd）
        if (parsedTopic.channel !== "osd" && parsedTopic.channel !== "state") {
          continue;
        }

        let kind = djiDeviceKindFromMessage(json);
        if (kind === "unknown") {
          // 局部 state 增量帧（如仅含 { mode_code: 2 }）不含独有字段，按已知设备表兜底路由
          if (nextDocksByCloud[cloudId]?.[topicSn]) {
            kind = "dock";
          } else if (nextAircraftByCloud[cloudId]?.[topicSn]) {
            kind = "aircraft";
          }
        }
        if (kind === "dock") {
          const docks = getMutableDocks(cloudId);
          const aircrafts = nextAircraftByCloud[cloudId];
          const existing = docks[topicSn] ?? createDefaultMonitoredDock(topicSn);
          const merged = mergeDockFromMessage(existing, json, event.timestamp);
          const withMeta = resolveDockWithMetadata(merged, state.dockNames, state.dockGenerations);
          const subSn = withMeta.sub_device?.device_sn;
          if (subSn && aircrafts?.[subSn]) {
            withMeta.aircraft = aircrafts[subSn]!;
          }
          docks[topicSn] = withMeta;
          mutated = true;
        } else if (kind === "aircraft") {
          const aircrafts = getMutableAircrafts(cloudId);
          const baseAc = aircrafts[topicSn] ?? createDefaultMonitoredAircraft(topicSn);
          const mergedAc = mergeAircraftFromMessage(baseAc, json, event.timestamp);
          aircrafts[topicSn] = mergedAc;
          mutated = true;

          // 将最新飞行器遥测挂载回关联的机场
          const readDocks = nextDocksByCloud[cloudId];
          if (readDocks) {
            const linkGateway = bestLinkGatewayFromMessage(json);
            for (const dock of Object.values(readDocks)) {
              const matchesSub = dock.sub_device?.device_sn === topicSn;
              const matchesGateway =
                linkGateway != null &&
                (dock.sn === linkGateway || dock.gatewaySn === linkGateway) &&
                (!dock.sub_device?.device_sn || dock.sub_device.device_sn === topicSn);
              if (matchesSub || matchesGateway) {
                const docks = getMutableDocks(cloudId);
                docks[dock.sn] = {
                  ...dock,
                  aircraft: mergedAc,
                  sub_device: dock.sub_device ?? {
                    device_sn: topicSn,
                    device_model_key: null,
                    device_online_status: 1,
                    device_paired: 1,
                  },
                };
              }
            }
          }
        }
      }

      if (!mutated) return state;
      return {
        gatewaysByCloud: nextGatewaysByCloud,
        docksByCloud: nextDocksByCloud,
        aircraftByCloud: nextAircraftByCloud,
        hmsByCloud: nextHmsByCloud,
      };
    });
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

  clearInactiveHms: (cloudId) => {
    set(
      produce<DeviceState>((draft) => {
        const map = draft.hmsByCloud[cloudId];
        if (!map) return;
        for (const [id, item] of Object.entries(map)) {
          if (!item.active) delete map[id];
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
        delete draft.hmsByCloud[cloudId];
      }),
    );
  },
}));
