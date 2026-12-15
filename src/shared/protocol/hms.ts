import { DJI_HMS_MESSAGES } from "./generated-hms";

export type HmsLevel = 0 | 1 | 2;

export interface HmsRawArgs {
  component_index?: number;
  sensor_index?: number;
  alarmid?: number | string;
}

export interface HmsRawItem {
  code?: unknown;
  level?: unknown;
  module?: unknown;
  in_the_sky?: unknown;
  imminent?: unknown;
  device_type?: unknown;
  args?: HmsRawArgs;
}

export interface HmsAlarmRecord {
  /** 唯一聚合键：deviceSn + code + componentIndex + sensorIndex */
  id: string;
  deviceSn: string;
  gatewaySn: string | null;
  deviceType: string;
  deviceDomainLabel: string;
  code: string;
  level: HmsLevel;
  levelLabel: string;
  module: number;
  moduleLabel: string;
  inTheSky: boolean;
  imminent: boolean;
  componentIndex: number;
  sensorIndex: number;
  message: string;
  firstSeen: number;
  lastSeen: number;
  active: boolean;
}

export interface ParsedHmsEvent {
  deviceSn: string;
  gatewaySn: string | null;
  items: HmsAlarmRecord[];
}

export const HMS_LEVEL_LABELS: Record<HmsLevel, string> = {
  0: "通知",
  1: "提醒",
  2: "警告",
};

export const HMS_MODULE_LABELS: Record<number, string> = {
  0: "飞行任务",
  1: "设备管理",
  2: "媒体",
  3: "HMS 健康",
};

export function describeHmsDeviceType(deviceType: string): string {
  if (!deviceType) return "未知设备";
  const domain = deviceType.split("-")[0];
  switch (domain) {
    case "0":
      return `飞行器 (${deviceType})`;
    case "3":
      return `机场 (${deviceType})`;
    case "6":
      return `中继 (${deviceType})`;
    case "7":
      return `DJI Power (${deviceType})`;
    case "8":
      return `O4 地面站 (${deviceType})`;
    case "9":
      return `机场 4 (${deviceType})`;
    default:
      return deviceType;
  }
}

function normalizeHmsCode(raw: string): string {
  const trimmed = raw.trim();
  if (/^0x[0-9a-f]+$/i.test(trimmed)) {
    return `0x${trimmed.slice(2).toUpperCase()}`;
  }
  if (/^[0-9a-f]{6,10}$/i.test(trimmed)) {
    return `0x${trimmed.toUpperCase()}`;
  }
  return trimmed;
}

function isDockSideDeviceType(deviceType: string): boolean {
  const domain = deviceType.split("-")[0];
  return domain === "3" || domain === "6" || domain === "7" || domain === "8" || domain === "9";
}

function sideIndexLabel(idx: number): string {
  if (idx === 0) return "左";
  if (idx === 1) return "右";
  return `${idx + 1}号`;
}

function chargingRodIndexLabel(idx: number): string {
  switch (idx) {
    case 0:
      return "前";
    case 1:
      return "后";
    case 2:
      return "左";
    case 3:
      return "右";
    default:
      return `${idx + 1}号`;
  }
}

/**
 * 基于官方 `docs/reference/hms.json` 既有码段分布，为新固件中官方字典尚未同步的告警码提供子系统归属提示。
 */
