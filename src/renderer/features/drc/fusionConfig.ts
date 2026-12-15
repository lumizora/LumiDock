/**
 * Cesium Ion 与三维视频投影调校参数持久化配置。
 */
export type DrcStageMode = "video" | "fusion3d" | "split";
export type CesiumCameraMode = "free" | "follow" | "fpv";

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
  /** 视频叠加透明度（0 ~ 1） */
  opacity: number;
  /** 显示三维视锥射线与地面足迹边框 */
  showFrustum: boolean;
  /** 显示三维历史航迹线 */
  showTrail: boolean;
  /** 表面法线背向剔除（防止视频穿透投影到建筑/山体背面） */
  cullBackface: boolean;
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
  opacity: 0.9,
  showFrustum: true,
  showTrail: true,
  cullBackface: true,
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
      opacity:
        typeof parsed.opacity === "number" && Number.isFinite(parsed.opacity)
          ? Math.max(0, Math.min(1, parsed.opacity))
          : DEFAULT_CESIUM_FUSION_CONFIG.opacity,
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
