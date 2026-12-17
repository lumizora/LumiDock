import type { AircraftBatteryCell, DeviceStorage, DrcOsdInfo } from "../dji";
import { DOCK_PROFILES, detectDockGeneration } from "./profiles";
import type {
  GatewayNode,
  MonitoredAircraft,
  MonitoredDock,
  PacketChannel,
  PacketDirection,
  ParsedTopic,
  SubDeviceNode,
} from "./types";

export type ModeBadgeVariant = "success" | "warning" | "error" | "info" | "neutral" | "purple";
export type ModeDotVariant = "success" | "warning" | "error" | "accent" | "neutral";

export const MODE_MAP: Record<
  number,
  { text: string; variant: ModeBadgeVariant; dotVariant: ModeDotVariant }
> = {
  0: { text: "IDLE / 待命", variant: "success", dotVariant: "success" },
  1: { text: "DEBUG / 现场调试", variant: "warning", dotVariant: "warning" },
  2: { text: "REMOTE / 远程调试", variant: "warning", dotVariant: "warning" },
  3: { text: "UPGRADE / 固件升级", variant: "purple", dotVariant: "accent" },
  4: { text: "WORKING / 工作中", variant: "info", dotVariant: "accent" },
  5: { text: "CALIBRATE / 待校准", variant: "error", dotVariant: "error" },
  6: { text: "LOW_POWER / 低功耗", variant: "neutral", dotVariant: "neutral" },
  8: { text: "SWAPPING / 换电中", variant: "info", dotVariant: "accent" },
  9: { text: "LOG / 日志上报中", variant: "neutral", dotVariant: "accent" },
};

export const MODE_DETAIL_MAP: Record<number, string> = {
  0: "IDLE / 待命模式",
  1: "DEBUG / 现场调试模式",
  2: "REMOTE / 远程调试模式",
  3: "UPGRADE / 固件升级中",
  4: "WORKING / 工作中",
  5: "CALIBRATE / 待校准状态",
  6: "LOW_POWER / 低功耗模式",
  8: "SWAPPING / 换电中",
  9: "LOG / 日志上报中",
};

export const COVER_SHORT_MAP: Record<number, string> = {
  0: "舱门已关",
  1: "舱门已开",
  2: "舱盖半开",
  3: "舱盖异常",
};

export const COVER_DETAIL_MAP: Record<number, string> = {
  0: "0 (Closed / 已关闭)",
  1: "1 (Opened / 已开启)",
  2: "2 (Half-open / 半开)",
  3: "3 (Abnormal / 舱盖状态异常)",
};

export const RAIN_MAP: Record<number, string> = {
  0: "0 (无雨)",
  1: "1 (小雨)",
  2: "2 (中雨)",
  3: "3 (大雨)",
};

export const AIRCRAFT_MODE_MAP: Record<number, string> = {
  0: "待机",
  1: "起飞准备",
  2: "起飞准备完毕",
  3: "手动飞行",
  4: "自动起飞",
  5: "航线飞行",
  6: "全景拍照",
  7: "智能跟随",
  8: "ADS-B 躲避",
  9: "自动返航",
  10: "自动降落",
  11: "强制降落",
  12: "三桨叶降落",
  13: "升级中",
  14: "未连接",
  15: "APAS",
  16: "虚拟摇杆状态",
  17: "指令飞行",
  18: "空中 RTK 收敛模式",
  19: "机场选址中",
  20: "POI 环绕",
  21: "进离场航线飞行中",
};

export function modeBadge(code: number): {
  text: string;
  variant: ModeBadgeVariant;
  dotVariant: ModeDotVariant;
} {
  return (
    MODE_MAP[code] ?? {
      text: `MODE_${code}`,
      variant: "neutral",
      dotVariant: "neutral",
    }
  );
}