const DOCK_HMS_SUBSYSTEM_PREFIXES: ReadonlyArray<readonly [string, string]> = [
  ["0x120400", "机场 RTK 定位模块"],
  ["0x170000", "机场图传与无线链路"],
  ["0x171100", "机场通信链路"],
  ["0x1910F0", "机场舱外监控摄像头"],
  ["0x191100", "机场舱盖驱动机构"],
  ["0x191104", "机场推杆与归中机构"],
  ["0x191108", "机场备用蓄电池"],
  ["0x19110C", "机场监控摄像头"],
  ["0x191114", "机场配电柜柜门"],
  ["0x191118", "机场急停按钮"],
  ["0x19111D", "舱内飞行器对频检测"],
  ["0x19112C", "机场主控与环境温感"],
  ["0x191130", "机场振动传感器"],
  ["0x191134", "飞行器电池充电接口"],
  ["0x191138", "机场内部供电电源模块"],
  ["0x191139", "机场系统电源模块"],
  ["0x19113C", "机场外设与防雷连接"],
  ["0x19113D", "机场空调与温控系统"],
  ["0x191140", "机场风速传感模块"],
  ["0x191148", "机场气象传感 / 舱盖除冰与外设供电模块"],
  ["0x19114C", "机场浸水检测模块"],
  ["0x191150", "机场系统重启监控"],
  ["0x191160", "机场充电电源模块"],
  ["0x191170", "飞行器充电流程控制"],
  ["0x191172", "飞行器蓝牙与开机链路"],
  ["0x191173", "飞行器关机与图传链路"],
  ["0x191174", "飞行器充电功率模块"],
];

const AIRCRAFT_HMS_SUBSYSTEM_PREFIXES: ReadonlyArray<readonly [string, string]> = [
  ["0x1608", "飞行器动力电调 / 电机"],
  ["0x1609", "飞行器电池与电源"],
  ["0x1610", "飞控与起飞安检"],
  ["0x1643", "智能跟随与目标追踪"],
  ["0x1647", "飞控融合定位模块"],
  ["0x164C", "局部地图与避障建图"],
  ["0x1720", "空吊负载模块"],
  ["0x1900", "飞行器航电系统"],
  ["0x1A01", "视觉传感器链路"],
  ["0x1A42", "视觉障碍物感知系统"],
  ["0x1B09", "视觉目标跟踪"],
  ["0x1C00", "云台相机与负载"],
  ["0x1C10", "相机存储与 EMMC"],
  ["0x1C20", "副相机存储与 EMMC"],
  ["0x2002", "遥控与控制权管理"],
  ["0x2012", "图传与定位链路"],
  ["0x2611", "电池与自检测试"],
];

export function inferHmsSubsystemLabel(code: string, deviceType = ""): string | null {
  const upper = normalizeHmsCode(code);
  if (isDockSideDeviceType(deviceType) || upper.startsWith("0x1911")) {
    for (const [prefix, label] of DOCK_HMS_SUBSYSTEM_PREFIXES) {
      if (upper.startsWith(prefix)) return label;
    }
  }
  for (const [prefix, label] of AIRCRAFT_HMS_SUBSYSTEM_PREFIXES) {
    if (upper.startsWith(prefix)) return label;
  }
  return null;
}

function formatAlarmIdArg(raw: number | string | undefined, fallbackCode: string): string {
  if (typeof raw === "number" && Number.isFinite(raw)) {
    return `0x${Math.trunc(raw).toString(16).toUpperCase()}`;
  }
  if (typeof raw === "string" && raw.trim().length > 0) {
    return normalizeHmsCode(raw);
  }
  return fallbackCode;
}

/**
 * 根据官方 `docs/reference/hms.json` 模板与 `args` 插值翻译单条 HMS 告警为可读中文。
 */
