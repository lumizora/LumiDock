/**
 * DJI Dock 2 / Dock 3 / Dock 4 配套飞行器光学内参库与遥测位姿时延插值引擎。
 *
 * 光学参数严格对齐 docs/specs/dock2-specs.md、dock3-specs.md、dock4-specs.md 官方规格：
 * - Dock 2: Matrice 3D (0-91-0 / 80-0-0)、Matrice 3TD (0-91-1 / 81-0-0)
 * - Dock 3: Matrice 4D (0-100-0 / 98-0-0)、Matrice 4TD (0-100-1 / 99-0-0)
 * - Dock 4: Matrice 5TD (0-130-1 / 102-0-0)
 */
import type { DockGeneration } from "../ipc";
import type { MonitoredAircraft, MonitoredDock } from "./types";

export type AircraftOpticalId = "m3d" | "m3td" | "m4d" | "m4td" | "m5td";
export type ActiveOpticalLens = "wide" | "zoom" | "ir";

export interface LensSpec {
  /** 官方对角线视场角 DFOV（度） */
  dfovDeg: number;
  /** 35mm 等效焦距（mm） */
  equivFocalMm: number;
  /** 原生传感器宽高比（可见光 4:3，红外 5:4） */
  sensorAspect: number;
  /** 混合变焦切换到该镜头的倍率阈值（相对广角 1x） */
  switchZoom?: number;
  /** 最大变焦倍率 */
  maxZoom: number;
}

export interface AircraftOpticalProfile {
  id: AircraftOpticalId;
  label: string;
  generation: DockGeneration;
  modelKey: string;
  payloadIndex: string;
  wide: LensSpec;
  mediumTele: LensSpec | null;
  tele: LensSpec;
  ir: LensSpec | null;
  gimbalPitchMinDeg: number;
  gimbalPitchMaxDeg: number;
  laserRangeMaxM: number | null;
}

export const AIRCRAFT_OPTICAL_PROFILES: Record<AircraftOpticalId, AircraftOpticalProfile> = {
  m3d: {
    id: "m3d",
    label: "Matrice 3D",
    generation: "dock2",
    modelKey: "0-91-0",
    payloadIndex: "80-0-0",
    wide: { dfovDeg: 84, equivFocalMm: 24, sensorAspect: 4 / 3, maxZoom: 7 },
    mediumTele: null,
    tele: { dfovDeg: 15, equivFocalMm: 162, sensorAspect: 4 / 3, switchZoom: 7, maxZoom: 56 },
    ir: null,
    gimbalPitchMinDeg: -90,
    gimbalPitchMaxDeg: 35,
    laserRangeMaxM: null,
  },
  m3td: {
    id: "m3td",
    label: "Matrice 3TD",
    generation: "dock2",
    modelKey: "0-91-1",
    payloadIndex: "81-0-0",
    wide: { dfovDeg: 82, equivFocalMm: 24, sensorAspect: 4 / 3, maxZoom: 7 },
    mediumTele: null,
    tele: { dfovDeg: 15, equivFocalMm: 162, sensorAspect: 4 / 3, switchZoom: 7, maxZoom: 56 },
    ir: { dfovDeg: 61, equivFocalMm: 40, sensorAspect: 5 / 4, maxZoom: 28 },
    gimbalPitchMinDeg: -90,
    gimbalPitchMaxDeg: 35,
    laserRangeMaxM: null,
  },
  m4d: {
    id: "m4d",
    label: "Matrice 4D",
    generation: "dock3",
    modelKey: "0-100-0",
    payloadIndex: "98-0-0",
    wide: { dfovDeg: 84, equivFocalMm: 24, sensorAspect: 4 / 3, maxZoom: 3 },
    mediumTele: { dfovDeg: 35, equivFocalMm: 70, sensorAspect: 4 / 3, switchZoom: 3, maxZoom: 7 },
    tele: { dfovDeg: 15, equivFocalMm: 168, sensorAspect: 4 / 3, switchZoom: 7, maxZoom: 112 },
    ir: null,
    gimbalPitchMinDeg: -90,
    gimbalPitchMaxDeg: 35,
    laserRangeMaxM: 1800,
  },
  m4td: {
    id: "m4td",
    label: "Matrice 4TD",
    generation: "dock3",
    modelKey: "0-100-1",
    payloadIndex: "99-0-0",
    wide: { dfovDeg: 82, equivFocalMm: 24, sensorAspect: 4 / 3, maxZoom: 3 },
    mediumTele: { dfovDeg: 35, equivFocalMm: 70, sensorAspect: 4 / 3, switchZoom: 3, maxZoom: 7 },
    tele: { dfovDeg: 15, equivFocalMm: 168, sensorAspect: 4 / 3, switchZoom: 7, maxZoom: 112 },
    ir: { dfovDeg: 45, equivFocalMm: 53, sensorAspect: 5 / 4, maxZoom: 28 },
    gimbalPitchMinDeg: -90,
    gimbalPitchMaxDeg: 90,
    laserRangeMaxM: 1800,
  },
  m5td: {
    id: "m5td",
    label: "Matrice 5TD",
    generation: "dock4",
    modelKey: "0-130-1",
    payloadIndex: "102-0-0",
    wide: { dfovDeg: 85.7, equivFocalMm: 23.5, sensorAspect: 4 / 3, maxZoom: 3 },
    mediumTele: {
      dfovDeg: 35,
      equivFocalMm: 70,
      sensorAspect: 4 / 3,
      switchZoom: 3,
      maxZoom: 10.7,
    },
    tele: { dfovDeg: 9.7, equivFocalMm: 252, sensorAspect: 4 / 3, switchZoom: 10.7, maxZoom: 176 },
    ir: { dfovDeg: 45, equivFocalMm: 53, sensorAspect: 5 / 4, maxZoom: 32 },
    gimbalPitchMinDeg: -90,
    gimbalPitchMaxDeg: 90,
    laserRangeMaxM: 3000,
  },
};

