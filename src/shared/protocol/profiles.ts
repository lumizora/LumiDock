/**
 * 大疆机场 2 / 3 / 4 官方 Cloud API 机型 Profile 定义。
 * 严格仅适配 Dock 2 (3-2-0)、Dock 3 (3-3-0)、Dock 4 (9-131-0 + O4 地面站 8-135-0)，不做任何通用兜底。
 */

import { PROTOCOL_CATALOG, type ProtocolMethodEntry } from "./generated-catalog";
import type { CommandDangerLevel, DockGeneration } from "./types";

export type { CommandDangerLevel, DockGeneration };

export type CommandFieldType = "select" | "text" | "number";

export interface CommandFieldDef {
  key: string;
  label: string;
  type: CommandFieldType;
  defaultValue: string | number | boolean;
  placeholder?: string;
  min?: number;
  max?: number;
  options?: Array<{ value: string; label: string }>;
  /** 为 true 时默认自动填入目标机场 SN（Dock 4）或中继 SN。 */
  autoFill?: "dockSn" | "relaySn";
}

export interface DockCommandDef {
  method: string;
  label: string;
  category: string;
  /** 该指令是否需要 data 字段。 */
  fields: CommandFieldDef[];
  /** 可选自定义 data 构造器（如 rtk_calibration 的嵌套数组结构）。 */
  buildData?: (
    values: Record<string, string | number | boolean>,
    ctx: { dockSn: string; gatewaySn: string; relaySn: string | null },
  ) => Record<string, unknown> | null;
}

export interface ParsedFieldRow {
  key: string;
  label: string;
  value: string;
  raw?: string;
}

export interface DockProfile {
  generation: DockGeneration;
  name: string;
  shortName: string;
  modelKey: string;
  gatewayModelKey: string;
  aircraftLabel: string;
  /** Dock 4 为 true：命令发往 O4 地面站 gatewaySn，并在 data 中携带 device_sn。 */
  usesExternalGateway: boolean;
  modeMap: Record<
    number,
    {
      text: string;
      detail: string;
      variant: "success" | "warning" | "error" | "info" | "neutral" | "purple";
      dotVariant: "success" | "warning" | "error" | "accent" | "neutral";
    }
  >;
  commands: DockCommandDef[];
  fieldLabels: Record<string, string>;
  enumFormatters: Record<string, Record<number | string, string>>;
}

const COMMON_MODE_MAP: DockProfile["modeMap"] = {
  0: { text: "IDLE / 待命", detail: "0 (空闲中)", variant: "success", dotVariant: "success" },
  1: {
    text: "DEBUG / 现场调试",
    detail: "1 (现场调试)",
    variant: "warning",
    dotVariant: "warning",
  },
  2: {
    text: "REMOTE / 远程调试",
    detail: "2 (远程调试)",
    variant: "warning",
    dotVariant: "warning",
  },
  3: {
    text: "UPGRADE / 固件升级",
    detail: "3 (固件升级中)",
    variant: "purple",
    dotVariant: "accent",
  },
  4: { text: "WORKING / 作业中", detail: "4 (作业中)", variant: "info", dotVariant: "accent" },
  5: { text: "CALIBRATE / 待标定", detail: "5 (待标定)", variant: "error", dotVariant: "error" },
};

const DOCK4_MODE_MAP: DockProfile["modeMap"] = {
  ...COMMON_MODE_MAP,
  6: {
    text: "LOW_POWER / 低功耗",
    detail: "6 (低功耗)",
    variant: "neutral",
    dotVariant: "neutral",
  },
  8: { text: "SWAPPING / 换电中", detail: "8 (换电中)", variant: "info", dotVariant: "accent" },
  9: {
    text: "LOG / 日志上报中",
    detail: "9 (日志上报中)",
    variant: "neutral",
    dotVariant: "accent",
  },
};

const AIR_CONDITIONER_ACTIONS = [
  { value: "0", label: "0 — 空闲模式（关闭制冷/制热/除湿）" },
  { value: "1", label: "1 — 制冷模式" },
  { value: "2", label: "2 — 制热模式" },
  { value: "3", label: "3 — 除湿模式" },
];

const SWITCH_ACTIONS = [
  { value: "0", label: "0 — 关闭" },
  { value: "1", label: "1 — 开启" },
];

const DONGLE_DEVICE_TYPES = [
  { value: "dock", label: "dock — 机场 Dongle" },
  { value: "drone", label: "drone — 飞行器 Dongle" },
];

const COMMON_ENUMS: Record<string, Record<number | string, string>> = {
  cover_state: { 0: "关闭", 1: "打开", 2: "半开", 3: "舱盖异常" },
  drone_in_dock: { 0: "舱外", 1: "舱内" },
  emergency_stop_state: { 0: "未急停", 1: "已急停" },
  supplement_light_state: { 0: "关闭", 1: "打开" },
  alarm_state: { 0: "关闭", 1: "开启" },
  rainfall: { 0: "无雨", 1: "小雨", 2: "中雨", 3: "大雨" },
  battery_store_mode: { 0: "空闲", 1: "计划模式", 2: "待命/应急模式" },
  air_conditioner_state: {
    0: "空闲模式",
    1: "制冷模式",
    2: "制热模式",
    3: "除湿模式",
    4: "制冷退出中",
    5: "制热退出中",
    6: "除湿退出中",
    7: "制冷准备中",
    8: "制热准备中",
    9: "除湿准备中",
    10: "风冷准备中",
    11: "风冷中",
    12: "风冷退出中",
    13: "除雾准备中",
    14: "除雾中",
    15: "除雾退出中",
  },
  link_workmode: { 0: "仅 SDR", 1: "4G 增强模式" },
};