export function translateHmsAlarm(params: {
  code: string;
  deviceType?: string;
  inTheSky?: boolean;
  componentIndex?: number;
  sensorIndex?: number;
  alarmId?: number | string;
}): string {
  const normalizedCode = normalizeHmsCode(params.code);
  const lowerCode = normalizedCode.toLowerCase();
  const deviceType = params.deviceType ?? "";
  const isDockSide = isDockSideDeviceType(deviceType);
  const primary = isDockSide ? "dock_tip_" : "fpv_tip_";
  const fallback = isDockSide ? "fpv_tip_" : "dock_tip_";
  const sensorIdx =
    typeof params.sensorIndex === "number" && Number.isFinite(params.sensorIndex)
      ? params.sensorIndex
      : 0;
  const compIdx =
    typeof params.componentIndex === "number" && Number.isFinite(params.componentIndex)
      ? params.componentIndex
      : 0;

  const candidates: string[] = [];
  const pushForPrefix = (prefix: string) => {
    if (params.inTheSky) {
      candidates.push(`${prefix}${lowerCode}_in_the_sky`);
    }
    if (sensorIdx >= 1) {
      candidates.push(`${prefix}${lowerCode}_index_${sensorIdx}`);
    }
    candidates.push(`${prefix}${lowerCode}`);
    // 兼容官方 hms.json 中仅收录 `_index_1` 后缀而无基础键的 18 条告警
    candidates.push(`${prefix}${lowerCode}_index_1`);
  };

  pushForPrefix(primary);
  pushForPrefix(fallback);

  let template: string | undefined;
  let matchedDockTip = isDockSide;
  for (const key of candidates) {
    const found = DJI_HMS_MESSAGES[key];
    if (found) {
      template = found;
      matchedDockTip = key.startsWith("dock_tip_");
      break;
    }
  }

  if (!template) {
    const subsystem = inferHmsSubsystemLabel(normalizedCode, deviceType);
    if (subsystem) {
      return `${subsystem} · 官方字典暂未收录 (${normalizedCode})`;
    }
    return `官方字典暂未收录的 HMS 告警 (${normalizedCode})`;
  }

  const alarmIdText = formatAlarmIdArg(params.alarmId, normalizedCode);
  const sensorOneBased = String(sensorIdx + 1);
  const compOneBased = String(compIdx + 1);
  const sideLabel = sideIndexLabel(sensorIdx);
  const rodLabel = chargingRodIndexLabel(sensorIdx);

  return template
    .replace(/%alarmid/g, alarmIdText)
    .replace(/%charging_rod_index/g, rodLabel)
    .replace(/%dock_cover_index/g, sideLabel)
    .replace(/%battery_index/g, sideLabel)
    .replace(/%gimbal_index/g, compOneBased)
    .replace(/%lidar_index/g, compOneBased)
    .replace(/%lte_index/g, sensorOneBased)
    .replace(/%component_index/g, compOneBased)
    .replace(/%index/g, sensorOneBased)
    .replace(/%2\$s/g, compOneBased)
    .replace(/%1\$s/g, matchedDockTip ? sideLabel : sensorOneBased)
    .replace(/%1\$d/g, sensorOneBased)
    .replace(/%s/g, matchedDockTip ? sideLabel : sensorOneBased)
    .replace(/%d/g, sensorOneBased)
    .trim();
}

function clampHmsLevel(raw: unknown): HmsLevel {
  if (raw === 0 || raw === 1 || raw === 2) return raw;
  return 1;
}

/**
 * 解析 `thing/product/{device_sn}/events` 的 `method === "hms"` 报文。
 * `list` 为空数组时同样返回合法结果（表示该设备所有活跃告警已消除）。
 */