/**
 * 按「负载枚举 → 飞行器型号 → 机场代际」顺序自动匹配光学参数配置。
 */
export function resolveOpticalProfile(
  dock: MonitoredDock | null,
  aircraft: MonitoredAircraft | null,
  selectedPayload?: string,
): AircraftOpticalProfile {
  const payloadPrefix = (selectedPayload ?? "").split("-")[0];
  if (payloadPrefix === "80") return AIRCRAFT_OPTICAL_PROFILES.m3d;
  if (payloadPrefix === "81") return AIRCRAFT_OPTICAL_PROFILES.m3td;
  if (payloadPrefix === "98") return AIRCRAFT_OPTICAL_PROFILES.m4d;
  if (payloadPrefix === "99") return AIRCRAFT_OPTICAL_PROFILES.m4td;
  if (payloadPrefix === "102") return AIRCRAFT_OPTICAL_PROFILES.m5td;

  const modelHint =
    `${dock?.sub_device?.device_model_key ?? ""} ${aircraft?.model ?? ""}`.toLowerCase();
  if (modelHint.includes("0-91-0") || modelHint.includes("3d "))
    return AIRCRAFT_OPTICAL_PROFILES.m3d;
  if (modelHint.includes("0-91-1") || modelHint.includes("3td"))
    return AIRCRAFT_OPTICAL_PROFILES.m3td;
  if (modelHint.includes("0-100-0") || modelHint.includes("4d "))
    return AIRCRAFT_OPTICAL_PROFILES.m4d;
  if (modelHint.includes("0-100-1") || modelHint.includes("4td"))
    return AIRCRAFT_OPTICAL_PROFILES.m4td;
  if (modelHint.includes("0-130") || modelHint.includes("5td"))
    return AIRCRAFT_OPTICAL_PROFILES.m5td;

  if (dock?.generation === "dock2") return AIRCRAFT_OPTICAL_PROFILES.m3td;
  if (dock?.generation === "dock4") return AIRCRAFT_OPTICAL_PROFILES.m5td;
  return AIRCRAFT_OPTICAL_PROFILES.m4td;
}

export interface CameraIntrinsicsInput {
  profile: AircraftOpticalProfile;
  lens: ActiveOpticalLens;
  /** 可见光当前变焦倍率（相对广角 1x） */
  zoomFactor?: number;
  /** 红外当前数字变焦倍率（1x 起） */
  irZoomFactor?: number;
  /** 当前实时视频流宽度（px） */
  videoWidth?: number;
  /** 当前实时视频流高度（px） */
  videoHeight?: number;
  /** 用户手工微调 FOV 缩放系数（默认 1.0，范围 0.7~1.3） */
  fovScale?: number;
}

