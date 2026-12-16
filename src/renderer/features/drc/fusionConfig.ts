/**
 * Cesium Ion 与三维视频投影调校参数持久化配置。
 */
export type DrcStageMode = "video" | "fusion3d" | "split";
export type CesiumCameraMode = "free" | "follow" | "fpv";
export type VideoProjectionMode = "drape" | "frustum";

export interface CesiumFusionConfig {
  /** Cesium Ion Access Token（全球卫星影像、世界地形与 OSM 3D 建筑依赖此凭证） */
  ionToken: string;
  /** 可选：用户在 Cesium Ion 上传的自有实景三维 / 倾斜摄影 3D Tiles 资产 ID */
  customTilesetAssetId: string;
  /** 启用 Cesium World Terrain 全球地形 */
  enableTerrain: boolean;
  /** 启用 Cesium OSM 3D 建筑白模 */
  enableOsmBuildings: boolean;
  /** 是否开启视频流实时投影叠加 */
  projectionEnabled: boolean;
  /** 叠加模式：drape = 地表/模型贴合投影；frustum = 三维视锥空中画幅（平视/无3D模型零拉伸零倾斜） */
  projectionMode: VideoProjectionMode;
  /** 视频叠加透明度（0 ~ 1） */
  opacity: number;
  /** 地表贴合最大有效投影距离（米），超出部分自动淡出以消除远端拉丝 */
  maxRangeM: number;
  /** 地表贴合最小入射/掠射角（度），低于此角度的近水平视线自动淡出以消除极度拉伸 */
  minGrazingDeg: number;
  /** 空中画幅模式下的三维视锥幕布距离（米） */
  frustumDistanceM: number;
  /** 显示三维视锥射线与地面足迹边框 */
  showFrustum: boolean;
  /** 显示三维历史航迹线 */
  showTrail: boolean;
  /** 显示激光测距落点准星（超过 3.5 秒无新有效测距自动隐藏） */
  showLaserTarget: boolean;
  /** 表面法线背向剔除（防止视频穿透投影到建筑/山体背面） */
  cullBackface: boolean;
  /** 位姿与云台角自适应防抖强度（0 = 关闭原始透传，0.65 = 推荐，1 = 强力锁定） */
  stabilizationStrength: number;
  /** 锁定三轴机械云台横滚角为 0°（过滤 IMU 横滚微抖引起的画面左右晃动） */
  lockGimbalRoll: boolean;
  /** 图传解码相对 MQTT 遥测的时延补偿（毫秒，默认 250ms） */
  videoDelayMs: number;
  /** 高度基准微调（米，用于补偿当地地形/椭球高差） */
  heightOffsetM: number;
  /** 云台偏航微调（度） */
  yawOffsetDeg: number;
  /** 云台俯仰微调（度） */
  pitchOffsetDeg: number;
  /** 云台横滚微调（度） */
  rollOffsetDeg: number;
  /** 视场角（FOV）微调系数（默认 1.0） */
  fovScale: number;
  /** 三维视角模式 */
  cameraMode: CesiumCameraMode;
}

const FUSION_STORAGE_KEY = "lumidock_cesium_fusion_v1";

export const DEFAULT_CESIUM_FUSION_CONFIG: CesiumFusionConfig = {
  ionToken: "",
  customTilesetAssetId: "",
  enableTerrain: true,
  enableOsmBuildings: true,
  projectionEnabled: true,
  projectionMode: "drape",
  opacity: 0.9,
  maxRangeM: 600,
  minGrazingDeg: 12,
  frustumDistanceM: 160,
  showFrustum: true,
  showTrail: true,
  showLaserTarget: true,
  cullBackface: true,
  stabilizationStrength: 0.65,
  lockGimbalRoll: true,
  videoDelayMs: 250,
  heightOffsetM: 0,
  yawOffsetDeg: 0,
  pitchOffsetDeg: 0,
  rollOffsetDeg: 0,
  fovScale: 1.0,
  cameraMode: "free",
};