export function parseHmsEventMessage(
  topicSn: string,
  json: Record<string, unknown>,
  timestamp = Date.now(),
): ParsedHmsEvent | null {
  if (json.method !== "hms") return null;
  const data =
    json.data && typeof json.data === "object" && !Array.isArray(json.data)
      ? (json.data as Record<string, unknown>)
      : null;
  if (!data || !Array.isArray(data.list)) return null;

  const gatewaySn =
    typeof json.gateway === "string" && json.gateway.length > 0 ? json.gateway : null;
  const items: HmsAlarmRecord[] = [];

  for (const rawEntry of data.list) {
    if (!rawEntry || typeof rawEntry !== "object" || Array.isArray(rawEntry)) continue;
    const entry = rawEntry as HmsRawItem;
    if (typeof entry.code !== "string" || entry.code.trim().length === 0) continue;

    const code = normalizeHmsCode(entry.code);
    const level = clampHmsLevel(entry.level);
    const module =
      typeof entry.module === "number" && Number.isFinite(entry.module) ? entry.module : 3;
    const inTheSky = entry.in_the_sky === 1;
    const imminent = entry.imminent === 1;
    const deviceType = typeof entry.device_type === "string" ? entry.device_type : "";
    const args = entry.args && typeof entry.args === "object" ? entry.args : undefined;
    const componentIndex =
      typeof args?.component_index === "number" && Number.isFinite(args.component_index)
        ? args.component_index
        : 0;
    const sensorIndex =
      typeof args?.sensor_index === "number" && Number.isFinite(args.sensor_index)
        ? args.sensor_index
        : 0;

    const message = translateHmsAlarm({
      code,
      deviceType,
      inTheSky,
      componentIndex,
      sensorIndex,
      alarmId: args?.alarmid,
    });

    items.push({
      id: `${topicSn}:${code}:${componentIndex}:${sensorIndex}`,
      deviceSn: topicSn,
      gatewaySn,
      deviceType,
      deviceDomainLabel: describeHmsDeviceType(deviceType),
      code,
      level,
      levelLabel: HMS_LEVEL_LABELS[level],
      module,
      moduleLabel: HMS_MODULE_LABELS[module] ?? `模块 ${module}`,
      inTheSky,
      imminent,
      componentIndex,
      sensorIndex,
      message,
      firstSeen: timestamp,
      lastSeen: timestamp,
      active: true,
    });
  }

  return { deviceSn: topicSn, gatewaySn, items };
}

/** 导出结构化 Markdown HMS 排障报告。 */
export function buildHmsTroubleshootingReport(
  alarms: readonly HmsAlarmRecord[],
  cloudLabel: string,
): string {
  const now = new Date().toISOString();
  const active = alarms.filter((a) => a.active);
  const cleared = alarms.filter((a) => !a.active);
  const criticalCount = active.filter((a) => a.level === 2).length;
  const warnCount = active.filter((a) => a.level === 1).length;
  const infoCount = active.filter((a) => a.level === 0).length;

  const lines: string[] = [
    `# LumiDock HMS 健康告警排障报告`,
    ``,
    `- 生成时间：${now}`,
    `- 目标环境：${cloudLabel}`,
    `- 活跃告警：共 ${active.length} 条（警告 ${criticalCount} / 提醒 ${warnCount} / 通知 ${infoCount}）`,
    `- 已消除历史告警：${cleared.length} 条`,
    ``,
    `## 活跃告警明细`,
    ``,
  ];

  if (active.length === 0) {
    lines.push("当前无活跃 HMS 告警。");
  } else {
    lines.push("| 等级 | 设备 SN | 设备类型 | 告警码 | 模块 | 状态 | 告警描述 | 最近上报 |");
    lines.push("| --- | --- | --- | --- | --- | --- | --- | --- |");
    for (const item of active) {
      const ts = new Date(item.lastSeen).toTimeString().split(" ")[0] ?? "";
      lines.push(
        `| ${item.levelLabel} | \`${item.deviceSn}\` | ${item.deviceDomainLabel} | \`${item.code}\` | ${item.moduleLabel} | ${item.inTheSky ? "飞行中" : "地面"} | ${item.message.replace(/\|/g, "\\|")} | ${ts} |`,
      );
    }
  }

  if (cleared.length > 0) {
    lines.push("", "## 已消除告警记录", "");
    lines.push("| 等级 | 设备 SN | 告警码 | 告警描述 | 最后出现 |");
    lines.push("| --- | --- | --- | --- | --- |");
    for (const item of cleared) {
      const ts = new Date(item.lastSeen).toTimeString().split(" ")[0] ?? "";
      lines.push(
        `| ${item.levelLabel} | \`${item.deviceSn}\` | \`${item.code}\` | ${item.message.replace(/\|/g, "\\|")} | ${ts} |`,
      );
    }
  }

  return `${lines.join("\n")}\n`;
}
