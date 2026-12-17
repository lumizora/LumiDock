/**
 * CesiumJS 三维实景地图 + 无人机实时视频流融合舞台。
 *
 * 严格依赖 Cesium Ion（世界卫星影像 / 全球地形 / OSM 3D 建筑 / 可选 Ion 3D Tiles 倾斜摄影），
 * 通过 CesiumVideoProjector 将共享的 live WebRTC <video> 元素实时投影叠加到三维地形与建筑表面，
 * 并同步渲染无人机位姿、三维航迹、相机视锥射线与激光测距落点。
 */
import { Badge } from "@astryxdesign/core/Badge";
import { Banner } from "@astryxdesign/core/Banner";
import { Button } from "@astryxdesign/core/Button";
import { Icon } from "@astryxdesign/core/Icon";
import { HStack, VStack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import { TextInput } from "@astryxdesign/core/TextInput";
import {
  type ActiveOpticalLens,
  AdaptivePoseStabilizer,
  type AircraftOpticalProfile,
  computeCameraIntrinsics,
  interpolatePoseAt,
  type TelemetryPoseSample,
} from "@shared/protocol";
import * as Cesium from "cesium";
import {
  Crosshair,
  Eye,
  Globe2,
  Layers,
  LocateFixed,
  Monitor,
  Navigation,
  Video,
} from "lucide-react";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  createAircraftMarkerCanvas,
  createDockHomeCanvas,
  createGroundShadowCanvas,
  createLaserReticleCanvas,
} from "./cesiumHudAssets";
import { CesiumVideoProjector } from "./cesiumVideoProjection";
import type { CesiumCameraMode, CesiumFusionConfig } from "./fusionConfig";

// 确保 Cesium Workers / Assets / ThirdParty 在 dev (http://) 与 prod (file://) 下均可准确加载
const CESIUM_BASE = new URL("./cesiumStatic/", window.location.href).href;
(window as unknown as { CESIUM_BASE_URL?: string }).CESIUM_BASE_URL = CESIUM_BASE;
const AIRCRAFT_MODEL_URL = new URL("./models/dji-matrice-4td.glb", window.location.href).href;

export interface DrcCesiumStageProps {
  /** 与 DrcVideoStage 共享的 live HTMLVideoElement（切换视图不中断 WebRTC 拉流） */
  videoElement: HTMLVideoElement | null;
  /** 当前机场位置 */
  dockLocation: { lat: number; lon: number; height: number } | null;
  /** 当前飞行器实时采样位姿（WGS84 经纬高 + 机头/云台姿态 + 变焦） */
  livePose: TelemetryPoseSample | null;
  /** 激光测距目标点（M4D/M4TD/M5TD 上报） */
  laserTarget: { lat: number; lon: number; alt: number | null; distance: number | null } | null;
  /** 匹配到的当前机型光学规格 */
  opticalProfile: AircraftOpticalProfile;
  /** 当前激活镜头 */
  activeLens: ActiveOpticalLens;
  /** 红外变焦倍率 */
  irZoomFactor: number;
  /** 三维融合与校准配置 */
  config: CesiumFusionConfig;
  onUpdateConfig: (patch: Partial<CesiumFusionConfig>) => void;
  onOpenFusionSettings: () => void;
  /** Shift + 滚轮调节相机焦距回调（普通滚轮仍用于缩放三维地图） */
  onWheelZoom?: (direction: 1 | -1) => void;
  /** 螺旋桨运转档位（随飞行器待机 / 起飞准备 / 在空状态联动） */
  propellerState?: "stopped" | "idle" | "flight";
}

const MAX_POSE_HISTORY_MS = 4000;
const MAX_TRAIL_POINTS = 600;
const LASER_STALE_TIMEOUT_MS = 3_500;
const PROPELLER_PIVOT_SPECS: ReadonlyArray<{ name: string; dir: 1 | -1 }> = [
  { name: "Rotor_FL", dir: 1 },
  { name: "Rotor_FR", dir: -1 },
  { name: "Rotor_RL", dir: -1 },
  { name: "Rotor_RR", dir: 1 },
];

function isValidCoord(lat: number | null | undefined, lon: number | null | undefined): boolean {
  return (
    typeof lat === "number" &&
    typeof lon === "number" &&
    Number.isFinite(lat) &&
    Number.isFinite(lon) &&
    (Math.abs(lat) > 0.0001 || Math.abs(lon) > 0.0001)
  );
}

