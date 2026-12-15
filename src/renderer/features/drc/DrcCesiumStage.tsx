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
  type AircraftOpticalProfile,
  computeCameraIntrinsics,
  interpolatePoseAt,
  type TelemetryPoseSample,
} from "@shared/protocol";
import * as Cesium from "cesium";
import { Crosshair, Eye, Globe2, LocateFixed, Navigation, Video } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CesiumVideoProjector, type FrustumFootprintGeometry } from "./cesiumVideoProjection";
import type { CesiumCameraMode, CesiumFusionConfig } from "./fusionConfig";

// 确保 Cesium Workers / Assets / ThirdParty 在 dev (http://) 与 prod (file://) 下均可准确加载
const CESIUM_BASE = new URL("./cesiumStatic/", window.location.href).href;
(window as unknown as { CESIUM_BASE_URL?: string }).CESIUM_BASE_URL = CESIUM_BASE;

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
}

const MAX_POSE_HISTORY_MS = 4000;
const MAX_TRAIL_POINTS = 600;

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
}: DrcCesiumStageProps) {
  const containerRef = useRef<HTMLElement>(null);
  const viewerRef = useRef<Cesium.Viewer | null>(null);
  const projectorRef = useRef<CesiumVideoProjector | null>(null);
  const osmTilesetRef = useRef<Cesium.Cesium3DTileset | null>(null);
  const customTilesetRef = useRef<Cesium.Cesium3DTileset | null>(null);

  const poseHistoryRef = useRef<TelemetryPoseSample[]>([]);
  const trailPositionsRef = useRef<Cesium.Cartesian3[]>([]);
  const lastTrailLatLonRef = useRef<{ lat: number; lon: number; h: number } | null>(null);
  const footprintRef = useRef<FrustumFootprintGeometry | null>(null);
  const dronePosRef = useRef<Cesium.Cartesian3 | null>(null);
  const laserTargetPosRef = useRef<Cesium.Cartesian3 | null>(null);
  const hasFlownInitiallyRef = useRef(false);

  const videoElementRef = useRef<HTMLVideoElement | null>(videoElement);
  videoElementRef.current = videoElement;
  const configRef = useRef(config);
  configRef.current = config;
  const profileRef = useRef(opticalProfile);
  profileRef.current = opticalProfile;
  const activeLensRef = useRef(activeLens);
  activeLensRef.current = activeLens;
  const irZoomRef = useRef(irZoomFactor);
  irZoomRef.current = irZoomFactor;
  const dockLocRef = useRef(dockLocation);
  dockLocRef.current = dockLocation;

  const [tokenDraft, setTokenDraft] = useState(config.ionToken);
  const [viewerError, setViewerError] = useState<string | null>(null);
  const [tilesetStatus, setTilesetStatus] = useState<string | null>(null);
  const [projectionState, setProjectionState] = useState<{
    active: boolean;
    hfovDeg: number;
    vfovDeg: number;
    lensLabel: string;
  }>({
    active: false,
    hfovDeg: 70,
    vfovDeg: 55,
    lensLabel: opticalProfile.wide.equivFocalMm
      ? `广角 ${opticalProfile.wide.equivFocalMm}mm`
      : "广角",
  });

  useEffect(() => {
    setTokenDraft(config.ionToken);
  }, [config.ionToken]);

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
    }
  }, [livePose]);

  // 同步激光测距目标点
  useEffect(() => {
    if (laserTarget && isValidCoord(laserTarget.lat, laserTarget.lon)) {
      laserTargetPosRef.current = Cesium.Cartesian3.fromDegrees(
        laserTarget.lon,
        laserTarget.lat,
        (laserTarget.alt ?? dockLocation?.height ?? 0) + config.heightOffsetM,
      );
    } else {
      laserTargetPosRef.current = null;
    }
  }, [config.heightOffsetM, dockLocation?.height, laserTarget]);

  const trimmedToken = config.ionToken.trim();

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
        msaaSamples: 2,
      });
    } catch (err) {
      setViewerError(err instanceof Error ? err.message : "Cesium 三维引擎初始化失败");
      return;
    }

    viewer.scene.globe.depthTestAgainstTerrain = true;
    viewer.scene.backgroundColor = Cesium.Color.fromCssColorString("#060a10");
    if (viewer.scene.skyAtmosphere) {
      viewer.scene.skyAtmosphere.show = true;
    }
    viewerRef.current = viewer;

    const projector = new CesiumVideoProjector(viewer);
    projector.setConfig({
      enabled: configRef.current.projectionEnabled,
      opacity: configRef.current.opacity,
      showBorder: configRef.current.showFrustum,
      cullBackface: configRef.current.cullBackface,
    });
    projectorRef.current = projector;

    // 1. 机场 H 锚点标记
    viewer.entities.add({
      id: "lumidock_home_dock",
      position: new Cesium.CallbackPositionProperty(() => {
        const loc = dockLocRef.current;
        if (!loc || !isValidCoord(loc.lat, loc.lon)) return undefined;
        return Cesium.Cartesian3.fromDegrees(
          loc.lon,
          loc.lat,
          loc.height + configRef.current.heightOffsetM,
        );
      }, false),
      point: {
        pixelSize: 10,
        color: Cesium.Color.fromCssColorString("#38bdf8"),
        outlineColor: Cesium.Color.WHITE,
        outlineWidth: 2,
        disableDepthTestDistance: Number.POSITIVE_INFINITY,
      },
      label: {
        text: "H 机场",
        font: "600 11px sans-serif",
        fillColor: Cesium.Color.WHITE,
        outlineColor: Cesium.Color.BLACK,
        outlineWidth: 3,
        style: Cesium.LabelStyle.FILL_AND_OUTLINE,
        pixelOffset: new Cesium.Cartesian2(0, -18),
        disableDepthTestDistance: Number.POSITIVE_INFINITY,
      },
    });

    // 2. 飞行器 3D 位置标记
    viewer.entities.add({
      id: "lumidock_aircraft",
      position: new Cesium.CallbackPositionProperty(() => dronePosRef.current ?? undefined, false),
      point: {
        pixelSize: 11,
        color: Cesium.Color.fromCssColorString("#10b981"),
        outlineColor: Cesium.Color.WHITE,
        outlineWidth: 2,
        disableDepthTestDistance: Number.POSITIVE_INFINITY,
      },
      label: {
        text: new Cesium.CallbackProperty(() => profileRef.current.label, false),
        font: "600 11px sans-serif",
        fillColor: Cesium.Color.fromCssColorString("#a7f3d0"),
        outlineColor: Cesium.Color.BLACK,
        outlineWidth: 3,
        style: Cesium.LabelStyle.FILL_AND_OUTLINE,
        pixelOffset: new Cesium.Cartesian2(0, -18),
        disableDepthTestDistance: Number.POSITIVE_INFINITY,
      },
    });

    // 3. 3D 航迹线
    viewer.entities.add({
      id: "lumidock_trail",
      show: true,
      polyline: {
        positions: new Cesium.CallbackProperty(
          () => (configRef.current.showTrail ? trailPositionsRef.current : []),
          false,
        ),
        width: 2.5,
        material: Cesium.Color.fromCssColorString("#f59e0b").withAlpha(0.85),
      },
    });

    // 4. 相机视锥 4 条棱边射线 + 地面足迹闭环线框
    const frustumRayColor = Cesium.Color.fromCssColorString("#38bdf8").withAlpha(0.75);
    for (let i = 0; i < 4; i++) {
      viewer.entities.add({
        id: `lumidock_frustum_ray_${i}`,
        polyline: {
          positions: new Cesium.CallbackProperty(() => {
            if (!configRef.current.showFrustum || !footprintRef.current) return [];
            return [footprintRef.current.origin, footprintRef.current.corners[i]!];
          }, false),
          width: 1.5,
          material: frustumRayColor,
        },
      });
    }

    viewer.entities.add({
      id: "lumidock_frustum_footprint",
      polyline: {
        positions: new Cesium.CallbackProperty(() => {
          if (!configRef.current.showFrustum || !footprintRef.current) return [];
          const [c0, c1, c2, c3] = footprintRef.current.corners;
          return [c0, c1, c2, c3, c0];
        }, false),
        width: 2,
        material: Cesium.Color.fromCssColorString("#22d3ee").withAlpha(0.9),
      },
    });

    // 5. 激光测距光束与落点（M4D/M4TD/M5TD）
    viewer.entities.add({
      id: "lumidock_laser_ray",
      polyline: {
        positions: new Cesium.CallbackProperty(() => {
          if (!dronePosRef.current || !laserTargetPosRef.current) return [];
          return [dronePosRef.current, laserTargetPosRef.current];
        }, false),
        width: 1.5,
        material: new Cesium.PolylineDashMaterialProperty({
          color: Cesium.Color.fromCssColorString("#f43f5e").withAlpha(0.85),
          dashLength: 10,
        }),
      },
    });

    viewer.entities.add({
      id: "lumidock_laser_target",
      position: new Cesium.CallbackPositionProperty(
        () => laserTargetPosRef.current ?? undefined,
        false,
      ),
      point: {
        pixelSize: 8,
        color: Cesium.Color.fromCssColorString("#f43f5e"),
        outlineColor: Cesium.Color.WHITE,
        outlineWidth: 1.5,
        disableDepthTestDistance: Number.POSITIVE_INFINITY,
      },
    });

    // 6. 异步加载 Cesium OSM 3D Buildings
    if (config.enableOsmBuildings) {
      void Cesium.createOsmBuildingsAsync()
        .then((tileset) => {
          if (cancelled || viewer.isDestroyed()) return;
          viewer.scene.primitives.add(tileset);
          osmTilesetRef.current = tileset;
        })
        .catch(() => {
          /* OSM Buildings 加载失败不影响主影像与地形 */
        });
    }

    // 7. 可选加载用户自有 Cesium Ion 3D Tiles 倾斜摄影模型
    const customAssetId = Number(config.customTilesetAssetId.trim());
    if (Number.isInteger(customAssetId) && customAssetId > 0) {
      setTilesetStatus(`正在加载 Ion 3D Tiles #${customAssetId}…`);
      void Cesium.Cesium3DTileset.fromIonAssetId(customAssetId)
        .then((tileset) => {
          if (cancelled || viewer.isDestroyed()) return;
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

    // 8. 每帧 preRender 驱动高精度视频投影与视角联动
    let lastHudSyncAt = 0;
    const removePreRender = viewer.scene.preRender.addEventListener(() => {
      if (cancelled || viewer.isDestroyed()) return;
      const cfg = configRef.current;
      const proj = projectorRef.current;
      if (!proj) return;

      proj.setConfig({
        enabled: cfg.projectionEnabled,
        opacity: cfg.opacity,
        showBorder: cfg.showFrustum,
        cullBackface: cfg.cullBackface,
      });

      // 按图传时延偏移在遥测历史队列中插值出与当前视频帧时间对齐的位姿
      const sampled = interpolatePoseAt(poseHistoryRef.current, Date.now() - cfg.videoDelayMs);

      if (!sampled) {
        dronePosRef.current = null;
        footprintRef.current = null;
        proj.update(null, null);

        // 尚无飞行器坐标时，若有机场坐标则先自动定位到机场上空
        if (!hasFlownInitiallyRef.current && dockLocRef.current) {
          const d = dockLocRef.current;
          if (isValidCoord(d.lat, d.lon)) {
            hasFlownInitiallyRef.current = true;
            viewer.camera.setView({
              destination: Cesium.Cartesian3.fromDegrees(d.lon, d.lat - 0.0022, d.height + 240),
              orientation: {
                heading: Cesium.Math.toRadians(0),
                pitch: Cesium.Math.toRadians(-42),
                roll: 0,
              },
            });
          }
        }
        return;
      }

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
      const droneCartesian = Cesium.Cartesian3.fromDegrees(
        sampled.longitude,
        sampled.latitude,
        calibratedHeight,
      );
      dronePosRef.current = droneCartesian;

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
          farMeters: 3500,
        },
        videoEl,
      );
      footprintRef.current = footprint;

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
        const target = footprint?.centerHit ?? droneCartesian;
        const offset = new Cesium.HeadingPitchRange(
          Cesium.Math.toRadians(sampled.gimbalYawDeg),
          Cesium.Math.toRadians(-42),
          Math.max(160, calibratedHeight * 1.4),
        );
        viewer.camera.lookAt(target, offset);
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
          if (
            prev.active === isVideoReady &&
            prev.hfovDeg === nextHfov &&
            prev.vfovDeg === nextVfov &&
            prev.lensLabel === intrinsics.activeLensLabel
          ) {
            return prev;
          }
          return {
            active: isVideoReady,
            hfovDeg: nextHfov,
            vfovDeg: nextVfov,
            lensLabel: intrinsics.activeLensLabel,
          };
        });
      }
    });

    return () => {
      cancelled = true;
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
      { id: "free", label: "自由视角" },
      { id: "follow", label: "跟随目标" },
      { id: "fpv", label: "机载视角" },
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

      {/* 顶部左上轻量悬浮条：光学内参实时读数 + 投影状态 */}
      <HStack
        align="center"
        gap={2}
        paddingInline={2}
        paddingBlock={1}
        className="pointer-events-auto absolute top-14 left-3 z-20 rounded-lg border border-white/15 bg-black/65 backdrop-blur-md"
      >
        <Icon
          icon={projectionState.active && config.projectionEnabled ? Video : Globe2}
          size="sm"
          color={projectionState.active && config.projectionEnabled ? "accent" : "secondary"}
        />
        <Text type="supporting" weight="medium" className="font-mono text-white/90">
          {opticalProfile.label} · {projectionState.lensLabel} · FOV{" "}
          {projectionState.hfovDeg.toFixed(1)}°×
          {projectionState.vfovDeg.toFixed(1)}°
        </Text>
        <Badge
          label={
            !config.projectionEnabled
              ? "投影已关"
              : projectionState.active
                ? `融合中 · ${config.videoDelayMs}ms`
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

      {/* 顶部右上轻量视角切换胶囊 */}
      <HStack
        align="center"
        gap={1}
        padding={1}
        className="pointer-events-auto absolute top-14 right-3 z-20 rounded-lg border border-white/15 bg-black/65 backdrop-blur-md"
      >
        {cameraModes.map((mode) => (
          <Button
            key={mode.id}
            size="sm"
            variant={config.cameraMode === mode.id ? "primary" : "ghost"}
            icon={
              <Icon
                icon={mode.id === "fpv" ? Eye : mode.id === "follow" ? Navigation : Crosshair}
                size="sm"
              />
            }
            label={mode.label}
            onClick={() => onUpdateConfig({ cameraMode: mode.id })}
          />
        ))}
        <Button
          size="sm"
          variant="ghost"
          icon={<Icon icon={LocateFixed} size="sm" />}
          label="定位"
          onClick={handleLocateTarget}
        />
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