/** 解析 DJI Cloud API MQTT Topic 的命名空间、设备 SN、频道和方向。 */
export function parseTopic(topic: string): ParsedTopic {
  const parts = topic.split("/");
  const ns = parts[0] === "thing" || parts[0] === "sys" ? parts[0] : "unknown";
  const sn = parts.length >= 3 && parts[1] === "product" && parts[2] ? parts[2] : null;
  const tail = parts.slice(3).join("/");

  const channelMap: Record<string, { channel: PacketChannel; direction: PacketDirection }> = {
    osd: { channel: "osd", direction: "up" },
    state: { channel: "state", direction: "up" },
    state_reply: { channel: "state_reply", direction: "down" },
    services: { channel: "services", direction: "down" },
    services_reply: { channel: "services_reply", direction: "up" },
    events: { channel: "events", direction: "up" },
    events_reply: { channel: "events_reply", direction: "down" },
    requests: { channel: "requests", direction: "up" },
    requests_reply: { channel: "requests_reply", direction: "down" },
    status: { channel: "status", direction: "up" },
    status_reply: { channel: "status_reply", direction: "down" },
    "drc/up": { channel: "drc_up", direction: "up" },
    "drc/down": { channel: "drc_down", direction: "down" },
  };

  const matched = channelMap[tail];
  return {
    raw: topic,
    namespace: ns,
    sn,
    channel: matched?.channel ?? "unknown",
    direction: matched?.direction ?? "unknown",
  };
}

export function snFromTopic(topic: string): string | null {
  return parseTopic(topic).sn;
}

type AnyRecord = Record<string, unknown>;
export type DjiDeviceKind = "dock" | "aircraft" | "unknown";