const DOCK4_ENUMS: Record<string, Record<number | string, string>> = {
  ...COMMON_ENUMS,
  putter_state: { 0: "全关", 1: "全开", 2: "半开（区间位置）" },
  gimbal_holder_state: { 0: "未锁定或离线", 1: "已锁定", 2: "其它状态" },
  deployment_mode: { 0: "未部署", 1: "固定部署", 2: "移动部署" },
  basestation_work_mode: { 0: "漫游基站", 1: "外接机场", 2: "简易机场" },
  low_power_switch_state: { 0: "关闭", 1: "开启" },
  power_mode: { 0: "电池供电", 1: "PD 供电", 2: "POE 供电" },
  poe_status: { 0: "无 POE", 1: "功率过低", 2: "25.5W", 3: "51W", 4: "71W" },
  lan_status: { 0: "未连接", 1: "速率过低", 2: "100Mbps", 3: "1000Mbps", 4: "不支持速率" },
  pack_presence: {
    0: "无电池",
    1: "可用",
    2: "充电中",
    3: "快充中",
    4: "已充满",
    5: "通信异常",
    6: "可恢复异常",
    7: "不可恢复异常",
    8: "已关闭",
    9: "存储模式",
    10: "备电中",
    11: "未就绪",
    12: "电量过低待充电",
    13: "通信等待中",
    14: "唤醒等待中",
    15: "智能充电中",
    16: "自加热中",
  },
};

const COMMON_FIELD_LABELS: Record<string, string> = {
  mode_code: "机场状态",
  cover_state: "舱盖状态",
  drone_in_dock: "飞行器在舱",
  emergency_stop_state: "急停按钮",
  supplement_light_state: "补光灯",
  alarm_state: "声光报警",
  temperature: "舱内温度 (°C)",
  environment_temperature: "环境温度 (°C)",
  humidity: "舱内湿度 (%RH)",
  wind_speed: "现场风速 (m/s)",
  rainfall: "降雨状态",
  working_voltage: "工作电压 (mV)",
  working_current: "工作电流 (mA)",
  firmware_version: "固件版本",
  job_number: "累计作业次数",
  acc_time: "累计运行时长 (s)",
  latitude: "纬度",
  longitude: "经度",
  height: "椭球高度 (m)",
  flighttask_step_code: "任务步骤码",
  battery_store_mode: "电池运行模式",
  air_conditioner: "空调状态",
  drone_charge_state: "飞行器充电状态",
  network_state: "网络状态",
  sub_device: "子设备状态",
  storage: "存储容量",
  backup_battery: "备用电池",
  wireless_link: "图传链路",
  drc_state: "DRC 链路状态",
};