export interface ComputedCameraIntrinsics {
  /** 水平视场角（度） */
  hfovDeg: number;
  /** 垂直视场角（度） */
  vfovDeg: number;
  /** 对角线视场角（度） */
  dfovDeg: number;
  /** 当前视频画幅宽高比 */
  aspectRatio: number;
  /** 当前有效 35mm 等效焦距（mm） */
  equivFocalMm: number;
  /** 生效变焦倍率 */
  effectiveZoom: number;
  /** 当前激活物理镜头说明（如 "中长焦 70mm"） */
  activeLensLabel: string;
}

const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

/**
 * 将传感器对角线 FOV 结合实时视频流画幅与变焦倍率，换算为精确水平/垂直 FOV。
 */
export function computeCameraIntrinsics(input: CameraIntrinsicsInput): ComputedCameraIntrinsics {
  const { profile, lens } = input;
  const rawAspect =
    input.videoWidth && input.videoHeight && input.videoWidth > 0 && input.videoHeight > 0
      ? input.videoWidth / input.videoHeight
      : lens === "ir"
        ? (profile.ir?.sensorAspect ?? 5 / 4)
        : 4 / 3;
  const aspectRatio = clamp(rawAspect, 0.5, 3);
  const fovScale = clamp(input.fovScale ?? 1, 0.7, 1.3);

  let baseLens: LensSpec = profile.wide;
  let digitalCrop = 1;
  let effectiveZoom = 1;
  let activeLensLabel = `广角 ${profile.wide.equivFocalMm}mm`;

  if (lens === "ir" && profile.ir) {
    baseLens = profile.ir;
    effectiveZoom = clamp(input.irZoomFactor ?? input.zoomFactor ?? 1, 1, profile.ir.maxZoom);
    digitalCrop = effectiveZoom;
    activeLensLabel = `红外 ${profile.ir.equivFocalMm}mm`;
  } else if (lens === "zoom") {
    effectiveZoom = clamp(input.zoomFactor ?? 1, 1, profile.tele.maxZoom);
    const teleSwitch =
      profile.tele.switchZoom ?? profile.tele.equivFocalMm / profile.wide.equivFocalMm;
    const medSwitch =
      profile.mediumTele?.switchZoom ??
      (profile.mediumTele ? profile.mediumTele.equivFocalMm / profile.wide.equivFocalMm : Infinity);

    if (effectiveZoom >= teleSwitch) {
      baseLens = profile.tele;
      const nativeRatio = profile.tele.equivFocalMm / profile.wide.equivFocalMm;
      digitalCrop = Math.max(1, effectiveZoom / nativeRatio);
      activeLensLabel = `长焦 ${profile.tele.equivFocalMm}mm`;
    } else if (profile.mediumTele && effectiveZoom >= medSwitch) {
      baseLens = profile.mediumTele;
      const nativeRatio = profile.mediumTele.equivFocalMm / profile.wide.equivFocalMm;
      digitalCrop = Math.max(1, effectiveZoom / nativeRatio);
      activeLensLabel = `中长焦 ${profile.mediumTele.equivFocalMm}mm`;
    } else {
      baseLens = profile.wide;
      digitalCrop = effectiveZoom;
      activeLensLabel = `广角 ${profile.wide.equivFocalMm}mm`;
    }
  } else {
    baseLens = profile.wide;
    effectiveZoom = 1;
    digitalCrop = 1;
    activeLensLabel = `广角 ${profile.wide.equivFocalMm}mm`;
  }

  // 由传感器原生对角线 FOV 拆解为传感器水平/垂直半角正切
  const sensorAspect = baseLens.sensorAspect;
  const diagNorm = Math.sqrt(sensorAspect * sensorAspect + 1);
  const tanHalfDiag = Math.tan(baseLens.dfovDeg * 0.5 * DEG2RAD);
  const tanHalfHBase = (tanHalfDiag * sensorAspect) / diagNorm;
  const tanHalfVBase = tanHalfDiag / diagNorm;

  // 若图传输出画幅比传感器更宽（例如 4:3 传感器裁切为 16:9 推流），保持 HFOV 不变、缩窄 VFOV；
  // 反之保持 VFOV 不变、缩窄 HFOV。
  let tanHalfH: number;
  let tanHalfV: number;
  if (aspectRatio >= sensorAspect) {
    tanHalfH = tanHalfHBase;
    tanHalfV = tanHalfH / aspectRatio;
  } else {
    tanHalfV = tanHalfVBase;
    tanHalfH = tanHalfV * aspectRatio;
  }

  // 应用当前镜头数字变焦裁剪 + 用户校准比例
  tanHalfH = (tanHalfH / digitalCrop) * fovScale;
  tanHalfV = (tanHalfV / digitalCrop) * fovScale;

  const hfovDeg = clamp(2 * Math.atan(tanHalfH) * RAD2DEG, 0.5, 150);
  const vfovDeg = clamp(2 * Math.atan(tanHalfV) * RAD2DEG, 0.5, 140);
  const dfovDeg = clamp(
    2 * Math.atan(Math.sqrt(tanHalfH * tanHalfH + tanHalfV * tanHalfV)) * RAD2DEG,
    0.6,
    165,
  );
  const equivFocalMm = Math.round(baseLens.equivFocalMm * digitalCrop * 10) / 10;

  return {
    hfovDeg,
    vfovDeg,
    dfovDeg,
    aspectRatio,
    equivFocalMm,
    effectiveZoom,
    activeLensLabel,
  };
}