export function DrcCesiumStage({
  videoElement,
  dockLocation,
  livePose,
  laserTarget,
  opticalProfile,
  activeLens,
  irZoomFactor,
  config,
  onUpdateConfig,
  onOpenFusionSettings,
  onWheelZoom,
  propellerState = "stopped",
}: DrcCesiumStageProps) {
  const containerRef = useRef<HTMLElement>(null);
  const viewerRef = useRef<Cesium.Viewer | null>(null);
  const projectorRef = useRef<CesiumVideoProjector | null>(null);
  const osmTilesetRef = useRef<Cesium.Cesium3DTileset | null>(null);
  const customTilesetRef = useRef<Cesium.Cesium3DTileset | null>(null);

  const poseHistoryRef = useRef<TelemetryPoseSample[]>([]);
  const stabilizerRef = useRef(new AdaptivePoseStabilizer());
  const trailPositionsRef = useRef<Cesium.Cartesian3[]>([]);
  const trailVersionRef = useRef(0);
  const lastTrailLatLonRef = useRef<{ lat: number; lon: number; h: number } | null>(null);
  const dronePosRef = useRef<Cesium.Cartesian3 | null>(null);
  const laserTargetStateRef = useRef<{
    lat: number;
    lon: number;
    alt: number | null;
    distance: number;
    updatedAt: number;
    coordKey: string;
  } | null>(null);
  const hasFlownInitiallyRef = useRef(false);
  const followRangeRef = useRef<number | null>(null);

  const videoElementRef = useRef<HTMLVideoElement | null>(videoElement);
  const configRef = useRef(config);
  const profileRef = useRef(opticalProfile);
  const activeLensRef = useRef(activeLens);
  const irZoomRef = useRef(irZoomFactor);
  const dockLocRef = useRef(dockLocation);
  const onWheelZoomRef = useRef(onWheelZoom);
  const propellerStateRef = useRef<"stopped" | "idle" | "flight">(propellerState);
  useLayoutEffect(() => {
    videoElementRef.current = videoElement;
    configRef.current = config;
    profileRef.current = opticalProfile;
    activeLensRef.current = activeLens;
    irZoomRef.current = irZoomFactor;
    dockLocRef.current = dockLocation;
    onWheelZoomRef.current = onWheelZoom;
    propellerStateRef.current = propellerState;
  });

  const [tokenDraft, setTokenDraft] = useState(config.ionToken);
  const [viewerError, setViewerError] = useState<string | null>(null);
  const [tilesetStatus, setTilesetStatus] = useState<string | null>(null);
  const [projectionState, setProjectionState] = useState<{
    active: boolean;
    hfovDeg: number;
    vfovDeg: number;
    lensLabel: string;
    yawDeg: number | null;
    pitchDeg: number | null;
    rollDeg: number | null;
  }>({
    active: false,
    hfovDeg: 70,
    vfovDeg: 55,
    lensLabel: opticalProfile.wide.equivFocalMm
      ? `广角 ${opticalProfile.wide.equivFocalMm}mm`
      : "广角",
    yawDeg: null,
    pitchDeg: null,
    rollDeg: null,
  });

  const [previousToken, setPreviousToken] = useState(config.ionToken);
  if (previousToken !== config.ionToken) {
    setPreviousToken(config.ionToken);
    setTokenDraft(config.ionToken);
  }

  // 维护最近 4 秒的遥测位姿环形队列（用于时延补偿插值）以及 3D 航迹点集
  useEffect(() => {
    if (!livePose || !isValidCoord(livePose.latitude, livePose.longitude)) return;
    const hist = poseHistoryRef.current;
    const last = hist[hist.length - 1];
    if (!last || livePose.timestamp > last.timestamp) {
      hist.push(livePose);
      const cutoff = livePose.timestamp - MAX_POSE_HISTORY_MS;
      while (hist.length > 2 && hist[0]!.timestamp < cutoff) {
        hist.shift();
      }
    }

    const prevTrail = lastTrailLatLonRef.current;
    const movedEnough =
      !prevTrail ||
      Math.abs(livePose.latitude - prevTrail.lat) > 0.000005 ||
      Math.abs(livePose.longitude - prevTrail.lon) > 0.000005 ||
      Math.abs(livePose.height - prevTrail.h) > 0.4;
    if (movedEnough) {
      lastTrailLatLonRef.current = {
        lat: livePose.latitude,
        lon: livePose.longitude,
        h: livePose.height,
      };
      trailPositionsRef.current.push(
        Cesium.Cartesian3.fromDegrees(
          livePose.longitude,
          livePose.latitude,
          livePose.height + configRef.current.heightOffsetM,
        ),
      );
      if (trailPositionsRef.current.length > MAX_TRAIL_POINTS) {
        trailPositionsRef.current.shift();
      }
      trailVersionRef.current += 1;
    }
  }, [livePose]);

  // 同步激光测距目标点（过滤无效斜距并记录变更时间戳，超 3.5s 未收到新有效测距坐标自动隐去）
  useEffect(() => {
    if (
      laserTarget &&
      isValidCoord(laserTarget.lat, laserTarget.lon) &&
      typeof laserTarget.distance === "number" &&
      laserTarget.distance > 1
    ) {
      const coordKey = `${laserTarget.lat.toFixed(6)},${laserTarget.lon.toFixed(6)},${laserTarget.distance.toFixed(1)}`;
      const prev = laserTargetStateRef.current;
      laserTargetStateRef.current = {
        lat: laserTarget.lat,
        lon: laserTarget.lon,
        alt: laserTarget.alt,
        distance: laserTarget.distance,
        updatedAt: prev && coordKey === prev.coordKey ? prev.updatedAt : Date.now(),
        coordKey,
      };
    } else {
      laserTargetStateRef.current = null;
    }
  }, [laserTarget]);

  const trimmedToken = config.ionToken.trim();

  // 三维地图画布滚轮统一调度：
  // - Shift + 滚轮：拦截 Cesium 并调节无人机相机焦距
  // - 跟随模式下普通滚轮：平滑调节跟随视距（不与 preRender lookAt 冲突回弹）
  // - 自由模式下普通滚轮：交由 Cesium 原生缩放
  useEffect(() => {
    const el = containerRef.current;
    if (!trimmedToken || !el) return;
    let wheelAccum = 0;
    let accumResetTimer: number | null = null;
    const NOTCH_THRESHOLD = 80;

    const handleWheelCapture = (event: WheelEvent) => {
      if (event.shiftKey && onWheelZoomRef.current) {
        const primaryDelta =
          Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
        if (Math.abs(primaryDelta) < 1) return;
        event.preventDefault();
        event.stopPropagation();

        if (wheelAccum !== 0 && Math.sign(wheelAccum) !== Math.sign(primaryDelta)) {
          wheelAccum = 0;
        }
        wheelAccum += primaryDelta;

        if (accumResetTimer) window.clearTimeout(accumResetTimer);
        accumResetTimer = window.setTimeout(() => {
          wheelAccum = 0;
        }, 240);

        if (Math.abs(wheelAccum) >= NOTCH_THRESHOLD) {
          const dir: 1 | -1 = wheelAccum < 0 ? 1 : -1;
          wheelAccum = 0;
          onWheelZoomRef.current(dir);
        }
        return;
      }

      if (configRef.current.cameraMode === "follow") {
        if (Math.abs(event.deltaY) < 1) return;
        event.preventDefault();
        event.stopPropagation();
        const factor = event.deltaY > 0 ? 1.14 : 1 / 1.14;
        const baseRange = followRangeRef.current ?? 220;
        followRangeRef.current = Math.min(3000, Math.max(25, baseRange * factor));
      } else if (configRef.current.cameraMode === "fpv") {
        event.preventDefault();
        event.stopPropagation();
      }
    };

    el.addEventListener("wheel", handleWheelCapture, { passive: false, capture: true });
    return () => {
      el.removeEventListener("wheel", handleWheelCapture, true);
      if (accumResetTimer) window.clearTimeout(accumResetTimer);
    };
  }, [trimmedToken]);

  // 初始化 Cesium Viewer + Ion 影像/地形 + VideoProjector + 实景动态实体
  useEffect(() => {
    if (!trimmedToken || !containerRef.current) return;
    let cancelled = false;
    setViewerError(null);
    setTilesetStatus(null);
    hasFlownInitiallyRef.current = false;

    Cesium.Ion.defaultAccessToken = trimmedToken;

    let viewer: Cesium.Viewer;
    try {
      viewer = new Cesium.Viewer(containerRef.current, {
        baseLayer: Cesium.ImageryLayer.fromWorldImagery({}),
        terrain: config.enableTerrain
          ? Cesium.Terrain.fromWorldTerrain({ requestVertexNormals: true })
          : undefined,
        animation: false,
        timeline: false,
        geocoder: false,
        homeButton: false,
        sceneModePicker: false,
        baseLayerPicker: false,
        navigationHelpButton: false,
        fullscreenButton: false,
        infoBox: false,
        selectionIndicator: false,
        shadows: false,
        shouldAnimate: true,
        requestRenderMode: false,
        msaaSamples: 1,
      });
    } catch (err) {
      // oxlint-disable-next-line react/set-state-in-effect -- Viewer 同步初始化失败，需要展示引擎错误
      setViewerError(err instanceof Error ? err.message : "Cesium 三维引擎初始化失败");
      return;
    }

    viewer.scene.globe.depthTestAgainstTerrain = true;
    // 开启轻量级后处理 FXAA（在所有自定义 PostProcessStage 之后执行），平滑 OSM 建筑轮廓与视频融合接缝锯齿
    viewer.scene.postProcessStages.fxaa.enabled = true;
    // 关闭地图滚轮缩放惯性缓动，滚轮停止即刻定格，便于精确微调三维视角
    viewer.scene.screenSpaceCameraController.inertiaZoom = 0;
    // 收紧瓦片缓存与屏幕误差上限，防止城市区域长时间漫游吃掉 1.5GB+ 内存
    viewer.scene.globe.tileCacheSize = 60;
    viewer.scene.globe.maximumScreenSpaceError = 2.5;
    viewer.scene.backgroundColor = Cesium.Color.fromCssColorString("#060a10");
    if (viewer.scene.skyAtmosphere) {
      viewer.scene.skyAtmosphere.show = true;
    }
    viewerRef.current = viewer;

    const handleVisibilityChange = () => {
      if (!viewer.isDestroyed()) {
        viewer.useDefaultRenderLoop = !document.hidden;
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    const projector = new CesiumVideoProjector(viewer);
    projector.setConfig({
      enabled: configRef.current.projectionEnabled,
      mode: configRef.current.projectionMode,
      opacity: configRef.current.opacity,
      showBorder: configRef.current.showFrustum,
      cullBackface: configRef.current.cullBackface,
      maxRangeM: configRef.current.maxRangeM,
      minGrazingDeg: configRef.current.minGrazingDeg,
      frustumDistanceM: configRef.current.frustumDistanceM,
    });
    projectorRef.current = projector;

    // 使用零 Entity Visualizer 开销的底层 Billboard / Label / Polyline 集合，
    // 兼顾航空级视觉质感与零 CallbackProperty 内存膨胀
    const billboards = viewer.scene.primitives.add(
      new Cesium.BillboardCollection({ scene: viewer.scene }),
    ) as Cesium.BillboardCollection;
    const labels = viewer.scene.primitives.add(
      new Cesium.LabelCollection({ scene: viewer.scene }),
    ) as Cesium.LabelCollection;
    const polylines = viewer.scene.primitives.add(
      new Cesium.PolylineCollection(),
    ) as Cesium.PolylineCollection;

    const dockBillboard = billboards.add({
      show: false,
      position: Cesium.Cartesian3.ZERO,
      image: createDockHomeCanvas(),
      width: 24,
      height: 24,
      disableDepthTestDistance: Number.POSITIVE_INFINITY,
    });

    const groundShadowBillboard = billboards.add({
      show: false,
      position: Cesium.Cartesian3.ZERO,
      image: createGroundShadowCanvas(),
      width: 16,
      height: 16,
      disableDepthTestDistance: Number.POSITIVE_INFINITY,
    });

    const aircraftBillboard = billboards.add({
      show: false,
      position: Cesium.Cartesian3.ZERO,
      image: createAircraftMarkerCanvas(),
      width: 34,
      height: 34,
      disableDepthTestDistance: Number.POSITIVE_INFINITY,
    });

    // 异步加载 DJI Matrice 4TD 精细三维 GLB 机身模型；加载期间由 aircraftBillboard 兜底
    const overlayFeatures: unknown[] = [];
    let aircraftModel: Cesium.Model | null = null;
    type PropellerBinding = {
      node: Cesium.ModelNode;
      dir: 1 | -1;
      scratchMatrix: Cesium.Matrix4;
    };
    let propellerBindings: PropellerBinding[] = [];
    const bindPropellers = (model: Cesium.Model) => {
      if (cancelled || model.isDestroyed()) return;
      const bound: PropellerBinding[] = [];
      for (const spec of PROPELLER_PIVOT_SPECS) {
        const node = model.getNode(spec.name);
        if (node) {
          bound.push({ node, dir: spec.dir, scratchMatrix: new Cesium.Matrix4() });
        }
      }
      propellerBindings = bound;
      projector.setExcludedFeatures([...overlayFeatures, model]);
    };

    void Cesium.Model.fromGltfAsync({
      url: AIRCRAFT_MODEL_URL,
      scene: viewer.scene,
      show: false,
      scale: 1,
      minimumPixelSize: 64,
      maximumScale: 40,
      upAxis: Cesium.Axis.Y,
      forwardAxis: Cesium.Axis.Z,
      shadows: Cesium.ShadowMode.DISABLED,
      lightColor: new Cesium.Cartesian3(1.5, 1.5, 1.5),
    })
      .then((model) => {
        if (cancelled || viewer.isDestroyed()) {
          if (!model.isDestroyed()) model.destroy();
          return;
        }
        viewer.scene.primitives.add(model);
        aircraftModel = model;
        if (model.ready) {
          bindPropellers(model);
        } else {
          model.readyEvent.addEventListener(() => bindPropellers(model));
        }
      })
      .catch(() => {
        /* 模型加载失败时保留 2D 航向箭头兜底，不影响主场景渲染 */
      });

    const laserBillboard = billboards.add({
      show: false,
      position: Cesium.Cartesian3.ZERO,
      image: createLaserReticleCanvas(),
      width: 26,
      height: 26,
      disableDepthTestDistance: Number.POSITIVE_INFINITY,
    });
    // 测距距离文本使用描边无底框渲染，避免 Cesium Label 背景板在近距离放大时遮挡字形变成纯色块
    const laserLabel = labels.add({
      show: false,
      position: Cesium.Cartesian3.ZERO,
      text: "",
      font: "600 12px system-ui, sans-serif",
      style: Cesium.LabelStyle.FILL_AND_OUTLINE,
      fillColor: Cesium.Color.fromCssColorString("#ffe4e6"),
      outlineColor: Cesium.Color.fromCssColorString("#090d16").withAlpha(0.95),
      outlineWidth: 3.5,
      showBackground: false,
      pixelOffset: new Cesium.Cartesian2(16, 0),
      horizontalOrigin: Cesium.HorizontalOrigin.LEFT,
      verticalOrigin: Cesium.VerticalOrigin.CENTER,
      eyeOffset: new Cesium.Cartesian3(0, 0, -2),
      disableDepthTestDistance: Number.POSITIVE_INFINITY,
    });

    // 3D 历史飞行航迹（保持原方案：琥珀黄 2.5px 实线）
    const trailLine = polylines.add({
      show: false,
      positions: [],
      width: 2.5,
      material: Cesium.Material.fromType("Color", {
        color: Cesium.Color.fromCssColorString("#f59e0b").withAlpha(0.85),
      }),
    });

    // 机身至正下方地面的橙色虚线垂足引线，与底部橙圈与航迹风格统一
    const aircraftDropLine = polylines.add({
      show: false,
      positions: [],
      width: 1.2,
      material: Cesium.Material.fromType("PolylineDash", {
        color: Cesium.Color.fromCssColorString("#f59e0b").withAlpha(0.78),
        dashLength: 8,
      }),
    });

    // 每条 Polyline 销毁时都会独占调用 material.destroy()，必须各自创建独立 Material 实例
    const frustumRayColor = Cesium.Color.fromCssColorString("#34d399").withAlpha(0.55);
    const frustumRays = [0, 1, 2, 3].map(() =>
      polylines.add({
        show: false,
        positions: [],
        width: 1.2,
        material: Cesium.Material.fromType("PolylineDash", {
          color: frustumRayColor,
          dashLength: 10,
        }),
      }),
    );

    // 地面足迹外框：翠绿虚线边 + 4 组航空取景器 L 型绿色角标
    const frustumBorderLine = polylines.add({
      show: false,
      positions: [],
      width: 1.2,
      material: Cesium.Material.fromType("PolylineDash", {
        color: Cesium.Color.fromCssColorString("#34d399").withAlpha(0.48),
        dashLength: 10,
      }),
    });
    const cornerBracketColor = Cesium.Color.fromCssColorString("#4ade80").withAlpha(0.88);
    const frustumCornerBrackets = [0, 1, 2, 3].map(() =>
      polylines.add({
        show: false,
        positions: [],
        width: 2,
        material: Cesium.Material.fromType("Color", {
          color: cornerBracketColor,
        }),
      }),
    );

    const laserRayLine = polylines.add({
      show: false,
      positions: [],
      width: 1,
      material: Cesium.Material.fromType("PolylineDash", {
        color: Cesium.Color.fromCssColorString("#fb7185").withAlpha(0.42),
        dashLength: 8,
      }),
    });
    // 若有效激光落点位于高楼/塔台等离地目标上，补一条微弱垂足引线锚定其地面投影，避免侧视悬空感
    const laserDropLine = polylines.add({
      show: false,
      positions: [],
      width: 1,
      material: Cesium.Material.fromType("PolylineDash", {
        color: Cesium.Color.fromCssColorString("#fda4af").withAlpha(0.32),
        dashLength: 6,
      }),
    });

    // 将地图上绘制的所有战术叠加图元注册为融合后处理排除项，防止视频画面遮盖航迹、垂线、圈圈与准星
    overlayFeatures.push(
      dockBillboard,
      groundShadowBillboard,
      aircraftBillboard,
      laserBillboard,
      laserLabel,
      trailLine,
      aircraftDropLine,
      ...frustumRays,
      frustumBorderLine,
      ...frustumCornerBrackets,
      laserRayLine,
      laserDropLine,
    );
    projector.setExcludedFeatures(overlayFeatures);

    // 6. 异步加载 Cesium OSM 3D Buildings（关闭默认 1px 硬黑轮廓线框 + 限制 256MB 缓存，消除叠加时的断续黑边锯齿）
    if (config.enableOsmBuildings) {
      void Cesium.createOsmBuildingsAsync({
        enableShowOutline: false,
        showOutline: false,
      })
        .then((tileset) => {
          if (cancelled || viewer.isDestroyed()) return;
          tileset.cacheBytes = 256 * 1024 * 1024;
          tileset.maximumCacheOverflowBytes = 128 * 1024 * 1024;
          tileset.maximumScreenSpaceError = 24;
          viewer.scene.primitives.add(tileset);
          osmTilesetRef.current = tileset;
        })
        .catch(() => {
          /* OSM Buildings 加载失败不影响主影像与地形 */
        });
    }

    // 7. 可选加载用户自有 Cesium Ion 3D Tiles 倾斜摄影模型（限制缓存上限 384MB）
    const customAssetId = Number(config.customTilesetAssetId.trim());
    if (Number.isInteger(customAssetId) && customAssetId > 0) {
      setTilesetStatus(`正在加载 Ion 3D Tiles #${customAssetId}…`);
      void Cesium.Cesium3DTileset.fromIonAssetId(customAssetId)
        .then((tileset) => {
          if (cancelled || viewer.isDestroyed()) return;
          tileset.cacheBytes = 384 * 1024 * 1024;
          tileset.maximumCacheOverflowBytes = 128 * 1024 * 1024;
          viewer.scene.primitives.add(tileset);
          customTilesetRef.current = tileset;
          setTilesetStatus(`已加载 3D Tiles #${customAssetId}`);
        })
        .catch((err) => {
          if (!cancelled) {
            setTilesetStatus(
              `3D Tiles #${customAssetId} 加载失败：${err instanceof Error ? err.message : "请检查 Token 权限"}`,
            );
          }
        });
    }

    // 8. 每帧 preRender 驱动高精度视频投影、按需刷新 Primitive 顶点与视角联动
    let lastHudSyncAt = 0;
    let lastTrailVersion = -1;
    let lastShowTrail = false;
    let lastFootprintVersion = -1;
    let lastShowFrustum = false;
    let lastDrapeBorderOwned = false;
    let lastDockKey = "";
    let lastCameraMode: CesiumCameraMode | null = null;
    let lastPropFrameMs = performance.now();
    let propAngleRad = 0;
    let propSpeedRadPerSec = 0;
    let hasFollowState = false;
    let lastFollowFrameMs = performance.now();
    let smoothedFollowHeadingDeg = 0;
    const smoothedFollowTarget = new Cesium.Cartesian3();
    const scratchDesiredFollowTarget = new Cesium.Cartesian3();
    const scratchDronePos = new Cesium.Cartesian3();
    const scratchModelHpr = new Cesium.HeadingPitchRoll();
    const scratchFollowOffset = new Cesium.HeadingPitchRange();
    const scratchPropRot3 = new Cesium.Matrix3();
    const scratchPropRot4 = new Cesium.Matrix4();
    const scratchGroundPos = new Cesium.Cartesian3();
    const scratchLaserPos = new Cesium.Cartesian3();
    const scratchLaserGroundPos = new Cesium.Cartesian3();
    const scratchDockPos = new Cesium.Cartesian3();
    const scratchCarto = new Cesium.Cartographic();
    const scratchCornerPrev = [
      new Cesium.Cartesian3(),
      new Cesium.Cartesian3(),
      new Cesium.Cartesian3(),
      new Cesium.Cartesian3(),
    ];
    const scratchCornerNext = [
      new Cesium.Cartesian3(),
      new Cesium.Cartesian3(),
      new Cesium.Cartesian3(),
      new Cesium.Cartesian3(),
    ];

    const removePreRender = viewer.scene.preRender.addEventListener(() => {
      if (cancelled || viewer.isDestroyed()) return;
      const cfg = configRef.current;
      const proj = projectorRef.current;
      if (!proj) return;

      // 跟随/机载视角下关闭 Cesium 默认鼠标相机操控，防止滚轮/拖拽与锁定视角抢权造成画面回弹
      if (cfg.cameraMode !== lastCameraMode) {
        const prevCameraMode = lastCameraMode;
        lastCameraMode = cfg.cameraMode;
        viewer.scene.screenSpaceCameraController.enableInputs = cfg.cameraMode === "free";
        if (prevCameraMode === "fpv" && cfg.cameraMode !== "fpv") {
          proj.restoreViewerFov();
        }
        if (cfg.cameraMode === "follow") {
          followRangeRef.current = null;
          hasFollowState = false;
        }
      }

      // 同步机场 H 锚点（仅坐标或高度偏移变化时更新）
      const dockLoc = dockLocRef.current;
      if (dockLoc && isValidCoord(dockLoc.lat, dockLoc.lon)) {
        const dockKey = `${dockLoc.lat},${dockLoc.lon},${dockLoc.height + cfg.heightOffsetM}`;
        if (dockKey !== lastDockKey) {
          lastDockKey = dockKey;
          Cesium.Cartesian3.fromDegrees(
            dockLoc.lon,
            dockLoc.lat,
            dockLoc.height + cfg.heightOffsetM,
            Cesium.Ellipsoid.WGS84,
            scratchDockPos,
          );
          dockBillboard.position = scratchDockPos;
          dockBillboard.show = true;
        }
      } else if (dockBillboard.show) {
        dockBillboard.show = false;
      }

      proj.setConfig({
        enabled: cfg.projectionEnabled,
        mode: cfg.projectionMode,
        opacity: cfg.opacity,
        showBorder: cfg.showFrustum,
        cullBackface: cfg.cullBackface,
        maxRangeM: cfg.maxRangeM,
        minGrazingDeg: cfg.minGrazingDeg,
        frustumDistanceM: cfg.frustumDistanceM,
      });

      // 按图传时延偏移在遥测历史队列中插值出与当前视频帧时间对齐的位姿，
      // 再通过 1€ 自适应低通滤波器抑制悬停 P/R/Y 编码器与 GPS 微抖
      const rawSampled = interpolatePoseAt(poseHistoryRef.current, Date.now() - cfg.videoDelayMs);

      if (!rawSampled) {
        stabilizerRef.current.reset();
        hasFollowState = false;
        dronePosRef.current = null;
        aircraftBillboard.show = false;
        if (aircraftModel && !aircraftModel.isDestroyed()) {
          aircraftModel.show = false;
        }
        groundShadowBillboard.show = false;
        aircraftDropLine.show = false;
        laserBillboard.show = false;
        laserLabel.show = false;
        laserRayLine.show = false;
        laserDropLine.show = false;
        if (lastShowFrustum) {
          lastShowFrustum = false;
          for (const ray of frustumRays) ray.show = false;
          for (const bracket of frustumCornerBrackets) bracket.show = false;
          frustumBorderLine.show = false;
        }
        proj.update(null, null);

        // 尚无飞行器坐标时，若有机场坐标则先自动定位到机场上空
        if (!hasFlownInitiallyRef.current && dockLoc && isValidCoord(dockLoc.lat, dockLoc.lon)) {
          hasFlownInitiallyRef.current = true;
          viewer.camera.setView({
            destination: Cesium.Cartesian3.fromDegrees(
              dockLoc.lon,
              dockLoc.lat - 0.0022,
              dockLoc.height + 240,
            ),
            orientation: {
              heading: Cesium.Math.toRadians(0),
              pitch: Cesium.Math.toRadians(-42),
              roll: 0,
            },
          });
        }
        return;
      }

      const sampled = stabilizerRef.current.update(rawSampled, performance.now(), {
        strength: cfg.stabilizationStrength,
        lockGimbalRoll: cfg.lockGimbalRoll,
      });

      const videoEl = videoElementRef.current;
      const intrinsics = computeCameraIntrinsics({
        profile: profileRef.current,
        lens: activeLensRef.current,
        zoomFactor: sampled.zoomFactor,
        irZoomFactor: irZoomRef.current,
        videoWidth: videoEl?.videoWidth,
        videoHeight: videoEl?.videoHeight,
        fovScale: cfg.fovScale,
      });

      const calibratedHeight = sampled.height + cfg.heightOffsetM;
      Cesium.Cartesian3.fromDegrees(
        sampled.longitude,
        sampled.latitude,
        calibratedHeight,
        Cesium.Ellipsoid.WGS84,
        scratchDronePos,
      );
      dronePosRef.current = scratchDronePos;

      // 无人机三维模型 / 2D 兜底机徽：机载视角 (FPV) 下隐藏机身避免遮挡镜头画面
      const isFpvMode = cfg.cameraMode === "fpv";
      const hasReadyModel = Boolean(aircraftModel && !aircraftModel.isDestroyed());
      if (isFpvMode) {
        aircraftBillboard.show = false;
        if (aircraftModel && !aircraftModel.isDestroyed()) {
          aircraftModel.show = false;
        }
      } else if (hasReadyModel && aircraftModel) {
        aircraftBillboard.show = false;
        // GLB 机头朝 +Z、机顶朝 +Y，经 Cesium up=Y/forward=Z 映射后本地 +X 指向机头，
        // ENU 航向角需减 90° 才与真北顺时针 headingDeg 精确对齐
        scratchModelHpr.heading = Cesium.Math.toRadians(sampled.headingDeg - 90);
        scratchModelHpr.pitch = 0;
        scratchModelHpr.roll = 0;
        Cesium.Transforms.headingPitchRollToFixedFrame(
          scratchDronePos,
          scratchModelHpr,
          Cesium.Ellipsoid.WGS84,
          undefined,
          aircraftModel.modelMatrix,
        );
        aircraftModel.show = true;

        // 跟随飞行器实时状态平滑启停 4 支对旋螺旋桨（44 rad/s 避开 60Hz/120Hz 频闪倒转）
        const frameNow = performance.now();
        const dt = Math.min(0.1, Math.max(0, (frameNow - lastPropFrameMs) / 1000));
        lastPropFrameMs = frameNow;
        const propState = propellerStateRef.current;
        const targetSpeed = propState === "flight" ? 44 : propState === "idle" ? 16 : 0;
        propSpeedRadPerSec += (targetSpeed - propSpeedRadPerSec) * (1 - Math.exp(-dt * 3.5));
        if (targetSpeed === 0 && propSpeedRadPerSec < 0.08) {
          propSpeedRadPerSec = 0;
        }
        if (propSpeedRadPerSec > 0 && propellerBindings.length > 0) {
          propAngleRad = (propAngleRad + propSpeedRadPerSec * dt) % (Math.PI * 2);
          for (const prop of propellerBindings) {
            Cesium.Matrix3.fromRotationY(propAngleRad * prop.dir, scratchPropRot3);
            Cesium.Matrix4.fromRotationTranslation(
              scratchPropRot3,
              Cesium.Cartesian3.ZERO,
              scratchPropRot4,
            );
            Cesium.Matrix4.multiply(prop.node.originalMatrix, scratchPropRot4, prop.scratchMatrix);
            prop.node.matrix = prop.scratchMatrix;
          }
        }
      } else {
        aircraftBillboard.position = scratchDronePos;
        aircraftBillboard.rotation =
          viewer.camera.heading - Cesium.Math.toRadians(sampled.headingDeg);
        aircraftBillboard.show = true;
      }

      // 计算机身正下方地面垂足与垂直高度引线
      scratchCarto.longitude = Cesium.Math.toRadians(sampled.longitude);
      scratchCarto.latitude = Cesium.Math.toRadians(sampled.latitude);
      scratchCarto.height = 0;
      const terrainH = viewer.scene.globe.getHeight(scratchCarto);
      const groundH =
        (typeof terrainH === "number" && Number.isFinite(terrainH)
          ? terrainH
          : (dockLoc?.height ?? 0)) + cfg.heightOffsetM;
      const aglHeight = Math.max(0, calibratedHeight - groundH);

      if (aglHeight > 2) {
        Cesium.Cartesian3.fromDegrees(
          sampled.longitude,
          sampled.latitude,
          groundH,
          Cesium.Ellipsoid.WGS84,
          scratchGroundPos,
        );
        groundShadowBillboard.position = scratchGroundPos;
        groundShadowBillboard.show = true;
        aircraftDropLine.positions = [scratchDronePos, scratchGroundPos];
        aircraftDropLine.show = true;
      } else {
        groundShadowBillboard.show = false;
        aircraftDropLine.show = false;
      }

      // 航迹线：仅在新航迹点落盘或开关变化时更新（悬停时 0 更新）
      if (cfg.showTrail !== lastShowTrail || trailVersionRef.current !== lastTrailVersion) {
        lastShowTrail = cfg.showTrail;
        lastTrailVersion = trailVersionRef.current;
        if (cfg.showTrail && trailPositionsRef.current.length >= 2) {
          trailLine.positions = trailPositionsRef.current;
          trailLine.show = true;
        } else {
          trailLine.show = false;
        }
      }

      // 激光测距中空准星与光束（仅 NORMAL 且有效斜距、3.5 秒内有更新、且距机身 >= 3m 时显示）
      const laserState = laserTargetStateRef.current;
      const laserFresh =
        cfg.showLaserTarget &&
        laserState !== null &&
        Date.now() - laserState.updatedAt <= LASER_STALE_TIMEOUT_MS;
      let laserVisible = false;
      if (laserFresh && laserState) {
        scratchCarto.longitude = Cesium.Math.toRadians(laserState.lon);
        scratchCarto.latitude = Cesium.Math.toRadians(laserState.lat);
        scratchCarto.height = 0;
        const rawLaserTerrainH = viewer.scene.globe.getHeight(scratchCarto);
        const laserTerrainH =
          typeof rawLaserTerrainH === "number" && Number.isFinite(rawLaserTerrainH)
            ? rawLaserTerrainH
            : null;
        let resolvedLaserAlt: number;
        if (!cfg.enableTerrain) {
          // 关闭全球地形时地图表面为 0m 椭球面，直接贴地显示，避免按真实海拔悬空
          resolvedLaserAlt = (laserTerrainH ?? 0) + 0.5;
        } else if (laserState.alt != null) {
          const calibratedLaserAlt = laserState.alt + cfg.heightOffsetM;
          resolvedLaserAlt =
            laserTerrainH != null
              ? Math.max(calibratedLaserAlt, laserTerrainH + 0.3)
              : calibratedLaserAlt;
        } else {
          resolvedLaserAlt = (laserTerrainH ?? dockLoc?.height ?? 0) + cfg.heightOffsetM + 0.3;
        }

        Cesium.Cartesian3.fromDegrees(
          laserState.lon,
          laserState.lat,
          resolvedLaserAlt,
          Cesium.Ellipsoid.WGS84,
          scratchLaserPos,
        );

        // 防止异常固件在测距失败时仍回传飞行器自身坐标导致准星紧贴机身悬空
        if (Cesium.Cartesian3.distance(scratchDronePos, scratchLaserPos) >= 3) {
          laserVisible = true;
          laserBillboard.position = scratchLaserPos;
          laserBillboard.show = true;
          laserRayLine.positions = [scratchDronePos, scratchLaserPos];
          laserRayLine.show = true;

          const distStr = `${Math.round(laserState.distance)}m`;
          if (laserLabel.text !== distStr) laserLabel.text = distStr;
          laserLabel.position = scratchLaserPos;
          laserLabel.show = true;

          if (laserTerrainH != null && resolvedLaserAlt - laserTerrainH > 2.5) {
            Cesium.Cartesian3.fromDegrees(
              laserState.lon,
              laserState.lat,
              laserTerrainH,
              Cesium.Ellipsoid.WGS84,
              scratchLaserGroundPos,
            );
            laserDropLine.positions = [scratchLaserPos, scratchLaserGroundPos];
            laserDropLine.show = true;
          } else {
            laserDropLine.show = false;
          }
        }
      }
      if (
        !laserVisible &&
        (laserBillboard.show || laserRayLine.show || laserLabel.show || laserDropLine.show)
      ) {
        laserBillboard.show = false;
        laserRayLine.show = false;
        laserLabel.show = false;
        laserDropLine.show = false;
      }

      const footprint = proj.update(
        {
          latitude: sampled.latitude,
          longitude: sampled.longitude,
          height: calibratedHeight,
          gimbalYawDeg: sampled.gimbalYawDeg + cfg.yawOffsetDeg,
          gimbalPitchDeg: sampled.gimbalPitchDeg + cfg.pitchOffsetDeg,
          gimbalRollDeg: sampled.gimbalRollDeg + cfg.rollOffsetDeg,
          hfovDeg: intrinsics.hfovDeg,
          aspectRatio: intrinsics.aspectRatio,
          farMeters: cfg.maxRangeM,
        },
        videoEl,
      );

      // 视锥 4 条透视虚线 + 地面足迹外框：贴地视频激活时底框由 60fps 着色器唯一绘制，消除双线重影
      const shouldShowFrustum = Boolean(cfg.showFrustum && footprint);
      const drapeOwnsBorder = proj.isDrapeVideoActive();
      if (
        shouldShowFrustum !== lastShowFrustum ||
        drapeOwnsBorder !== lastDrapeBorderOwned ||
        (shouldShowFrustum && footprint && footprint.version !== lastFootprintVersion)
      ) {
        lastShowFrustum = shouldShowFrustum;
        lastDrapeBorderOwned = drapeOwnsBorder;
        if (shouldShowFrustum && footprint) {
          lastFootprintVersion = footprint.version;
          const corners = footprint.corners;
          const [c0, c1, c2, c3] = corners;
          frustumRays[0]!.positions = [footprint.origin, c0];
          frustumRays[1]!.positions = [footprint.origin, c1];
          frustumRays[2]!.positions = [footprint.origin, c2];
          frustumRays[3]!.positions = [footprint.origin, c3];
          for (const ray of frustumRays) ray.show = true;

          if (drapeOwnsBorder) {
            frustumBorderLine.show = false;
            for (const bracket of frustumCornerBrackets) bracket.show = false;
          } else {
            frustumBorderLine.positions = [c0, c1, c2, c3, c0];
            frustumBorderLine.show = true;

            // 四角 L 型取景器角标（各占相邻边长的 9%）
            const cornerRatio = 0.09;
            for (let i = 0; i < 4; i++) {
              const curr = corners[i]!;
              const prev = corners[(i + 3) % 4]!;
              const next = corners[(i + 1) % 4]!;
              Cesium.Cartesian3.lerp(curr, prev, cornerRatio, scratchCornerPrev[i]!);
              Cesium.Cartesian3.lerp(curr, next, cornerRatio, scratchCornerNext[i]!);
              const bracket = frustumCornerBrackets[i]!;
              bracket.positions = [scratchCornerPrev[i]!, curr, scratchCornerNext[i]!];
              bracket.show = true;
            }
          }
        } else {
          for (const ray of frustumRays) ray.show = false;
          for (const bracket of frustumCornerBrackets) bracket.show = false;
          frustumBorderLine.show = false;
        }
      }

      // 首次获得有效飞行器位姿时自动飞到俯瞰视角
      if (!hasFlownInitiallyRef.current) {
        hasFlownInitiallyRef.current = true;
        viewer.camera.setView({
          destination: Cesium.Cartesian3.fromDegrees(
            sampled.longitude,
            sampled.latitude - 0.0018,
            calibratedHeight + 180,
          ),
          orientation: {
            heading: Cesium.Math.toRadians(0),
            pitch: Cesium.Math.toRadians(-48),
            roll: 0,
          },
        });
      } else if (cfg.cameraMode === "fpv") {
        proj.syncViewerToDroneCamera();
      } else if (cfg.cameraMode === "follow") {
        // 跟随视角抗抖动锚点：
        // 1) 水平前视（P ≈ 0°）时 centerHit 易在地平线远处跳点或反复落空，因此按俯角与距离平滑约束偏移权重，
        //    彻底杜绝视角瞬移；
        // 2) 对跟随目标点与航向做独立阻尼滤波（含 0.35° 航向微抖死区），避免 3D 地图相机随云台编码器同步左右微晃。
        const effectivePitchDeg = sampled.gimbalPitchDeg + cfg.pitchOffsetDeg;
        const targetHeadingDeg = sampled.gimbalYawDeg + cfg.yawOffsetDeg;
        Cesium.Cartesian3.clone(scratchDronePos, scratchDesiredFollowTarget);

        if (footprint?.centerHit && effectivePitchDeg < -12) {
          const hitDist = Cesium.Cartesian3.distance(scratchDronePos, footprint.centerHit);
          if (hitDist > 1 && hitDist <= 180) {
            const pitchWeight = Math.min(1, (-effectivePitchDeg - 12) / 30);
            const distWeight = hitDist <= 120 ? 1 : Math.max(0, 1 - (hitDist - 120) / 60);
            const blend = 0.45 * pitchWeight * distWeight;
            if (blend > 0.001) {
              Cesium.Cartesian3.lerp(
                scratchDronePos,
                footprint.centerHit,
                blend,
                scratchDesiredFollowTarget,
              );
            }
          }
        }

        const followNow = performance.now();
        const followDt = Math.min(0.1, Math.max(1 / 240, (followNow - lastFollowFrameMs) / 1000));
        lastFollowFrameMs = followNow;

        if (!hasFollowState) {
          hasFollowState = true;
          Cesium.Cartesian3.clone(scratchDesiredFollowTarget, smoothedFollowTarget);
          smoothedFollowHeadingDeg = targetHeadingDeg;
        } else {
          const posAlpha = 1 - Math.exp(-followDt * 6.5);
          Cesium.Cartesian3.lerp(
            smoothedFollowTarget,
            scratchDesiredFollowTarget,
            posAlpha,
            smoothedFollowTarget,
          );

          const yawDiff =
            ((((targetHeadingDeg - smoothedFollowHeadingDeg) % 360) + 540) % 360) - 180;
          const headingDeadband = cfg.stabilizationStrength > 0.01 ? 0.35 : 0;
          if (Math.abs(yawDiff) > headingDeadband) {
            const yawAlpha = 1 - Math.exp(-followDt * 5.0);
            smoothedFollowHeadingDeg =
              ((((smoothedFollowHeadingDeg + yawDiff * yawAlpha) % 360) + 540) % 360) - 180;
          }
        }

        if (followRangeRef.current === null) {
          followRangeRef.current = Math.max(160, calibratedHeight * 1.4);
        }
        scratchFollowOffset.heading = Cesium.Math.toRadians(smoothedFollowHeadingDeg);
        scratchFollowOffset.pitch = Cesium.Math.toRadians(-42);
        scratchFollowOffset.range = followRangeRef.current;
        viewer.camera.lookAt(smoothedFollowTarget, scratchFollowOffset);
        viewer.camera.lookAtTransform(Cesium.Matrix4.IDENTITY);
      }

      // 4Hz 节流更新 HUD 光学参数读数，避免触发高频 React 重渲染
      const now = performance.now();
      if (now - lastHudSyncAt > 250) {
        lastHudSyncAt = now;
        const isVideoReady = Boolean(videoEl && videoEl.readyState >= 2 && videoEl.videoWidth > 0);
        setProjectionState((prev) => {
          const nextHfov = Math.round(intrinsics.hfovDeg * 10) / 10;
          const nextVfov = Math.round(intrinsics.vfovDeg * 10) / 10;
          const nextYaw = Math.round((sampled.gimbalYawDeg + cfg.yawOffsetDeg) * 10) / 10;
          const nextPitch = Math.round((sampled.gimbalPitchDeg + cfg.pitchOffsetDeg) * 10) / 10;
          const nextRoll = Math.round((sampled.gimbalRollDeg + cfg.rollOffsetDeg) * 10) / 10;
          if (
            prev.active === isVideoReady &&
            prev.hfovDeg === nextHfov &&
            prev.vfovDeg === nextVfov &&
            prev.lensLabel === intrinsics.activeLensLabel &&
            prev.yawDeg === nextYaw &&
            prev.pitchDeg === nextPitch &&
            prev.rollDeg === nextRoll
          ) {
            return prev;
          }
          return {
            active: isVideoReady,
            hfovDeg: nextHfov,
            vfovDeg: nextVfov,
            lensLabel: intrinsics.activeLensLabel,
            yawDeg: nextYaw,
            pitchDeg: nextPitch,
            rollDeg: nextRoll,
          };
        });
      }
    });

    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      removePreRender();
      projector.destroy();
      projectorRef.current = null;
      osmTilesetRef.current = null;
      customTilesetRef.current = null;
      if (!viewer.isDestroyed()) {
        viewer.destroy();
      }
      viewerRef.current = null;
    };
  }, [trimmedToken, config.enableTerrain, config.enableOsmBuildings, config.customTilesetAssetId]);

  const handleLocateTarget = useCallback(() => {
    const viewer = viewerRef.current;
    if (!viewer || viewer.isDestroyed()) return;
    if (dronePosRef.current) {
      const carto = Cesium.Cartographic.fromCartesian(dronePosRef.current);
      viewer.camera.flyTo({
        destination: Cesium.Cartesian3.fromRadians(
          carto.longitude,
          carto.latitude - 0.000028,
          carto.height + 180,
        ),
        orientation: {
          heading: 0,
          pitch: Cesium.Math.toRadians(-48),
          roll: 0,
        },
        duration: 0.8,
      });
      return;
    }
    if (dockLocation && isValidCoord(dockLocation.lat, dockLocation.lon)) {
      viewer.camera.flyTo({
        destination: Cesium.Cartesian3.fromDegrees(
          dockLocation.lon,
          dockLocation.lat - 0.0022,
          dockLocation.height + 240,
        ),
        orientation: {
          heading: 0,
          pitch: Cesium.Math.toRadians(-42),
          roll: 0,
        },
        duration: 0.8,
      });
    }
  }, [dockLocation]);

  const cameraModes: Array<{ id: CesiumCameraMode; label: string }> = useMemo(
    () => [
      { id: "free", label: "自由" },
      { id: "follow", label: "跟随" },
      { id: "fpv", label: "机载" },
    ],
    [],
  );

  // 未配置 Cesium Ion Token 时，提供清晰的首次引导卡片
  if (!trimmedToken) {
    return (
      <VStack
        width="100%"
        height="100%"
        align="center"
        justify="center"
        padding={6}
        className="bg-black"
      >
        <VStack
          width={440}
          gap={3}
          padding={5}
          className="rounded-xl border border-white/15 bg-black/80 backdrop-blur-md"
        >
          <HStack align="center" gap={2}>
            <Icon icon={Globe2} size="md" color="accent" />
            <Text type="body" weight="semibold">
              配置 Cesium Ion 访问凭证
            </Text>
          </HStack>
          <Text type="supporting" color="secondary">
            三维实景视频融合基于 Cesium Ion 提供全球卫星影像、高精度地形与 OSM 3D
            建筑（亦支持加载自有倾斜摄影 3D Tiles 资产）。请在 ion.cesium.com 复制 Default Access
            Token 并粘贴至下方。
          </Text>
          <TextInput
            label="Cesium Ion Access Token"
            value={tokenDraft}
            onChange={(val) => setTokenDraft(val)}
            placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
          />
          <HStack justify="end" gap={2}>
            <Button
              size="sm"
              variant="secondary"
              label="更多三维配置"
              onClick={onOpenFusionSettings}
            />
            <Button
              size="sm"
              variant="primary"
              label="保存并加载三维地球"
              isDisabled={!tokenDraft.trim()}
              onClick={() => onUpdateConfig({ ionToken: tokenDraft.trim() })}
            />
          </HStack>
        </VStack>
      </VStack>
    );
  }

  return (
    <VStack width="100%" height="100%" className="relative overflow-hidden bg-black">
      {/* CesiumJS 全画幅 WebGL 渲染挂载容器 */}
      <VStack ref={containerRef} width="100%" height="100%" className="relative" />

      {/* 顶部自适应悬浮 HUD：光学/姿态读数 + 投影方式与视角切换（分屏窄宽下自动换行，绝不遮挡重叠） */}
      <HStack
        wrap="wrap"
        align="center"
        justify="between"
        gap={2}
        className="pointer-events-none absolute top-14 right-3 left-3 z-20"
      >
        <HStack
          align="center"
          gap={2}
          paddingInline={2}
          paddingBlock={1}
          className="pointer-events-auto rounded-lg border border-white/15 bg-black/65 backdrop-blur-md"
        >
          <Icon
            icon={projectionState.active && config.projectionEnabled ? Video : Globe2}
            size="sm"
            color={projectionState.active && config.projectionEnabled ? "accent" : "secondary"}
          />
          <Text type="supporting" weight="medium" className="font-mono text-white/90">
            {opticalProfile.label} · {projectionState.lensLabel} ·{" "}
            {projectionState.hfovDeg.toFixed(1)}
            °×{projectionState.vfovDeg.toFixed(1)}°
            {projectionState.pitchDeg !== null && projectionState.yawDeg !== null
              ? ` · P ${projectionState.pitchDeg.toFixed(1)}° Y ${projectionState.yawDeg.toFixed(1)}°`
              : ""}
          </Text>
          <Badge
            label={
              !config.projectionEnabled
                ? "投影已关"
                : projectionState.active
                  ? config.projectionMode === "frustum"
                    ? "空中画幅"
                    : `贴合 · ${config.maxRangeM}m`
                  : "待出画"
            }
            variant={projectionState.active && config.projectionEnabled ? "success" : "neutral"}
          />
          {tilesetStatus && (
            <Text type="supporting" color="secondary">
              {tilesetStatus}
            </Text>
          )}
        </HStack>

        <HStack align="center" gap={1.5} className="pointer-events-auto">
          <HStack
            align="center"
            gap={0.5}
            padding={1}
            className="rounded-lg border border-white/15 bg-black/65 backdrop-blur-md"
          >
            <Button
              size="sm"
              variant={config.projectionMode === "drape" ? "primary" : "ghost"}
              icon={<Icon icon={Layers} size="xsm" />}
              label="地表贴合"
              onClick={() => onUpdateConfig({ projectionMode: "drape" })}
            />
            <Button
              size="sm"
              variant={config.projectionMode === "frustum" ? "primary" : "ghost"}
              icon={<Icon icon={Monitor} size="xsm" />}
              label="空中画幅"
              onClick={() => onUpdateConfig({ projectionMode: "frustum" })}
            />
          </HStack>

          <HStack
            align="center"
            gap={0.5}
            padding={1}
            className="rounded-lg border border-white/15 bg-black/65 backdrop-blur-md"
          >
            {cameraModes.map((mode) => (
              <Button
                key={mode.id}
                size="sm"
                variant={config.cameraMode === mode.id ? "primary" : "ghost"}
                icon={
                  <Icon
                    icon={mode.id === "fpv" ? Eye : mode.id === "follow" ? Navigation : Crosshair}
                    size="xsm"
                  />
                }
                label={mode.label}
                onClick={() => onUpdateConfig({ cameraMode: mode.id })}
              />
            ))}
            <Button
              size="sm"
              variant="ghost"
              icon={<Icon icon={LocateFixed} size="xsm" />}
              label="定位"
              onClick={handleLocateTarget}
            />
          </HStack>
        </HStack>
      </HStack>

      {viewerError && (
        <VStack
          width={380}
          gap={2}
          className="pointer-events-auto absolute bottom-20 left-1/2 z-30 -translate-x-1/2"
        >
          <Banner
            status="error"
            title="三维地图初始化失败"
            description={viewerError}
            endContent={
              <Button
                size="sm"
                variant="secondary"
                label="检查 Ion 配置"
                onClick={onOpenFusionSettings}
              />
            }
          />
        </VStack>
      )}
    </VStack>
  );
}