const DOCK2_COMMANDS: DockCommandDef[] = [
  { method: "debug_mode_open", label: "调试模式开启", category: "调试与电源", fields: [] },
  { method: "debug_mode_close", label: "调试模式关闭", category: "调试与电源", fields: [] },
  { method: "device_reboot", label: "机场重启", category: "调试与电源", fields: [] },
  { method: "cover_open", label: "打开舱盖", category: "舱盖与飞行器", fields: [] },
  { method: "cover_close", label: "关闭舱盖", category: "舱盖与飞行器", fields: [] },
  { method: "cover_force_close", label: "强制关舱盖", category: "舱盖与飞行器", fields: [] },
  { method: "drone_open", label: "飞行器开机", category: "舱盖与飞行器", fields: [] },
  { method: "drone_close", label: "飞行器关机", category: "舱盖与飞行器", fields: [] },
  { method: "charge_open", label: "打开充电", category: "舱盖与飞行器", fields: [] },
  { method: "charge_close", label: "关闭充电", category: "舱盖与飞行器", fields: [] },
  { method: "device_format", label: "机场数据格式化", category: "调试与电源", fields: [] },
  { method: "drone_format", label: "飞行器数据格式化", category: "调试与电源", fields: [] },
  { method: "supplement_light_open", label: "打开补光灯", category: "环境与告警", fields: [] },
  { method: "supplement_light_close", label: "关闭补光灯", category: "环境与告警", fields: [] },
  {
    method: "air_conditioner_mode_switch",
    label: "空调工作模式切换",
    category: "环境与告警",
    fields: [
      {
        key: "action",
        label: "目标模式 (action)",
        type: "select",
        defaultValue: 0,
        options: AIR_CONDITIONER_ACTIONS,
      },
    ],
  },
  {
    method: "alarm_state_switch",
    label: "声光报警开关",
    category: "环境与告警",
    fields: [
      {
        key: "action",
        label: "开关 (action)",
        type: "select",
        defaultValue: 0,
        options: SWITCH_ACTIONS,
      },
    ],
  },
  {
    method: "battery_store_mode_switch",
    label: "电池运行模式切换",
    category: "调试与电源",
    fields: [
      {
        key: "action",
        label: "运行模式 (action)",
        type: "select",
        defaultValue: 1,
        options: [
          { value: "1", label: "1 — 计划模式" },
          { value: "2", label: "2 — 待命模式" },
        ],
      },
    ],
  },
  {
    method: "battery_maintenance_switch",
    label: "电池保养状态切换",
    category: "调试与电源",
    fields: [
      {
        key: "action",
        label: "保养开关 (action)",
        type: "select",
        defaultValue: 0,
        options: SWITCH_ACTIONS,
      },
    ],
  },
  {
    method: "sdr_workmode_switch",
    label: "增强图传开关",
    category: "链路与 eSIM",
    fields: [
      {
        key: "link_workmode",
        label: "图传模式 (link_workmode)",
        type: "select",
        defaultValue: 1,
        options: [
          { value: "0", label: "0 — 仅使用 SDR" },
          { value: "1", label: "1 — 4G 增强模式" },
        ],
      },
    ],
  },
  {
    method: "esim_activate",
    label: "eSIM 激活",
    category: "链路与 eSIM",
    fields: [
      {
        key: "imei",
        label: "Dongle IMEI",
        type: "text",
        defaultValue: "",
        placeholder: "输入 IMEI",
      },
      {
        key: "device_type",
        label: "设备类型",
        type: "select",
        defaultValue: "dock",
        options: DONGLE_DEVICE_TYPES,
      },
    ],
  },
  {
    method: "sim_slot_switch",
    label: "eSIM / SIM 卡槽切换",
    category: "链路与 eSIM",
    fields: [
      {
        key: "imei",
        label: "Dongle IMEI",
        type: "text",
        defaultValue: "",
        placeholder: "输入 IMEI",
      },
      {
        key: "device_type",
        label: "设备类型",
        type: "select",
        defaultValue: "dock",
        options: DONGLE_DEVICE_TYPES,
      },
      {
        key: "sim_slot",
        label: "目标卡槽",
        type: "select",
        defaultValue: 1,
        options: [
          { value: "1", label: "1 — 实体 SIM 卡" },
          { value: "2", label: "2 — eSIM" },
        ],
      },
    ],
  },
  {
    method: "esim_operator_switch",
    label: "eSIM 运营商切换",
    category: "链路与 eSIM",
    fields: [
      {
        key: "imei",
        label: "Dongle IMEI",
        type: "text",
        defaultValue: "",
        placeholder: "输入 IMEI",
      },
      {
        key: "device_type",
        label: "设备类型",
        type: "select",
        defaultValue: "dock",
        options: DONGLE_DEVICE_TYPES,
      },
      {
        key: "esim_operator",
        label: "运营商",
        type: "select",
        defaultValue: 1,
        options: [
          { value: "1", label: "1 — 中国移动" },
          { value: "2", label: "2 — 中国联通" },
          { value: "3", label: "3 — 中国电信" },
        ],
      },
    ],
  },
];

const DOCK3_COMMANDS: DockCommandDef[] = [
  ...DOCK2_COMMANDS,
  {
    method: "rtk_calibration",
    label: "一键标定 (RTK)",
    category: "换电与标定",
    fields: [
      {
        key: "module",
        label: "标定模块",
        type: "select",
        defaultValue: "3",
        options: [
          { value: "3", label: "3 — 机场" },
          { value: "6", label: "6 — 中继" },
        ],
      },
      { key: "longitude", label: "经度", type: "number", defaultValue: 0 },
      { key: "latitude", label: "纬度", type: "number", defaultValue: 0 },
      { key: "height", label: "椭球高度 (m)", type: "number", defaultValue: 0 },
    ],
    buildData: (values, ctx) => ({
      devices: [
        {
          sn: ctx.dockSn,
          type: 1,
          module: String(values.module ?? "3"),
          data: {
            longitude: Number(values.longitude ?? 0),
            latitude: Number(values.latitude ?? 0),
            height: Number(values.height ?? 0),
          },
        },
      ],
    }),
  },
];

const DOCK4_DEVICE_SN_FIELD: CommandFieldDef = {
  key: "device_sn",
  label: "目标机场 SN (device_sn)",
  type: "text",
  defaultValue: "",
  autoFill: "dockSn",
};