/** 单帧带时间戳的无人机相机位姿快照（用于补偿图传编码解码时延）。 */
export interface TelemetryPoseSample {
  timestamp: number;
  latitude: number;
  longitude: number;
  /** WGS84 椭球高（米） */
  height: number;
  /** 机头偏航角（度，真北顺时针） */
  headingDeg: number;
  /** 云台偏航角（度，真北顺时针） */
  gimbalYawDeg: number;
  /** 云台俯仰角（度，0 水平，-90 垂直向下） */
  gimbalPitchDeg: number;
  /** 云台横滚角（度） */
  gimbalRollDeg: number;
  /** 当前可见光变焦倍率 */
  zoomFactor: number;
}

/** 角度最短弧插值（避免经过 ±180° 正南方向时发生 360° 翻转）。 */
export function lerpAngleDeg(a: number, b: number, t: number): number {
  const delta = ((((b - a) % 360) + 540) % 360) - 180;
  const raw = a + delta * t;
  return (((raw % 360) + 540) % 360) - 180;
}

/**
 * 在按时间升序排列的遥测位姿环形缓冲中，采样 `targetTimestampMs` 时刻的插值位姿。
 * 当 WebRTC 视频落后遥测约 200~400ms 时，传入 `now - delayOffsetMs` 可显著消除平移拖影错位。
 */
export function interpolatePoseAt(
  samples: readonly TelemetryPoseSample[],
  targetTimestampMs: number,
): TelemetryPoseSample | null {
  if (samples.length === 0) return null;
  if (samples.length === 1 || targetTimestampMs <= samples[0]!.timestamp) {
    return samples[0]!;
  }
  const last = samples[samples.length - 1]!;
  if (targetTimestampMs >= last.timestamp) {
    return last;
  }

  // 二分查找目标时间区间 [lo, hi]
  let lo = 0;
  let hi = samples.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (samples[mid]!.timestamp <= targetTimestampMs) {
      lo = mid;
    } else {
      hi = mid;
    }
  }

  const a = samples[lo]!;
  const b = samples[hi]!;
  const span = b.timestamp - a.timestamp;
  const t = span > 0 ? clamp((targetTimestampMs - a.timestamp) / span, 0, 1) : 0;

  return {
    timestamp: targetTimestampMs,
    latitude: a.latitude + (b.latitude - a.latitude) * t,
    longitude: a.longitude + (b.longitude - a.longitude) * t,
    height: a.height + (b.height - a.height) * t,
    headingDeg: lerpAngleDeg(a.headingDeg, b.headingDeg, t),
    gimbalYawDeg: lerpAngleDeg(a.gimbalYawDeg, b.gimbalYawDeg, t),
    gimbalPitchDeg: a.gimbalPitchDeg + (b.gimbalPitchDeg - a.gimbalPitchDeg) * t,
    gimbalRollDeg: a.gimbalRollDeg + (b.gimbalRollDeg - a.gimbalRollDeg) * t,
    zoomFactor: a.zoomFactor + (b.zoomFactor - a.zoomFactor) * t,
  };
}

