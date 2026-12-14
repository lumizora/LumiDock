import type {
  AircraftBatteryCell,
  DeviceStorage,
  DockProperties,
  DockSubDeviceState,
  M4dM4tdProperties,
} from "../dji";
import { createDefaultDockProperties, createDefaultM4dM4tdProperties } from "../dji";
import type { DockGeneration } from "../ipc-schemas";

export type { DockGeneration };

/** DJI Cloud API 报文频道类型。 */
export type PacketChannel =
  | "osd"
  | "state"
  | "state_reply"
  | "services"
  | "services_reply"
  | "events"
  | "events_reply"
  | "requests"
  | "requests_reply"
  | "status"
  | "status_reply"
  | "drc_up"
  | "drc_down"
  | "unknown";

export type PacketDirection = "up" | "down" | "unknown";

export interface ParsedTopic {
  raw: string;
  namespace: "thing" | "sys" | "unknown";
  sn: string | null;
  channel: PacketChannel;
  direction: PacketDirection;
}

/** 指令危险等级（用于真机安全护栏分级确认）。 */
export type CommandDangerLevel = "safe" | "caution" | "danger";

/** 子设备域类型（对齐 DJI 产品支持枚举）。 */
export type SubDeviceDomain = "0" | "3" | "6" | "7" | "8" | "9" | string;

export interface SubDeviceNode {
  sn: string;
  domain: SubDeviceDomain;
  type: number | null;
  subType: number | null;
  modelKey: string | null;
  /** 通道索引（如多机 A/B 或 P2P）。 */
  index: string | null;
  /** 拓扑关系：1 代理上云 / 2 仅关联 / 3 仅上报。 */
  relation: number | null;
  thingVersion: string | null;
  online: boolean;
  lastSeen: number;
}

/**
 * 网关-子设备树形节点：
 * - Dock 2 (3-2-0) / Dock 3 (3-3-0)：自身即网关，挂载 1 台飞行器
 * - Dock 4 (9-131-0)：O4 地面站 (8-135-0) 为网关，挂载机场、M5TD、中继、DJI Power 等多类子设备
 */
export interface GatewayNode {
  sn: string;
  domain: SubDeviceDomain;
  type: number | null;
  subType: number | null;
  modelKey: string | null;
  generation: DockGeneration | null;
  isExternalGroundStation: boolean;
  thingVersion: string | null;
  subDevices: Record<string, SubDeviceNode>;
  lastSeen: number;
}

/** 渲染层环形缓冲中保存的一条解析后报文。 */
export interface PacketEntry {
  id: number;
  cloudId: string;
  topic: string;
  parsedTopic: ParsedTopic;
  payload: string;
  timestamp: number;
  method: string | null;
  tid: string | null;
  bid: string | null;
  gateway: string | null;
  result: number | null;
  needReply: boolean;
}

export interface MonitoredAircraft extends M4dM4tdProperties {
  sn: string;
  name: string;
  model: string;
  mode_code: number | null;
  mode_code_reason: number | null;
  firmware_version: string | null;
  battery: {
    capacity_percent: number | null;
    remain_flight_time: number | null;
    return_home_power: number | null;
    landing_power: number | null;
    batteries: AircraftBatteryCell[];
  };
  wind_speed: number | null;
  wind_direction: number | null;
  home_distance: number | null;
  elevation: number | null;
  height: number | null;
  latitude: number | null;
  longitude: number | null;
  horizontal_speed: number | null;
  vertical_speed: number | null;
  speed_x: number | null;
  speed_y: number | null;
  speed_z: number | null;
  ultrasonic_height: number | null;
  gimbal_pitch: number | null;
  gimbal_roll: number | null;
  gimbal_yaw: number | null;
  storage: DeviceStorage | null;
  lastReport: number;
}

export interface DockBatterySystemSummary {
  total_slots: number | null;
  present_count: number | null;
}

export interface MonitoredDock extends DockProperties {
  sn: string;
  name: string;
  model: string;
  generation: DockGeneration | null;
  gatewaySn: string;
  relaySn: string | null;
  mode_code: number;
  cover_state: number;
  emergency_stop_state: number;
  drone_in_dock: number;
  wind_speed: number;
  environment_temperature: number;
  temperature: number;
  rainfall: number;
  firmware_version: string | null;
  latitude: number | null;
  longitude: number | null;
  height: number | null;
  storage: DeviceStorage | null;
  sub_device: (DockSubDeviceState & { device_sn: string }) | null;
  putter_state?: number | null;
  gimbal_holder_state?: number | null;
  battery_swap_times?: number | null;
  battery_system?: DockBatterySystemSummary | null;
  deployment_mode?: number | null;
  electric_supply_voltage?: number | null;
  acdc_power_input?: number | null;
  poe_power_output?: number | null;
  aircraft: MonitoredAircraft | null;
  lastReport: number;
}

export function createDefaultMonitoredAircraft(sn: string): MonitoredAircraft {
  return {
    sn,
    name: sn,
    model: "未识别飞行器",
    ...createDefaultM4dM4tdProperties(),
    mode_code: null,
    mode_code_reason: null,
    firmware_version: null,
    battery: {
      capacity_percent: null,
      remain_flight_time: null,
      return_home_power: null,
      landing_power: null,
      batteries: [],
    },
    wind_speed: null,
    wind_direction: null,
    home_distance: null,
    elevation: null,
    height: null,
    latitude: null,
    longitude: null,
    horizontal_speed: null,
    vertical_speed: null,
    speed_x: null,
    speed_y: null,
    speed_z: null,
    ultrasonic_height: null,
    gimbal_pitch: null,
    gimbal_roll: null,
    gimbal_yaw: null,
    storage: null,
    lastReport: 0,
  };
}

export function createDefaultMonitoredDock(sn: string): MonitoredDock {
  return {
    sn,
    name: sn,
    model: "未识别机型",
    generation: null,
    gatewaySn: sn,
    relaySn: null,
    ...createDefaultDockProperties(),
    mode_code: 0,
    cover_state: 0,
    emergency_stop_state: 0,
    drone_in_dock: 1,
    wind_speed: 0,
    environment_temperature: 0,
    temperature: 0,
    rainfall: 0,
    firmware_version: null,
    latitude: null,
    longitude: null,
    height: null,
    storage: null,
    sub_device: null,
    aircraft: null,
    lastReport: 0,
  };
}