const DOCK4_COMMANDS: DockCommandDef[] = [
  { method: "debug_mode_open", label: "调试模式开启", category: "调试与电源", fields: [] },
  { method: "debug_mode_close", label: "调试模式关闭", category: "调试与电源", fields: [] },
  {
    method: "low_power_switch",
    label: "低功耗模式开关",
    category: "调试与电源",
    fields: [
      {
        key: "action",
        label: "低功耗动作 (action)",
        type: "select",
        defaultValue: 0,
        options: [
          { value: "0", label: "0 — 退出低功耗" },
          { value: "1", label: "1 — 进入低功耗" },
        ],
      },
    ],
  },
  {
    method: "device_reboot",
    label: "机场重启",
    category: "调试与电源",
    fields: [DOCK4_DEVICE_SN_FIELD],
  },
  {
    method: "relay_reboot",
    label: "中继远程重启",
    category: "调试与电源",
    fields: [
      {
        key: "device_sn",
        label: "目标中继 SN (device_sn)",
        type: "text",
        defaultValue: "",
        placeholder: "输入中继 SN",
        autoFill: "relaySn",
      },
    ],
  },
  {
    method: "cover_open",
    label: "打开舱盖",
    category: "舱盖与飞行器",
    fields: [DOCK4_DEVICE_SN_FIELD],
  },
  {
    method: "cover_close",
    label: "关闭舱盖",
    category: "舱盖与飞行器",
    fields: [DOCK4_DEVICE_SN_FIELD],
  },
  {
    method: "cover_force_close",
    label: "强制关舱盖",
    category: "舱盖与飞行器",
    fields: [DOCK4_DEVICE_SN_FIELD],
  },
  {
    method: "drone_open",
    label: "飞行器开机",
    category: "舱盖与飞行器",
    fields: [DOCK4_DEVICE_SN_FIELD],
  },
  {
    method: "drone_close",
    label: "飞行器关机",
    category: "舱盖与飞行器",
    fields: [DOCK4_DEVICE_SN_FIELD],
  },
  {
    method: "charge_open",
    label: "打开充电",
    category: "舱盖与飞行器",
    fields: [DOCK4_DEVICE_SN_FIELD],
  },
  {
    method: "charge_close",
    label: "关闭充电",
    category: "舱盖与飞行器",
    fields: [DOCK4_DEVICE_SN_FIELD],
  },
  {
    method: "manual_battery_swap",
    label: "手动换电",
    category: "换电与标定",
    fields: [
      DOCK4_DEVICE_SN_FIELD,
      {
        key: "slot_id",
        label: "目标电池仓位号 (slot_id)",
        type: "number",
        defaultValue: 1,
        min: 1,
      },
    ],
  },
  { method: "device_format", label: "机场数据格式化", category: "调试与电源", fields: [] },
  { method: "drone_format", label: "飞行器数据格式化", category: "调试与电源", fields: [] },
  {
    method: "supplement_light_open",
    label: "打开补光灯",
    category: "环境与告警",
    fields: [DOCK4_DEVICE_SN_FIELD],
  },
  {
    method: "supplement_light_close",
    label: "关闭补光灯",
    category: "环境与告警",
    fields: [DOCK4_DEVICE_SN_FIELD],
  },
  {
    method: "air_conditioner_mode_switch",
    label: "空调工作模式切换",
    category: "环境与告警",
    fields: [
      {
        key: "action",
        label: "目标模式 (action)",
        type: "select",
        defaultValue: 0,
        options: AIR_CONDITIONER_ACTIONS,
      },
    ],
  },
  {
    method: "alarm_state_switch",
    label: "声光报警开关",
    category: "环境与告警",
    fields: [
      {
        key: "action",
        label: "开关 (action)",
        type: "select",
        defaultValue: 0,
        options: SWITCH_ACTIONS,
      },
    ],
  },
  {
    method: "sdr_workmode_switch",
    label: "增强图传开关",
    category: "链路与 eSIM",
    fields: [
      {
        key: "link_workmode",
        label: "图传模式 (link_workmode)",
        type: "select",
        defaultValue: 1,
        options: [
          { value: "0", label: "0 — 仅使用 SDR" },
          { value: "1", label: "1 — 4G 增强模式" },
        ],
      },
    ],
  },
  {
    method: "esim_activate",
    label: "eSIM 激活",
    category: "链路与 eSIM",
    fields: [
      {
        key: "imei",
        label: "Dongle IMEI",
        type: "text",
        defaultValue: "",
        placeholder: "输入 IMEI",
      },
      {
        key: "device_type",
        label: "设备类型",
        type: "select",
        defaultValue: "dock",
        options: DONGLE_DEVICE_TYPES,
      },
    ],
  },
  {
    method: "sim_slot_switch",
    label: "eSIM / SIM 卡槽切换",
    category: "链路与 eSIM",
    fields: [
      {
        key: "imei",
        label: "Dongle IMEI",
        type: "text",
        defaultValue: "",
        placeholder: "输入 IMEI",
      },
      {
        key: "device_type",
        label: "设备类型",
        type: "select",
        defaultValue: "dock",
        options: DONGLE_DEVICE_TYPES,
      },
      {
        key: "sim_slot",
        label: "目标卡槽",
        type: "select",
        defaultValue: 1,
        options: [
          { value: "1", label: "1 — 实体 SIM 卡" },
          { value: "2", label: "2 — eSIM" },
        ],
      },
    ],
  },
  {
    method: "esim_operator_switch",
    label: "eSIM 运营商切换",
    category: "链路与 eSIM",
    fields: [
      {
        key: "imei",
        label: "Dongle IMEI",
        type: "text",
        defaultValue: "",
        placeholder: "输入 IMEI",
      },
      {
        key: "device_type",
        label: "设备类型",
        type: "select",
        defaultValue: "dock",
        options: DONGLE_DEVICE_TYPES,
      },
      {
        key: "esim_operator",
        label: "运营商",
        type: "select",
        defaultValue: 1,
        options: [
          { value: "1", label: "1 — 中国移动" },
          { value: "2", label: "2 — 中国联通" },
          { value: "3", label: "3 — 中国电信" },
        ],
      },
    ],
  },
];