export function loadCesiumFusionConfig(): CesiumFusionConfig {
  try {
    const raw = localStorage.getItem(FUSION_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_CESIUM_FUSION_CONFIG };
    const parsed = JSON.parse(raw) as Partial<CesiumFusionConfig>;
    return {
      ...DEFAULT_CESIUM_FUSION_CONFIG,
      ...parsed,
      ionToken: typeof parsed.ionToken === "string" ? parsed.ionToken : "",
      customTilesetAssetId:
        typeof parsed.customTilesetAssetId === "string" ? parsed.customTilesetAssetId : "",
      projectionMode: parsed.projectionMode === "frustum" ? "frustum" : "drape",
      opacity:
        typeof parsed.opacity === "number" && Number.isFinite(parsed.opacity)
          ? Math.max(0, Math.min(1, parsed.opacity))
          : DEFAULT_CESIUM_FUSION_CONFIG.opacity,
      maxRangeM:
        typeof parsed.maxRangeM === "number" && Number.isFinite(parsed.maxRangeM)
          ? Math.max(80, Math.min(3500, parsed.maxRangeM))
          : DEFAULT_CESIUM_FUSION_CONFIG.maxRangeM,
      minGrazingDeg:
        typeof parsed.minGrazingDeg === "number" && Number.isFinite(parsed.minGrazingDeg)
          ? Math.max(0, Math.min(40, parsed.minGrazingDeg))
          : DEFAULT_CESIUM_FUSION_CONFIG.minGrazingDeg,
      frustumDistanceM:
        typeof parsed.frustumDistanceM === "number" && Number.isFinite(parsed.frustumDistanceM)
          ? Math.max(20, Math.min(800, parsed.frustumDistanceM))
          : DEFAULT_CESIUM_FUSION_CONFIG.frustumDistanceM,
      stabilizationStrength:
        typeof parsed.stabilizationStrength === "number" &&
        Number.isFinite(parsed.stabilizationStrength)
          ? Math.max(0, Math.min(1, parsed.stabilizationStrength))
          : DEFAULT_CESIUM_FUSION_CONFIG.stabilizationStrength,
      showLaserTarget:
        typeof parsed.showLaserTarget === "boolean"
          ? parsed.showLaserTarget
          : DEFAULT_CESIUM_FUSION_CONFIG.showLaserTarget,
      lockGimbalRoll:
        typeof parsed.lockGimbalRoll === "boolean"
          ? parsed.lockGimbalRoll
          : DEFAULT_CESIUM_FUSION_CONFIG.lockGimbalRoll,
      videoDelayMs:
        typeof parsed.videoDelayMs === "number" && Number.isFinite(parsed.videoDelayMs)
          ? Math.max(0, Math.min(1500, parsed.videoDelayMs))
          : DEFAULT_CESIUM_FUSION_CONFIG.videoDelayMs,
      heightOffsetM:
        typeof parsed.heightOffsetM === "number" && Number.isFinite(parsed.heightOffsetM)
          ? Math.max(-200, Math.min(200, parsed.heightOffsetM))
          : 0,
      yawOffsetDeg:
        typeof parsed.yawOffsetDeg === "number" && Number.isFinite(parsed.yawOffsetDeg)
          ? Math.max(-20, Math.min(20, parsed.yawOffsetDeg))
          : 0,
      pitchOffsetDeg:
        typeof parsed.pitchOffsetDeg === "number" && Number.isFinite(parsed.pitchOffsetDeg)
          ? Math.max(-20, Math.min(20, parsed.pitchOffsetDeg))
          : 0,
      rollOffsetDeg:
        typeof parsed.rollOffsetDeg === "number" && Number.isFinite(parsed.rollOffsetDeg)
          ? Math.max(-20, Math.min(20, parsed.rollOffsetDeg))
          : 0,
      fovScale:
        typeof parsed.fovScale === "number" && Number.isFinite(parsed.fovScale)
          ? Math.max(0.75, Math.min(1.25, parsed.fovScale))
          : 1.0,
      cameraMode:
        parsed.cameraMode === "follow" || parsed.cameraMode === "fpv" ? parsed.cameraMode : "free",
    };
  } catch {
    return { ...DEFAULT_CESIUM_FUSION_CONFIG };
  }
}

export function saveCesiumFusionConfig(config: CesiumFusionConfig): void {
  try {
    localStorage.setItem(FUSION_STORAGE_KEY, JSON.stringify(config));
  } catch {
    /* ignore storage quota */
  }
}
