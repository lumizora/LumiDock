import type { HmsAlarmRecord } from "./hms";
import { COVER_SHORT_MAP, MODE_MAP, RAIN_MAP } from "./parser";
import type { MonitoredDock } from "./types";

export type PreFlightStatus = "pass" | "warn" | "fail" | "unknown";
export type PreFlightVerdict = "go" | "caution" | "no-go";

export interface PreFlightCheckItem {
  id: string;
  category: "硬件" | "气象" | "能源" | "链路" | "告警";
  label: string;
  value: string;
  status: PreFlightStatus;
  detail: string;
}

export interface PreFlightReport {
  verdict: PreFlightVerdict;
  verdictLabel: string;
  passCount: number;
  warnCount: number;
  failCount: number;
  unknownCount: number;
  items: PreFlightCheckItem[];
}

/**
 * 面向 DJI Dock 2 / Dock 3 / Dock 4 的起飞前自动体检评估引擎。
 */
export function evaluatePreFlightCheck(
  dock: MonitoredDock,
  activeHms: readonly HmsAlarmRecord[],
): PreFlightReport {
  const items: PreFlightCheckItem[] = [];

  // 1. 机场工作模式
  const modeInfo = MODE_MAP[dock.mode_code];
  const modeStatus: PreFlightStatus =
    dock.mode_code === 0 ? "pass" : dock.mode_code === 4 || dock.mode_code === 8 ? "warn" : "fail";
  items.push({
    id: "mode_code",
    category: "硬件",
    label: "机场工作模式",
    value: modeInfo?.text ?? `MODE_${dock.mode_code}`,
    status: modeStatus,
    detail:
      modeStatus === "pass"
        ? "处于空闲待命，可直接下发航线或起飞任务"
        : modeStatus === "warn"
          ? "机场正在作业或换电中，请等待恢复待命"
          : "处于调试/升级/待校准/低功耗态，不可下发飞行任务",
  });

  // 2. 急停开关
  const estopStatus: PreFlightStatus =
    dock.emergency_stop_state == null
      ? "unknown"
      : dock.emergency_stop_state === 0
        ? "pass"
        : "fail";
  items.push({
    id: "emergency_stop_state",
    category: "硬件",
    label: "急停按钮",
    value:
      dock.emergency_stop_state == null
        ? "待上报"
        : dock.emergency_stop_state === 0
          ? "已释放"
          : "已按下",
    status: estopStatus,
    detail:
      estopStatus === "fail"
        ? "急停开关处于按下状态（514121），必须现场释放后才能作业"
        : estopStatus === "pass"
          ? "急停回路正常"
          : "尚未收到急停开关状态",
  });

  // 3. 舱盖状态
  const coverStatus: PreFlightStatus =
    dock.cover_state == null
      ? "unknown"
      : dock.cover_state === 0 || dock.cover_state === 1
        ? "pass"
        : dock.cover_state === 2
          ? "warn"
          : "fail";
  items.push({
    id: "cover_state",
    category: "硬件",
    label: "机场舱盖",
    value:
      dock.cover_state == null
        ? "待上报"
        : (COVER_SHORT_MAP[dock.cover_state] ?? `状态 ${dock.cover_state}`),
    status: coverStatus,
    detail:
      coverStatus === "fail"
        ? "舱盖机构异常，禁止自动起降"
        : coverStatus === "warn"
          ? "舱盖处于半开状态，请检查是否卡滞"
          : coverStatus === "pass"
            ? "舱盖到位状态正常"
            : "尚未收到舱盖状态",
  });

  // 4. 现场风速
  const wind = dock.wind_speed;
  const windStatus: PreFlightStatus =
    wind == null ? "unknown" : wind < 8 ? "pass" : wind < 12 ? "warn" : "fail";
  items.push({
    id: "wind_speed",
    category: "气象",
    label: "现场风速",
    value: wind == null ? "待上报" : `${wind.toFixed(1)} m/s`,
    status: windStatus,
    detail:
      windStatus === "fail"
        ? "风速 ≥ 12 m/s，超出安全起降阈值"
        : windStatus === "warn"
          ? "风速 8–12 m/s，请评估航线抗风余量"
          : windStatus === "pass"
            ? "风速良好（< 8 m/s）"
            : "尚未收到风速遥测",
  });

  // 5. 降雨量
  const rain = dock.rainfall;
  const rainStatus: PreFlightStatus =
    rain == null ? "unknown" : rain === 0 ? "pass" : rain === 1 ? "warn" : "fail";
  items.push({
    id: "rainfall",
    category: "气象",
    label: "降雨检测",
    value: rain == null ? "待上报" : (RAIN_MAP[rain] ?? `${rain}`),
    status: rainStatus,
    detail:
      rainStatus === "fail"
        ? "中雨或大雨，禁止起飞"
        : rainStatus === "warn"
          ? "小雨，请确认载荷防水等级"
          : rainStatus === "pass"
            ? "当前无降雨"
            : "尚未收到降雨状态",
  });

  // 6. 环境温度
  const envTemp = dock.environment_temperature;
  const tempStatus: PreFlightStatus =
    envTemp == null
      ? "unknown"
      : envTemp >= -20 && envTemp <= 45
        ? "pass"
        : envTemp >= -25 && envTemp <= 50
          ? "warn"
          : "fail";
  items.push({
    id: "environment_temperature",
    category: "气象",
    label: "环境温度",
    value: envTemp == null ? "待上报" : `${envTemp.toFixed(1)} °C`,
    status: tempStatus,
    detail:
      tempStatus === "fail"
        ? "环境温度超出机场允许工作区间（-25°C ~ 50°C）"
        : tempStatus === "warn"
          ? "接近高低温边界，请关注电池预热/空调状态"
          : tempStatus === "pass"
            ? "温度处于安全作业区间"
            : "尚未收到环温遥测",
  });

  // 7. 飞行器在舱与电量
  const pct = dock.aircraft?.battery.capacity_percent ?? null;
  const inDock = dock.drone_in_dock;
  let batteryStatus: PreFlightStatus = "unknown";
  let batteryDetail = "尚未收到飞行器电量遥测";
  if (pct != null) {
    if (pct >= 50) {
      batteryStatus = inDock === 0 ? "warn" : "pass";
      batteryDetail =
        inDock === 0 ? "电量充足，但飞行器当前位于舱外" : "电量充足（≥ 50%）且在舱待命";
    } else if (pct >= 30) {
      batteryStatus = "warn";
      batteryDetail = "电量处于 30%–50%，建议充电至 50% 以上再执行长航线";
    } else {
      batteryStatus = "fail";
      batteryDetail = "电量低于 30%（错误码 316009），无法执行飞行任务";
    }
  } else if (inDock === 0) {
    batteryStatus = "warn";
    batteryDetail = "飞行器不在舱内，无法执行舱内起飞";
  }
  items.push({
    id: "aircraft_battery",
    category: "能源",
    label: "飞行器在舱与电量",
    value:
      pct != null
        ? `${inDock === 1 ? "舱内" : inDock === 0 ? "舱外" : "位置未知"} · ${pct}%`
        : inDock === 1
          ? "舱内 · 电量待上报"
          : inDock === 0
            ? "舱外"
            : "待上报",
    status: batteryStatus,
    detail: batteryDetail,
  });

  // 8. 机型差异化指标（Dock 4 vs Dock 2/3）
  if (dock.generation === "dock4") {
    const slots = dock.battery_system;
    const swapStatus: PreFlightStatus =
      slots?.present_count == null
        ? "unknown"
        : slots.present_count >= 2
          ? "pass"
          : slots.present_count === 1
            ? "warn"
            : "fail";
    items.push({
      id: "dock4_battery_system",
      category: "能源",
      label: "Dock 4 换电仓电池",
      value:
        slots?.present_count != null
          ? `在位 ${slots.present_count} / ${slots.total_slots ?? "--"} 块`
          : "待上报",
      status: swapStatus,
      detail:
        swapStatus === "fail"
          ? "换电仓无可用电池，无法完成换电作业"
          : swapStatus === "warn"
            ? "仅剩 1 块电池，连续作业前请补充备电"
            : swapStatus === "pass"
              ? "换电仓备电充足"
              : "等待上报 battery_system",
    });

    const o4Online = dock.gatewaySn !== dock.sn;
    items.push({
      id: "dock4_o4_gateway",
      category: "链路",
      label: "O4 地面站代理链路",
      value: o4Online ? dock.gatewaySn : "未检测到外置网关",
      status: o4Online ? "pass" : "warn",
      detail: o4Online
        ? "已通过 O4 地面站（8-135-0）正常代理上云"
        : "尚未识别到外置 O4 地面站 gateway，请检查拓扑上报",
    });
  } else {
    const putter = dock.putter_state;
    const putterStatus: PreFlightStatus =
      putter == null
        ? "unknown"
        : putter === 0 || putter === 1
          ? "pass"
          : putter === 2
            ? "warn"
            : "fail";
    items.push({
      id: "putter_state",
      category: "硬件",
      label: "归中推杆",
      value:
        putter == null
          ? "待上报"
          : putter === 0
            ? "已闭合"
            : putter === 1
              ? "已展开"
              : putter === 2
                ? "半开"
                : "异常",
      status: putterStatus,
      detail:
        putterStatus === "fail"
          ? "推杆异常，请检查是否存在异物卡阻"
          : putterStatus === "warn"
            ? "推杆处于半开状态"
            : putterStatus === "pass"
              ? "推杆限位正常"
              : "尚未收到推杆遥测",
    });

    const acOnline = dock.sub_device?.device_online_status;
    items.push({
      id: "sub_device_link",
      category: "链路",
      label: "机巢对频链路",
      value:
        dock.sub_device?.device_sn == null
          ? "未绑定飞行器"
          : acOnline === 1
            ? "已开机在线"
            : "已绑定（关机待命）",
      status: dock.sub_device?.device_sn ? "pass" : "warn",
      detail: dock.sub_device?.device_sn
        ? `关联飞行器 ${dock.sub_device.device_sn}`
        : "机场未检测到已绑定飞行器",
    });
  }

  // 9. 存储空间
  const storage = dock.storage;
  let storageStatus: PreFlightStatus = "unknown";
  let storageValue = "待上报";
  let storageDetail = "尚未收到存储容量上报";
  if (storage?.total != null && storage.total > 0 && storage.used != null) {
    const freeRatio = Math.max(0, (storage.total - storage.used) / storage.total);
    const freePct = Math.round(freeRatio * 100);
    storageValue = `剩余 ${freePct}%`;
    if (freePct < 10) {
      storageStatus = "fail";
      storageDetail = "机场存储空间不足 10%，可能导致媒体回传失败";
    } else if (freePct < 20) {
      storageStatus = "warn";
      storageDetail = "存储空间偏紧，建议及时清理";
    } else {
      storageStatus = "pass";
      storageDetail = "存储空间充足";
    }
  }
  items.push({
    id: "storage",
    category: "硬件",
    label: "机场存储空间",
    value: storageValue,
    status: storageStatus,
    detail: storageDetail,
  });

  // 10. HMS 活动告警
  const criticalHms = activeHms.filter((a) => a.level === 2);
  const warnHms = activeHms.filter((a) => a.level === 1);
  const hmsStatus: PreFlightStatus =
    criticalHms.length > 0 ? "fail" : warnHms.length > 0 ? "warn" : "pass";
  items.push({
    id: "hms_alarms",
    category: "告警",
    label: "HMS 健康告警",
    value:
      activeHms.length === 0 ? "无活跃告警" : `警告 ${criticalHms.length} · 提醒 ${warnHms.length}`,
    status: hmsStatus,
    detail:
      criticalHms.length > 0
        ? `存在严重告警：${criticalHms[0]!.message}`
        : warnHms.length > 0
          ? `存在提醒告警：${warnHms[0]!.message}`
          : "当前设备及挂载子设备健康状态良好",
  });

  const passCount = items.filter((i) => i.status === "pass").length;
  const warnCount = items.filter((i) => i.status === "warn").length;
  const failCount = items.filter((i) => i.status === "fail").length;
  const unknownCount = items.filter((i) => i.status === "unknown").length;

  const verdict: PreFlightVerdict = failCount > 0 ? "no-go" : warnCount > 0 ? "caution" : "go";
  const verdictLabel =
    verdict === "go"
      ? "满足起飞条件"
      : verdict === "caution"
        ? "存在风险项 · 谨慎起飞"
        : "禁止起飞";

  return {
    verdict,
    verdictLabel,
    passCount,
    warnCount,
    failCount,
    unknownCount,
    items,
  };
}