export const DOCK_PROFILES: Record<DockGeneration, DockProfile> = {
  dock2: {
    generation: "dock2",
    name: "DJI Dock 2",
    shortName: "机场 2",
    modelKey: "3-2-0",
    gatewayModelKey: "3-2-0",
    aircraftLabel: "M3D / M3TD",
    usesExternalGateway: false,
    modeMap: COMMON_MODE_MAP,
    commands: DOCK2_COMMANDS,
    fieldLabels: COMMON_FIELD_LABELS,
    enumFormatters: COMMON_ENUMS,
  },
  dock3: {
    generation: "dock3",
    name: "DJI Dock 3",
    shortName: "机场 3",
    modelKey: "3-3-0",
    gatewayModelKey: "3-3-0",
    aircraftLabel: "M4D / M4TD",
    usesExternalGateway: false,
    modeMap: COMMON_MODE_MAP,
    commands: DOCK3_COMMANDS,
    fieldLabels: {
      ...COMMON_FIELD_LABELS,
      self_converge_coordinate: "自收敛坐标",
    },
    enumFormatters: COMMON_ENUMS,
  },
  dock4: {
    generation: "dock4",
    name: "DJI Dock 4",
    shortName: "机场 4",
    modelKey: "9-131-0",
    gatewayModelKey: "8-135-0 (O4 地面站)",
    aircraftLabel: "M5TD",
    usesExternalGateway: true,
    modeMap: DOCK4_MODE_MAP,
    commands: DOCK4_COMMANDS,
    fieldLabels: {
      ...COMMON_FIELD_LABELS,
      self_converge_coordinate: "自收敛坐标",
      basestation_work_mode: "地面站工作子模式",
      deployment_mode: "部署模式",
      low_power_switch_state: "低功耗开关",
      temp_mode_state: "临时模式",
      putter_state: "推杆状态",
      gimbal_holder_state: "云台夹持器",
      electric_supply_voltage: "市电输入电压 (V)",
      acdc_power_input: "ACDC 输入功率 (W)",
      poe_link_status: "POE 链路状态",
      poe_power_output: "POE 输出功率 (W)",
      poe_status: "POE 供电档位",
      power_mode: "地面站供电模式",
      lan_status: "LAN 口速率",
      battery_swap_times: "累计换电次数",
      battery_system: "仓内换电电池系统",
    },
    enumFormatters: DOCK4_ENUMS,
  },
};

const DANGER_METHODS = new Set([
  "cover_force_close",
  "device_reboot",
  "relay_reboot",
  "drone_close",
  "fts_trigger",
  "flight_terminate",
  "device_format",
  "drone_format",
]);

const CAUTION_METHODS = new Set([
  "debug_mode_open",
  "debug_mode_close",
  "cover_open",
  "cover_close",
  "drone_open",
  "manual_battery_swap",
  "low_power_switch",
  "rtk_calibration",
  "battery_maintenance_switch",
]);

/** 各远程调试指令的官方简要说明与前置提示（用于无参/有参指令操作态引导）。 */
export const COMMAND_DESCRIPTIONS: Record<string, string> = {
  debug_mode_open:
    "开启机场远程调试模式（需机场处于空闲状态），进入后方可执行舱盖、开关机等底层维护指令。",
  debug_mode_close: "退出远程调试模式，恢复机场正常作业待命状态。",
  cover_open: "打开机场舱盖（需先进入远程调试模式，注意确认周围无障碍物）。",
  cover_close: "正常关闭机场舱盖（需确认飞行器已归位或安全离舱）。",
  cover_force_close: "高危操作：忽略部分传感器保护强制关闭舱盖，仅在异常应急排查时使用。",
  drone_open: "远程开启舱内飞行器电源，用于联调自检、固件升级或拉取飞行器日志。",
  drone_close: "高危操作：远程关闭飞行器电源，请确保飞行器处于舱内待机状态。",
  charge_open: "开启飞行器充电输出。",
  charge_close: "停止飞行器充电输出。",
  supplement_light_open: "打开机场补光灯，便于夜间查看舱内与起降台画面。",
  supplement_light_close: "关闭机场补光灯。",
  device_reboot: "高危操作：重启机场设备（Dock 4 会按 device_sn 重启指定机场），期间会短暂断链。",
  relay_reboot: "高危操作：重启 O4 地面站关联的中继模块，期间图传链路会短暂中断。",
  manual_battery_swap: "触发 Dock 4 自动换电流程，将飞行器当前电池与仓内满电电池互换。",
  low_power_switch: "切换 Dock 4 低功耗待机模式，降低市电/移动电源功耗。",
  air_conditioner_mode_switch: "手动切换机场空调工作模式（空闲 / 制冷 / 制热 / 除湿）。",
  alarm_state_switch: "控制机场声光告警器开关。",
  battery_store_mode_switch:
    "切换电池存储模式（计划模式 / 应急满电模式，仅 Dock 2 / Dock 3 支持）。",
  battery_maintenance_switch: "开启或关闭电池保养流程（仅 Dock 2 / Dock 3 支持）。",
  sdr_workmode_switch: "切换图传增强模式（纯图传 / 4G 融合增强）。",
  esim_activate: "激活机场或飞行器内置 eSIM 卡。",
  sim_slot_switch: "在物理 SIM 卡槽与内置 eSIM 之间切换移动网络通道。",
  esim_operator_switch: "切换 eSIM 运营商配置（电信 / 移动 / 联通）。",
  device_format: "高危操作：格式化机场本地存储介质，数据将不可恢复。",
  drone_format: "高危操作：格式化飞行器机载存储，媒体文件将全部清空。",
  rtk_calibration: "触发 Dock 3 机场 RTK 标定流程，按预设坐标更新基准站位置。",
};