function wrapAngle180(deg: number): number {
  return (((deg % 360) + 540) % 360) - 180;
}

function oneEuroAlpha(dtSec: number, cutoffHz: number): number {
  const safeCutoff = Math.max(0.01, cutoffHz);
  const tau = 1 / (2 * Math.PI * safeCutoff);
  return 1 / (1 + tau / Math.max(1e-4, dtSec));
}

class OneEuroAxis {
  private hasValue = false;
  private xHat = 0;
  private xPrev = 0;
  private dxHat = 0;
  private readonly isAngle: boolean;

  constructor(isAngle = false) {
    this.isAngle = isAngle;
  }

  public reset(): void {
    this.hasValue = false;
    this.xHat = 0;
    this.xPrev = 0;
    this.dxHat = 0;
  }

  public filter(
    raw: number,
    dtSec: number,
    minCutoffHz: number,
    beta: number,
    deadband = 0,
    dCutoffHz = 0.85,
  ): number {
    const x = this.isAngle ? wrapAngle180(raw) : raw;
    if (!this.hasValue || dtSec <= 0 || dtSec > 1.5) {
      this.hasValue = true;
      this.xHat = x;
      this.xPrev = x;
      this.dxHat = 0;
      return x;
    }

    // 标准 1€ Filter 必须对原始输入求导 (x - xPrev) / dt；
    // 若误用 (x - xHat) / dt，60fps 下 1/dt=60 会把滞后误差放大 60 倍并击穿防抖截止频率。
    const rawDelta = this.isAngle ? wrapAngle180(x - this.xPrev) : x - this.xPrev;
    this.xPrev = x;
    const dx = rawDelta / dtSec;
    const aD = oneEuroAlpha(dtSec, dCutoffHz);
    this.dxHat = aD * dx + (1 - aD) * this.dxHat;

    const err = this.isAngle ? wrapAngle180(x - this.xHat) : x - this.xHat;
    const absErr = Math.abs(err);

    let effectiveCutoff = minCutoffHz + beta * Math.abs(this.dxHat);
    if (deadband > 0 && absErr < deadband) {
      // 微抖死区软门控：在 IMU/编码器 ±0.2°~0.4° 量化台阶噪点区间内将截止频率压至极低水平，
      // 既彻底抑制悬停/平飞微晃，又保留极缓收敛避免永久静态偏差。
      const ratio = absErr / deadband;
      const gate = ratio * ratio * ratio;
      effectiveCutoff = Math.max(0.025, effectiveCutoff * (0.04 + 0.96 * gate));
    }

    const aX = oneEuroAlpha(dtSec, effectiveCutoff);
    const next = this.xHat + aX * err;
    this.xHat = this.isAngle ? wrapAngle180(next) : next;
    return this.xHat;
  }
}

export interface PoseStabilizerOptions {
  /** 防抖平滑强度：0 = 关闭（原始透传），0.65 = 推荐默认，1 = 强力锁定 */
  strength: number;
  /** 锁定三轴机械云台横滚角为 0°（过滤 IMU 横滚噪点引起的画面左右晃动） */
  lockGimbalRoll: boolean;
}

/**
 * 基于 1€ Filter（One-Euro 自适应低通滤波）的无人机位姿/云台防抖器：
 * - 悬停或慢速移动时自动压低截止频率，大幅消除 P/R/Y 编码器与 GPS 高频微抖；
 * - 快速转云台或高速飞行时根据角速度动态抬高截止频率，保持低延迟跟手。
 */