function num(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

function validTelemetryNum(value: unknown): number | undefined {
  const next = num(value);
  if (next === undefined || next === 32767) return undefined;
  return next;
}

function text(value: unknown): string | undefined {
  return typeof value === "string" && value.length > 0 ? value : undefined;
}

function record(value: unknown): AnyRecord | undefined {
  return value != null && typeof value === "object" && !Array.isArray(value)
    ? (value as AnyRecord)
    : undefined;
}

function array(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

function hasAny(data: AnyRecord, fields: readonly string[]): boolean {
  return fields.some((field) => data[field] !== undefined);
}

export function extractPacketMeta(json: AnyRecord | null): {
  method: string | null;
  tid: string | null;
  bid: string | null;
  gateway: string | null;
  result: number | null;
  needReply: boolean;
  progressPercent: number | null;
} {
  if (!json) {
    return {
      method: null,
      tid: null,
      bid: null,
      gateway: null,
      result: null,
      needReply: false,
      progressPercent: null,
    };
  }
  const data = record(json.data);
  const result = (data ? num(data.result) : undefined) ?? num(json.result) ?? null;
  const output = data ? record(data.output) : undefined;
  const progress = output ? record(output.progress) : undefined;
  const progressPercent = progress ? (num(progress.percent) ?? null) : null;

  return {
    method: text(json.method) ?? null,
    tid: text(json.tid) ?? null,
    bid: text(json.bid) ?? null,
    gateway: text(json.gateway) ?? null,
    result,
    needReply: json.need_reply === 1 || json.need_reply === true,
    progressPercent,
  };
}

/**
 * 解析 `sys/product/{gateway_sn}/status` 的 `update_topo` 报文为统一 `GatewayNode -> SubDeviceNode[]` 树。
 */
export function parseTopoUpdate(
  gatewaySn: string,
  json: AnyRecord,
  timestamp = Date.now(),
): GatewayNode | null {
  if (json.method !== "update_topo") return null;
  const data = record(json.data);
  if (!data) return null;

  const domain = text(data.domain) ?? num(data.domain)?.toString() ?? "";
  const type = num(data.type) ?? null;
  const subType = num(data.sub_type) ?? null;
  const modelKey =
    domain && type != null && subType != null ? `${domain}-${type}-${subType}` : null;
  const isO4GroundStation = domain === "8" && type === 135;

  const subDevices: Record<string, SubDeviceNode> = {};
  for (const rawSub of array(data.sub_devices)) {
    const sub = record(rawSub);
    if (!sub) continue;
    const subSn = text(sub.sn);
    if (!subSn) continue;
    const sDomain = text(sub.domain) ?? num(sub.domain)?.toString() ?? "";
    const sType = num(sub.type) ?? null;
    const sSubType = num(sub.sub_type) ?? null;
    const sModelKey =
      sDomain && sType != null && sSubType != null ? `${sDomain}-${sType}-${sSubType}` : null;

    subDevices[subSn] = {
      sn: subSn,
      domain: sDomain,
      type: sType,
      subType: sSubType,
      modelKey: sModelKey,
      index: text(sub.index) ?? null,
      relation: num(sub.relation) ?? null,
      thingVersion: text(sub.thing_version) ?? null,
      online: true,
      lastSeen: timestamp,
    };
  }

  let generation = detectDockGeneration({ sn: gatewaySn, modelKey });
  if (!generation && isO4GroundStation) {
    const hasDock4 = Object.values(subDevices).some((s) => s.domain === "9" && s.type === 131);
    if (hasDock4) generation = "dock4";
  }

  return {
    sn: gatewaySn,
    domain,
    type,
    subType,
    modelKey,
    generation,
    isExternalGroundStation: isO4GroundStation,
    thingVersion: text(data.thing_version) ?? null,
    subDevices,
    lastSeen: timestamp,
  };
}

function mergeStorage(current: DeviceStorage | null, value: unknown): DeviceStorage | null {
  const data = record(value);
  if (!data) return current;
  return {
    total: validTelemetryNum(data.total) ?? current?.total ?? null,
    used: validTelemetryNum(data.used) ?? current?.used ?? null,
  };
}

function mergeBatteryCells(items: unknown[]): AircraftBatteryCell[] {
  return items.flatMap((item) => {
    const data = record(item);
    if (!data) return [];
    return [
      {
        index: validTelemetryNum(data.index) ?? null,
        sn: text(data.sn) ?? null,
        capacity_percent: validTelemetryNum(data.capacity_percent) ?? null,
        temperature: validTelemetryNum(data.temperature) ?? null,
        voltage: validTelemetryNum(data.voltage) ?? null,
        firmware_version: text(data.firmware_version) ?? null,
        loop_times: validTelemetryNum(data.loop_times) ?? null,
        high_voltage_storage_days: validTelemetryNum(data.high_voltage_storage_days) ?? null,
      },
    ];
  });
}

const DOCK_ONLY_FIELDS = [
  "backup_battery",
  "battery_store_mode",
  "battery_swap_times",
  "battery_system",
  "cover_state",
  "drone_in_dock",
  "emergency_stop_state",
  "environment_temperature",
  "flighttask_step_code",
  "gimbal_holder_state",
  "job_number",
  "network_state",
  "putter_state",
  "rainfall",
  "sub_device",
  "supplement_light_state",
] as const;

const AIRCRAFT_ONLY_FIELDS = [
  "attitude_head",
  "attitude_pitch",
  "attitude_roll",
  "battery",
  "best_link_gateway",
  "elevation",
  "gear",
  "home_distance",
  "horizontal_speed",
  "mode_code_reason",
  "total_flight_distance",
  "total_flight_time",
  "vertical_speed",
] as const;

export function djiDeviceKindFromMessage(json: AnyRecord): DjiDeviceKind {
  const data = record(json.data) ?? {};
  if (hasAny(data, DOCK_ONLY_FIELDS)) return "dock";
  if (hasAny(data, AIRCRAFT_ONLY_FIELDS)) return "aircraft";
  return "unknown";
}

export function isDrcOsdTopic(topic: string): boolean {
  return parseTopic(topic).channel === "drc_up";
}

export function isDrcOsdInfoPush(topic: string, json: AnyRecord): boolean {
  return isDrcOsdTopic(topic) && json.method === "osd_info_push" && record(json.data) != null;
}

export function mergeDockFromMessage(
  dock: MonitoredDock,
  json: AnyRecord,
  reportTime = Date.now(),
): MonitoredDock {
  const data = record(json.data) ?? {};
  const next: MonitoredDock = { ...dock, lastReport: reportTime };

  const mode = num(data.mode_code);
  if (mode !== undefined) next.mode_code = mode;

  const drcState = num(data.drc_state);
  if (drcState !== undefined) next.drc_state = drcState;

  const cover = num(data.cover_state);
  if (cover !== undefined) next.cover_state = cover;

  const estop = num(data.emergency_stop_state);
  if (estop !== undefined) next.emergency_stop_state = estop;

  const envTemp = validTelemetryNum(data.environment_temperature);
  if (envTemp !== undefined) next.environment_temperature = envTemp;

  const temperature = validTelemetryNum(data.temperature);
  if (temperature !== undefined) next.temperature = temperature;

  const wind = validTelemetryNum(data.wind_speed);
  if (wind !== undefined) next.wind_speed = wind;

  const rain = num(data.rainfall);
  if (rain !== undefined) next.rainfall = rain;

  const inDock = num(data.drone_in_dock);
  if (inDock !== undefined) next.drone_in_dock = inDock;

  const firmware = text(data.firmware_version);
  if (firmware !== undefined) next.firmware_version = firmware;

  const latitude = validTelemetryNum(data.latitude);
  if (latitude !== undefined) next.latitude = latitude;

  const longitude = validTelemetryNum(data.longitude);
  if (longitude !== undefined) next.longitude = longitude;

  const height = validTelemetryNum(data.height);
  if (height !== undefined) next.height = height;

  next.storage = mergeStorage(next.storage, data.storage);

  const posState = record(data.position_state);
  if (posState) {
    next.position_state = {
      is_calibration: num(posState.is_calibration) ?? next.position_state?.is_calibration ?? null,
      is_fixed: num(posState.is_fixed) ?? next.position_state?.is_fixed ?? null,
      quality: num(posState.quality) ?? next.position_state?.quality ?? null,
      gps_number: validTelemetryNum(posState.gps_number) ?? next.position_state?.gps_number ?? null,
      rtk_number: validTelemetryNum(posState.rtk_number) ?? next.position_state?.rtk_number ?? null,
    };
  }

  const subDevice = record(data.sub_device);
  if (subDevice) {
    const sn = text(subDevice.device_sn) ?? next.sub_device?.device_sn;
    if (sn) {
      next.sub_device = {
        device_sn: sn,
        device_model_key:
          text(subDevice.device_model_key) ?? next.sub_device?.device_model_key ?? null,
        device_online_status:
          num(subDevice.device_online_status) ?? next.sub_device?.device_online_status ?? null,
        device_paired: num(subDevice.device_paired) ?? next.sub_device?.device_paired ?? null,
      };
    }
  }

  const putterState = num(data.putter_state);
  if (putterState !== undefined) next.putter_state = putterState;

  const gimbalHolderState = num(data.gimbal_holder_state);
  if (gimbalHolderState !== undefined) next.gimbal_holder_state = gimbalHolderState;

  const batterySwapTimes = validTelemetryNum(data.battery_swap_times);
  if (batterySwapTimes !== undefined) next.battery_swap_times = batterySwapTimes;

  const batterySystem = record(data.battery_system);
  if (batterySystem) {
    next.battery_system = {
      total_slots:
        validTelemetryNum(batterySystem.total_slots) ?? next.battery_system?.total_slots ?? null,
      present_count:
        validTelemetryNum(batterySystem.present_count) ??
        next.battery_system?.present_count ??
        null,
    };
  }

  const deploymentMode = num(data.deployment_mode);
  if (deploymentMode !== undefined) next.deployment_mode = deploymentMode;

  const supplyVoltage = validTelemetryNum(data.electric_supply_voltage);
  if (supplyVoltage !== undefined) next.electric_supply_voltage = supplyVoltage;

  const acdcPower = validTelemetryNum(data.acdc_power_input);
  if (acdcPower !== undefined) next.acdc_power_input = acdcPower;

  const poePower = validTelemetryNum(data.poe_power_output);
  if (poePower !== undefined) next.poe_power_output = poePower;

  const gateway = text(json.gateway);
  if (gateway && gateway !== next.sn) {
    next.gatewaySn = gateway;
  }

  if (!next.generation) {
    const detected = detectDockGeneration({
      sn: next.sn,
      subDeviceModelKey: next.sub_device?.device_model_key,
      gateway: gateway ?? next.gatewaySn,
      data,
    });
    if (detected) {
      next.generation = detected;
      next.model = DOCK_PROFILES[detected].name;
    }
  }

  return next;
}

export function mergeAircraftFromMessage(
  aircraft: MonitoredAircraft,
  json: AnyRecord,
  reportTime = Date.now(),
): MonitoredAircraft {
  const data = record(json.data) ?? {};
  const next: MonitoredAircraft = { ...aircraft, lastReport: reportTime };

  const mode = num(data.mode_code);
  if (mode !== undefined) next.mode_code = mode;

  const reason = num(data.mode_code_reason);
  if (reason !== undefined) next.mode_code_reason = reason;

  const firmware = text(data.firmware_version);
  if (firmware !== undefined) next.firmware_version = firmware;

  const battery = record(data.battery);
  if (battery) {
    next.battery = {
      capacity_percent:
        validTelemetryNum(battery.capacity_percent) ?? next.battery.capacity_percent,
      remain_flight_time:
        validTelemetryNum(battery.remain_flight_time) ?? next.battery.remain_flight_time,
      return_home_power:
        validTelemetryNum(battery.return_home_power) ?? next.battery.return_home_power,
      landing_power: validTelemetryNum(battery.landing_power) ?? next.battery.landing_power,
      batteries:
        battery.batteries !== undefined
          ? mergeBatteryCells(array(battery.batteries))
          : next.battery.batteries,
    };
  }

  const wind = validTelemetryNum(data.wind_speed);
  if (wind !== undefined) next.wind_speed = wind;

  const windDirection = num(data.wind_direction);
  if (windDirection !== undefined) next.wind_direction = windDirection;

  const homeDistance = validTelemetryNum(data.home_distance);
  if (homeDistance !== undefined) next.home_distance = homeDistance;

  const elevation = validTelemetryNum(data.elevation);
  if (elevation !== undefined) next.elevation = elevation;

  const height = validTelemetryNum(data.height);
  if (height !== undefined) next.height = height;

  const latitude = validTelemetryNum(data.latitude);
  if (latitude !== undefined) next.latitude = latitude;

  const longitude = validTelemetryNum(data.longitude);
  if (longitude !== undefined) next.longitude = longitude;

  const horizontalSpeed = validTelemetryNum(data.horizontal_speed);
  if (horizontalSpeed !== undefined) next.horizontal_speed = horizontalSpeed;

  const verticalSpeed = validTelemetryNum(data.vertical_speed);
  if (verticalSpeed !== undefined) next.vertical_speed = verticalSpeed;

  const attitudeHead = validTelemetryNum(data.attitude_head);
  if (attitudeHead !== undefined) next.attitude_head = attitudeHead;

  const attitudePitch = validTelemetryNum(data.attitude_pitch);
  if (attitudePitch !== undefined) next.attitude_pitch = attitudePitch;

  const attitudeRoll = validTelemetryNum(data.attitude_roll);
  if (attitudeRoll !== undefined) next.attitude_roll = attitudeRoll;

  // 提取负载键（如 99-0-0 / 98-0-0 / 80-0-0 / 81-0-0 / 102-0-0）中的云台姿态、变焦与激光测距
  for (const [key, value] of Object.entries(data)) {
    if (!/^\d+-\d+-\d+$/.test(key)) continue;
    const payloadObj = record(value);
    if (!payloadObj) continue;

    const gPitch = validTelemetryNum(payloadObj.gimbal_pitch);
    if (gPitch !== undefined) next.gimbal_pitch = gPitch;

    const gRoll = validTelemetryNum(payloadObj.gimbal_roll);
    if (gRoll !== undefined) next.gimbal_roll = gRoll;

    const gYaw = validTelemetryNum(payloadObj.gimbal_yaw);
    if (gYaw !== undefined) next.gimbal_yaw = gYaw;

    const pZoom = validTelemetryNum(payloadObj.zoom_factor);
    if (pZoom !== undefined && pZoom >= 1) next.zoom_factor = pZoom;

    const measureSource = record(payloadObj.measure_target) ?? payloadObj;
    const mErr = num(measureSource.measure_target_error_state);
    const mLat = validTelemetryNum(measureSource.measure_target_latitude);
    const mLon = validTelemetryNum(measureSource.measure_target_longitude);
    const mAlt = validTelemetryNum(measureSource.measure_target_altitude);
    const mDist = validTelemetryNum(measureSource.measure_target_distance);
    if (mErr !== undefined) {
      next.measure_target_error_state = mErr;
    }

    // DJI 激光测距状态 0=NORMAL，1=TOO_CLOSE / 2=TOO_FAR / 3=NO_SIGNAL 时
    // 设备常将经纬高回落为飞行器自身空中坐标且 distance=0，必须主动清零避免标靶悬空
    const hasInvalidLaserState =
      (mErr !== undefined && mErr !== 0) || (mDist !== undefined && mDist <= 1);
    if (hasInvalidLaserState) {
      next.measure_target_latitude = null;
      next.measure_target_longitude = null;
      next.measure_target_altitude = null;
      next.measure_target_distance = null;
    } else if (
      mLat !== undefined &&
      mLon !== undefined &&
      (Math.abs(mLat) > 0.0001 || Math.abs(mLon) > 0.0001)
    ) {
      next.measure_target_latitude = mLat;
      next.measure_target_longitude = mLon;
      if (mAlt !== undefined) next.measure_target_altitude = mAlt;
      if (mDist !== undefined) next.measure_target_distance = mDist;
    }
  }

  // 提取 cameras[] 中的可见光 / 红外变焦倍率
  for (const rawCam of array(data.cameras)) {
    const cam = record(rawCam);
    if (!cam) continue;
    const cZoom = validTelemetryNum(cam.zoom_factor);
    if (cZoom !== undefined && cZoom >= 1) next.zoom_factor = cZoom;
    const cIrZoom = validTelemetryNum(cam.ir_zoom_factor);
    if (cIrZoom !== undefined && cIrZoom >= 1) next.ir_zoom_factor = cIrZoom;
  }

  next.storage = mergeStorage(next.storage, data.storage);

  const acPosState = record(data.position_state);
  if (acPosState) {
    next.position_state = {
      is_fixed: num(acPosState.is_fixed) ?? next.position_state?.is_fixed ?? null,
      quality: num(acPosState.quality) ?? next.position_state?.quality ?? null,
      gps_number:
        validTelemetryNum(acPosState.gps_number) ?? next.position_state?.gps_number ?? null,
      rtk_number:
        validTelemetryNum(acPosState.rtk_number) ?? next.position_state?.rtk_number ?? null,
    };
  }

  return next;
}

export function mergeAircraftDrcOsdFromMessage(
  aircraft: MonitoredAircraft,
  json: AnyRecord,
  reportTime = Date.now(),
): MonitoredAircraft {
  const data = (record(json.data) ?? {}) as DrcOsdInfo;
  const next: MonitoredAircraft = { ...aircraft, lastReport: reportTime };

  const attitudeHead = validTelemetryNum(data.attitude_head);
  if (attitudeHead !== undefined) next.attitude_head = attitudeHead;

  const latitude = validTelemetryNum(data.latitude);
  if (latitude !== undefined) next.latitude = latitude;

  const longitude = validTelemetryNum(data.longitude);
  if (longitude !== undefined) next.longitude = longitude;

  const height = validTelemetryNum(data.height);
  if (height !== undefined) next.height = height;

  const elevation = validTelemetryNum(data.elevation);
  if (elevation !== undefined) next.elevation = elevation;

  const homeDistance = validTelemetryNum(data.home_distance);
  if (homeDistance !== undefined) next.home_distance = homeDistance;

  const horizontalSpeed = validTelemetryNum(data.horizontal_speed);
  if (horizontalSpeed !== undefined) next.horizontal_speed = horizontalSpeed;

  const verticalSpeed = validTelemetryNum(data.vertical_speed);
  if (verticalSpeed !== undefined) next.vertical_speed = verticalSpeed;

  const speedX = validTelemetryNum(data.speed_x);
  if (speedX !== undefined) next.speed_x = speedX;

  const speedY = validTelemetryNum(data.speed_y);
  if (speedY !== undefined) next.speed_y = speedY;

  const speedZ = validTelemetryNum(data.speed_z);
  if (speedZ !== undefined) next.speed_z = speedZ;

  const ultrasonicHeight = validTelemetryNum(data.ultrasonic_height);
  if (ultrasonicHeight !== undefined) next.ultrasonic_height = ultrasonicHeight;

  const gimbalPitch = validTelemetryNum(data.gimbal_pitch);
  if (gimbalPitch !== undefined) next.gimbal_pitch = gimbalPitch;

  const gimbalRoll = validTelemetryNum(data.gimbal_roll);
  if (gimbalRoll !== undefined) next.gimbal_roll = gimbalRoll;

  const gimbalYaw = validTelemetryNum(data.gimbal_yaw);
  if (gimbalYaw !== undefined) next.gimbal_yaw = gimbalYaw;

  const windDirection = num(data.wind_direction);
  if (windDirection !== undefined) next.wind_direction = windDirection;

  const windSpeed = validTelemetryNum(data.wind_speed);
  if (windSpeed !== undefined) next.wind_speed = windSpeed;

  return next;
}

export function bestLinkGatewayFromMessage(json: AnyRecord): string | null {
  const data = record(json.data) ?? {};
  return text(data.best_link_gateway) ?? null;
}