const ASYNC_METHODS = new Set([
  "drone_open",
  "drone_close",
  "cover_open",
  "cover_close",
  "cover_force_close",
  "charge_open",
  "charge_close",
  "device_reboot",
  "relay_reboot",
  "device_format",
  "drone_format",
  "esim_activate",
  "esim_operator_switch",
  "rtk_calibration",
  "manual_battery_swap",
  "flighttask_prepare",
  "flighttask_execute",
  "takeoff_to_point",
  "ota_create",
  "fileupload_start",
]);

/** 判断是否为过程性异步指令（会通过 events 持续上报多阶段进度直至终态）。 */
export function isAsyncCommand(method: string): boolean {
  return ASYNC_METHODS.has(method);
}

const EXTRA_DANGER_METHODS = new Set([
  "flighttask_execute",
  "takeoff_to_point",
  "ota_create",
  "emergency_stop",
  "drone_emergency_stop",
  "drc_force_landing",
  "drc_emergency_landing",
]);

/** 根据方法名返回指令危险等级，用于真机安全护栏分级确认。 */
export function getCommandDangerLevel(method: string): CommandDangerLevel {
  if (DANGER_METHODS.has(method) || EXTRA_DANGER_METHODS.has(method) || method.startsWith("fts_")) {
    return "danger";
  }
  if (CAUTION_METHODS.has(method)) return "caution";
  return "safe";
}

export const PROTOCOL_MODULE_LABELS: Record<string, string> = {
  cmd: "远程调试",
  wayline: "航线任务",
  live: "直播推流",
  media: "媒体管理",
  firmware: "固件升级",
  log: "远程日志",
  config: "配置更新",
  drc: "指令飞行",
  flysafe: "远程解禁",
  "custom-fly-region": "自定义飞行区",
  fts: "飞行终止 (FTS)",
  "payload-control": "负载控制",
  "remote-control": "远程控制",
  device: "设备管理",
  organization: "组织管理",
  airsense: "AirSense",
};

export interface ModuleCommandGroup {
  id: string;
  label: string;
  commands: DockCommandDef[];
}

function catalogEntryToCommandDef(
  entry: ProtocolMethodEntry,
  generation: DockGeneration,
): DockCommandDef {
  const category = PROTOCOL_MODULE_LABELS[entry.module] ?? entry.module;
  const fields: CommandFieldDef[] = entry.fields.map((f) => {
    const lowerType = f.type.toLowerCase();
    const label = f.name && f.name !== f.key ? `${f.name} (${f.key})` : f.key;

    if (f.enumOptions && f.enumOptions.length > 0) {
      const options = f.enumOptions.map((o) => ({ value: o.value, label: o.label }));
      const firstVal = options[0]!.value;
      let defaultValue: string | number | boolean = firstVal;
      if (lowerType === "bool" && (firstVal === "true" || firstVal === "false")) {
        defaultValue = firstVal === "true";
      } else if (
        (lowerType.includes("int") || lowerType === "bool") &&
        firstVal.trim().length > 0 &&
        Number.isFinite(Number(firstVal))
      ) {
        defaultValue = Number(firstVal);
      }
      return {
        key: f.key,
        label,
        type: "select",
        defaultValue,
        options,
      };
    }

    const isNum =
      lowerType.includes("int") || lowerType.includes("float") || lowerType.includes("double");
    const autoFill: CommandFieldDef["autoFill"] =
      generation === "dock4" && f.key === "device_sn" ? "dockSn" : undefined;
    return {
      key: f.key,
      label,
      type: isNum ? "number" : "text",
      defaultValue: isNum ? (f.min != null && f.min > 0 ? f.min : 0) : "",
      min: f.min,
      max: f.max,
      placeholder: f.type,
      autoFill,
    };
  });
  return {
    method: entry.method,
    label: entry.title || entry.method,
    category,
    fields,
  };
}

const moduleCatalogCache = new Map<DockGeneration, ModuleCommandGroup[]>();

/**
 * 合并手工精调的远程调试命令与 Codegen 生成的全模块下行 services 指令，按模块分组返回。
 */