export class AdaptivePoseStabilizer {
  private readonly latFilter = new OneEuroAxis(false);
  private readonly lonFilter = new OneEuroAxis(false);
  private readonly heightFilter = new OneEuroAxis(false);
  private readonly headingFilter = new OneEuroAxis(true);
  private readonly yawFilter = new OneEuroAxis(true);
  private readonly pitchFilter = new OneEuroAxis(false);
  private readonly rollFilter = new OneEuroAxis(false);
  private readonly zoomFilter = new OneEuroAxis(false);
  private lastTickMs: number | null = null;

  public reset(): void {
    this.lastTickMs = null;
    this.latFilter.reset();
    this.lonFilter.reset();
    this.heightFilter.reset();
    this.headingFilter.reset();
    this.yawFilter.reset();
    this.pitchFilter.reset();
    this.rollFilter.reset();
    this.zoomFilter.reset();
  }

  public update(
    sample: TelemetryPoseSample,
    nowMs: number,
    options: PoseStabilizerOptions,
  ): TelemetryPoseSample {
    const strength = clamp(options.strength, 0, 1);
    const rollInput = options.lockGimbalRoll ? 0 : sample.gimbalRollDeg;

    if (strength <= 0.001) {
      this.lastTickMs = nowMs;
      return {
        ...sample,
        gimbalRollDeg: rollInput,
      };
    }

    const dtSec =
      this.lastTickMs === null ? 0 : clamp((nowMs - this.lastTickMs) / 1000, 1 / 240, 0.5);
    this.lastTickMs = nowMs;

    // 强度越大，静止截止频率越低且微抖软死区越宽；高速飞行或主动转云台时通过 beta 动态放宽
    const angleMinCutoff = 2.2 - strength * 2.05; // 0 -> 2.2Hz, 0.65 -> 0.87Hz, 1.0 -> 0.15Hz
    const angleBeta = 0.22 - strength * 0.17; // 0 -> 0.22, 0.65 -> 0.11, 1.0 -> 0.05
    const angleDeadband = 0.42 * strength * strength; // 0.65 -> 0.18°, 1.0 -> 0.42°
    const posMinCutoff = 3.0 - strength * 2.72; // 0 -> 3.0Hz, 0.65 -> 1.23Hz, 1.0 -> 0.28Hz
    const posBeta = 0.28 - strength * 0.16; // 保留足够高的速度跟手系数，避免 10m/s 巡航滞后
    const posDeadbandM = 0.45 * strength * strength; // 0.65 -> 0.19m, 1.0 -> 0.45m

    // 将经纬度微弧度放大到“近似米”量级参与速度自适应，避免 1e-5 度级导数太小无法触发 beta
    const LAT_TO_M = 111_320;
    const lonToM = Math.max(10_000, LAT_TO_M * Math.cos(sample.latitude * DEG2RAD));

    const latM = this.latFilter.filter(
      sample.latitude * LAT_TO_M,
      dtSec,
      posMinCutoff,
      posBeta,
      posDeadbandM,
    );
    const lonM = this.lonFilter.filter(
      sample.longitude * lonToM,
      dtSec,
      posMinCutoff,
      posBeta,
      posDeadbandM,
    );

    return {
      timestamp: sample.timestamp,
      latitude: latM / LAT_TO_M,
      longitude: lonM / lonToM,
      height: this.heightFilter.filter(
        sample.height,
        dtSec,
        posMinCutoff,
        posBeta,
        posDeadbandM * 0.75,
      ),
      headingDeg: this.headingFilter.filter(
        sample.headingDeg,
        dtSec,
        angleMinCutoff,
        angleBeta,
        angleDeadband,
      ),
      gimbalYawDeg: this.yawFilter.filter(
        sample.gimbalYawDeg,
        dtSec,
        angleMinCutoff,
        angleBeta,
        angleDeadband,
      ),
      gimbalPitchDeg: this.pitchFilter.filter(
        sample.gimbalPitchDeg,
        dtSec,
        angleMinCutoff,
        angleBeta,
        angleDeadband,
      ),
      gimbalRollDeg: options.lockGimbalRoll
        ? 0
        : this.rollFilter.filter(
            rollInput,
            dtSec,
            angleMinCutoff * 0.7,
            angleBeta * 0.5,
            angleDeadband,
          ),
      zoomFactor: this.zoomFilter.filter(sample.zoomFactor, dtSec, 2.5, 0.2, 0),
    };
  }
}