export function getModuleCommandsForGeneration(generation: DockGeneration): ModuleCommandGroup[] {
  const cached = moduleCatalogCache.get(generation);
  if (cached) return cached;

  const profile = DOCK_PROFILES[generation];
  const groupsMap = new Map<string, DockCommandDef[]>();
  const seenMethods = new Set<string>();

  // 1. 远程调试模块优先保留手工精调的表单与枚举
  groupsMap.set("cmd", [...profile.commands]);
  for (const cmd of profile.commands) {
    seenMethods.add(cmd.method);
  }

  // 2. 补充 Codegen 从官方文档抽取的全模块下行 services 指令
  const catalogEntries = PROTOCOL_CATALOG[generation];
  for (const entry of catalogEntries) {
    if (entry.direction !== "down") continue;
    if (!entry.topic.includes("/services") || entry.topic.includes("_reply")) continue;
    if (seenMethods.has(entry.method)) continue;
    seenMethods.add(entry.method);

    const def = catalogEntryToCommandDef(entry, generation);
    const list = groupsMap.get(entry.module);
    if (list) list.push(def);
    else groupsMap.set(entry.module, [def]);
  }

  const orderedModuleIds = [
    "cmd",
    "wayline",
    "live",
    "media",
    "firmware",
    "log",
    "config",
    "drc",
    "payload-control",
    "flysafe",
    "custom-fly-region",
    "fts",
    "remote-control",
    "device",
    "organization",
    "airsense",
  ];

  const result: ModuleCommandGroup[] = [];
  for (const id of orderedModuleIds) {
    const cmds = groupsMap.get(id);
    if (cmds && cmds.length > 0) {
      result.push({
        id,
        label: PROTOCOL_MODULE_LABELS[id] ?? id,
        commands: cmds,
      });
      groupsMap.delete(id);
    }
  }
  for (const [id, cmds] of groupsMap.entries()) {
    if (cmds.length > 0) {
      result.push({
        id,
        label: PROTOCOL_MODULE_LABELS[id] ?? id,
        commands: cmds,
      });
    }
  }

  moduleCatalogCache.set(generation, result);
  return result;
}

export const DOCK_GENERATION_OPTIONS: Array<{ value: DockGeneration; label: string }> = [
  { value: "dock2", label: "DJI Dock 2 (3-2-0)" },
  { value: "dock3", label: "DJI Dock 3 (3-3-0)" },
  { value: "dock4", label: "DJI Dock 4 (9-131-0)" },
];

/**
 * 仅物理换电机构（DJI Dock 4 独有硬件能力）才会上报的排他性字段。
 * 其余电源/温控/基站等通用遥测字段可能随 Dock 3 固件升级下放，绝不用于机型推断。
 */
const DOCK4_EXCLUSIVE_SWAP_FIELDS = ["battery_system", "battery_swap_times"] as const;

/**
 * 严格根据官方确定性特征识别机场型号（仅返回 dock2 / dock3 / dock4，无法识别返回 null）。
 *
 * 优先级（从高到低，均为互斥确定性依据，避免 osd / state 交替导致机型抖动）：
 * 1. 官方拓扑 modelKey (3-2-0 / 3-3-0 / 9-131-0)
 * 2. 配对飞行器型号 (0-91-* -> Dock 2, 0-100-* -> Dock 3, 0-130-* -> Dock 4)
 * 3. 外置 O4 地面站代理上云架构 (gateway !== sn -> Dock 4)
 * 4. 工厂硬件 SN 前缀 (7CT -> Dock 2, 8UUX -> Dock 3)
 * 5. Dock 4 独有物理换电仓字段 (battery_system / battery_swap_times)
 */
export function detectDockGeneration(params: {
  sn: string;
  modelKey?: string | null;
  subDeviceModelKey?: string | null;
  gateway?: string | null;
  data?: Record<string, unknown>;
}): DockGeneration | null {
  const { sn, modelKey, subDeviceModelKey, gateway, data } = params;

  // 1. 最权威：拓扑上报官方 modelKey (domain-type-sub_type)
  if (modelKey === "3-2-0") return "dock2";
  if (modelKey === "3-3-0") return "dock3";
  if (modelKey === "9-131-0") return "dock4";

  // 2. 配对飞行器型号（各代机场与飞行器硬件一一绑定）
  if (subDeviceModelKey) {
    if (subDeviceModelKey.startsWith("0-91-")) return "dock2";
    if (subDeviceModelKey.startsWith("0-100-")) return "dock3";
    if (subDeviceModelKey.startsWith("0-130-")) return "dock4";
  }

  // 3. Dock 4 独有外置 O4 地面站代理上云架构（gateway != 机场自身 sn）
  if (gateway && gateway !== sn) {
    return "dock4";
  }

  // 4. 工厂硬件 SN 前缀（中途接入错过 update_topo 且未绑机时稳定识别）
  const upperSn = sn.toUpperCase();
  if (upperSn.startsWith("7CT")) return "dock2";
  if (upperSn.startsWith("8UUX")) return "dock3";

  // 5. Dock 4 独有物理换电仓位硬件字段
  if (data && DOCK4_EXCLUSIVE_SWAP_FIELDS.some((k) => data[k] !== undefined)) {
    return "dock4";
  }

  return null;
}

export function buildCommandPayload(
  cmd: DockCommandDef,
  values: Record<string, string | number | boolean>,
  ctx: { dockSn: string; gatewaySn: string; relaySn: string | null },
  tid?: string,
  bid?: string,
): string {
  const rand = () => Math.random().toString(36).slice(2, 8);
  const body: Record<string, unknown> = {
    tid: tid ?? `tid_${rand()}`,
    bid: bid ?? `bid_${rand()}`,
    timestamp: Date.now(),
    method: cmd.method,
  };

  if (cmd.buildData) {
    body.data = cmd.buildData(values, ctx) ?? {};
  } else if (cmd.fields.length > 0) {
    const dataObj: Record<string, unknown> = {};
    for (const field of cmd.fields) {
      const raw = values[field.key];
      if (field.type === "number") {
        dataObj[field.key] = Number(raw ?? field.defaultValue);
      } else if (field.type === "select" && typeof field.defaultValue === "boolean") {
        const effective = raw ?? field.defaultValue;
        dataObj[field.key] = effective === true || effective === "true";
      } else if (field.type === "select" && typeof field.defaultValue === "number") {
        dataObj[field.key] = Number(raw ?? field.defaultValue);
      } else {
        dataObj[field.key] = String(raw ?? field.defaultValue ?? "");
      }
    }
    body.data = dataObj;
  } else {
    // DJI Cloud API 规范要求所有 services 下行指令始终携带 data 对象（无参时为 {}），
    // 省略 data 字段会导致 Dock 3 等真机固件在回传 events / services_reply 时丢失 data 与进度字段。
    body.data = {};
  }

  return JSON.stringify(body, null, 2);
}

/** 按指定机型 Profile 将一条 MQTT 报文的 data 解析为可读字段列表。 */
export function parsePayloadForProfile(
  profile: DockProfile,
  json: Record<string, unknown>,
): ParsedFieldRow[] {
  const rows: ParsedFieldRow[] = [];

  if (typeof json.method === "string") {
    rows.push({ key: "method", label: "方法 (method)", value: json.method });
  }
  if (typeof json.gateway === "string") {
    rows.push({ key: "gateway", label: "网关 SN (gateway)", value: json.gateway });
  }

  const data =
    json.data != null && typeof json.data === "object" && !Array.isArray(json.data)
      ? (json.data as Record<string, unknown>)
      : null;

  if (!data) return rows;

  if (typeof data.result === "number") {
    rows.push({
      key: "data.result",
      label: "返回码 (result)",
      value: data.result === 0 ? "0 (成功)" : `${data.result} (错误)`,
    });
  }

  if (data.output != null && typeof data.output === "object") {
    const output = data.output as Record<string, unknown>;
    if (typeof output.status === "string") {
      rows.push({ key: "data.output.status", label: "执行状态", value: output.status });
    }
    if (output.progress != null && typeof output.progress === "object") {
      const progress = output.progress as Record<string, unknown>;
      const percent =
        typeof progress.percent === "number" || typeof progress.percent === "string"
          ? `${progress.percent}%`
          : "--";
      const step = typeof progress.step_key === "string" ? ` · ${progress.step_key}` : "";
      rows.push({ key: "data.output.progress", label: "执行进度", value: `${percent}${step}` });
    }
  }

  for (const [k, v] of Object.entries(data)) {
    if (k === "result" || k === "output") continue;
    const label = profile.fieldLabels[k] ?? k;

    if (k === "mode_code" && typeof v === "number") {
      const mode = profile.modeMap[v];
      rows.push({ key: k, label, value: mode ? mode.detail : `${v}` });
      continue;
    }

    if (k === "battery_system" && v != null && typeof v === "object") {
      const bs = v as { total_slots?: number; present_count?: number };
      rows.push({
        key: k,
        label,
        value: `在位 ${bs.present_count ?? "--"} / 总仓位 ${bs.total_slots ?? "--"}`,
      });
      continue;
    }

    if (k === "air_conditioner" && v != null && typeof v === "object") {
      const ac = v as { air_conditioner_state?: number; switch_time?: number };
      const st =
        ac.air_conditioner_state != null
          ? (profile.enumFormatters.air_conditioner_state?.[ac.air_conditioner_state] ??
            String(ac.air_conditioner_state))
          : "--";
      rows.push({
        key: k,
        label,
        value: `${st}${ac.switch_time != null ? ` (等待 ${ac.switch_time}s)` : ""}`,
      });
      continue;
    }

    const enumMap = profile.enumFormatters[k];
    if (enumMap && (typeof v === "number" || typeof v === "string")) {
      const mapped = enumMap[v];
      rows.push({ key: k, label, value: mapped ? `${v} (${mapped})` : String(v) });
      continue;
    }

    if (typeof v === "number") {
      rows.push({ key: k, label, value: v === 32767 ? "-- (无效值 32767)" : String(v) });
    } else if (typeof v === "boolean") {
      rows.push({ key: k, label, value: v ? "是 (true)" : "否 (false)" });
    } else if (typeof v === "string") {
      rows.push({ key: k, label, value: v });
    } else if (v != null) {
      rows.push({ key: k, label, value: JSON.stringify(v) });
    }
  }

  return rows;
}
