import { Badge } from "@astryxdesign/core/Badge";
import { Button } from "@astryxdesign/core/Button";
import { Divider } from "@astryxdesign/core/Divider";
import { Icon } from "@astryxdesign/core/Icon";
import { IconButton } from "@astryxdesign/core/IconButton";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { HStack, VStack } from "@astryxdesign/core/Stack";
import { StatusDot } from "@astryxdesign/core/StatusDot";
import { Text } from "@astryxdesign/core/Text";
import type { WorkMode } from "@shared/ipc";
import {
  AIRCRAFT_MODE_MAP,
  buildCameraAimPayload,
  buildCameraFocalLengthPayload,
  buildCameraModeSwitchPayload,
  buildCameraScreenDragPayload,
  buildDrcModeEnterPayload,
  buildDrcModeExitPayload,
  buildDrcServicePayload,
  buildDrcSetFlyingMaxSpeedPayload,
  buildDroneEmergencyStopPayload,
  buildFlightAuthorityGrabPayload,
  buildFlyToPointPayload,
  buildGimbalResetPayload,
  buildLiveCameraChangePayload,
  buildLiveLensChangePayload,
  buildLiveSetQualityPayload,
  buildLiveStartPushPayload,
  buildLiveStopPushPayload,
  buildPayloadAuthorityGrabPayload,
  buildReturnHomeCancelPayload,
  buildReturnHomePayload,
  buildSuggestedVideoId,
  buildTakeoffToPointPayload,
  type DrcControlMode,
  type DrcFlyToParams,
  type DrcModeEnterParams,
  type DrcSensitivityPreset,
  type DrcTakeoffParams,
  deriveDrcBrokerFromCloud,
  deriveFlightPhase,
  evaluatePreFlightCheck,
  extractCandidatePayloads,
  type MonitoredAircraft,
  resolveOpticalProfile,
  type TelemetryPoseSample,
} from "@shared/protocol";
import {
  ArrowDown,
  Camera,
  Circle,
  CircleDot,
  Crosshair,
  FolderOpen,
  Gamepad2,
  Globe2,
  Home,
  KeyRound,
  Link2,
  Lock,
  LockOpen,
  Maximize2,
  Minus,
  Navigation,
  Octagon,
  RadioTower,
  ScrollText,
  Settings2,
  ShieldAlert,
  ShieldCheck,
  Signal,
  Square,
  Upload,
  Video,
  X,
} from "lucide-react";
import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useSearchParams } from "react-router-dom";
import {
  DrcEnterDialog,
  DrcFlyToDialog,
  DrcLiveConfigDialog,
  DrcTakeoffDialog,
} from "@/features/drc/DrcDialogs";
import {
  FlightInstrumentCluster,
  TacticalRadarCard,
  VirtualJoystickPad,
} from "@/features/drc/DrcHudWidgets";
import { DrcLogConsole } from "@/features/drc/DrcLogConsole";
import { type DrcDrawerTab, DrcSettingsDrawer } from "@/features/drc/DrcSettingsDrawer";
import {
  type DrcStreamConfig,
  DrcVideoStage,
  type StreamConnectionState,
} from "@/features/drc/DrcVideoStage";
import {
  type CesiumFusionConfig,
  type DrcStageMode,
  loadCesiumFusionConfig,
  saveCesiumFusionConfig,
} from "@/features/drc/fusionConfig";
import {
  formatRecordingBytes,
  formatRecordingDuration,
  useCockpitRecorder,
} from "@/features/drc/useCockpitRecorder";
import { useDrcFlightLoop } from "@/features/drc/useDrcFlightLoop";
import { useBeforeDeadline } from "@/hooks/useBeforeDeadline";
import { useWindowState } from "@/hooks/useWindowState";

const DrcCesiumStage = lazy(() =>
  import("@/features/drc/DrcCesiumStage").then((m) => ({ default: m.DrcCesiumStage })),
);

import { useCloudStore } from "@/stores/cloudStore";
import { useDeviceStore } from "@/stores/deviceStore";
import { type DrcTrailPoint, useDrcStore } from "@/stores/drcStore";

const EMPTY_TRAIL: DrcTrailPoint[] = [];
const ZOOM_MIN_FACTOR = 1;
const ZOOM_MAX_VISIBLE = 112;
const ZOOM_MAX_IR = 20;
const WHEEL_ZOOM_THROTTLE_MS = 100;

function streamStorageKey(dockSn: string): string {
  return `lumi_drc_stream_v1_${dockSn}`;
}

function loadSavedStreamConfig(dockSn: string, defaultVideoId: string): DrcStreamConfig {
  try {
    const raw = localStorage.getItem(streamStorageKey(dockSn));
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<DrcStreamConfig>;
      return {
        protocolMode: parsed.protocolMode ?? "zlm-webrtc",
        pushUrl: parsed.pushUrl ?? "",
        pushUrlType: typeof parsed.pushUrlType === "number" ? parsed.pushUrlType : 1,
        playUrl: parsed.playUrl ?? "",
        videoId: parsed.videoId || defaultVideoId,
        videoQuality: typeof parsed.videoQuality === "number" ? parsed.videoQuality : 2,
      };
    }
  } catch {
    /* ignore storage corruption */
  }
  return {
    protocolMode: "zlm-webrtc",
    pushUrl: "",
    pushUrlType: 1,
    playUrl: "",
    videoId: defaultVideoId,
    videoQuality: 2,
  };
}

export const DrcStationView = () => {
  const [searchParams] = useSearchParams();
  const dockSn = searchParams.get("dockSn") ?? "--";
  const dockName = searchParams.get("dockName") ?? dockSn;
  const aircraftSnParam = searchParams.get("aircraftSn") ?? undefined;

  const clouds = useCloudStore((s) => s.clouds);
  const activeCloudId = useCloudStore((s) => s.activeCloudId);
  const mqttStatus = useCloudStore((s) => s.mqttStatus);
  const workMode = useCloudStore((s) => s.workMode);
  const setWorkMode = useCloudStore((s) => s.setWorkMode);

  // 弹窗状态（提前声明，便于关闭态跳过 HMS 订阅与起飞前体检计算）
  const [showEnterDialog, setShowEnterDialog] = useState(false);
  const [showLiveDialog, setShowLiveDialog] = useState(false);
  const [showTakeoffDialog, setShowTakeoffDialog] = useState(false);
  const [showFlyToDialog, setShowFlyToDialog] = useState(false);

  const dock = useDeviceStore((s) =>
    activeCloudId ? (s.docksByCloud[activeCloudId]?.[dockSn] ?? null) : null,
  );
  const hmsMap = useDeviceStore((s) =>
    showTakeoffDialog && activeCloudId ? (s.hmsByCloud[activeCloudId] ?? null) : null,
  );

  const windowDockTitle = dock?.name || dockName;
  useEffect(() => {
    document.title = `LumiDock · ${windowDockTitle}`;
  }, [windowDockTitle]);

  const activeCloud = useMemo(
    () => clouds.find((c) => c.id === activeCloudId) ?? null,
    [activeCloudId, clouds],
  );

  const aircraft: MonitoredAircraft | null = dock?.aircraft ?? null;
  const effectiveAircraftSn = aircraft?.sn ?? aircraftSnParam ?? "";
  const gatewaySn = dock?.gatewaySn ?? dockSn;
  const drcTopic = `thing/product/${gatewaySn}/drc/down`;
  const servicesTopic = `thing/product/${gatewaySn}/services`;

  const drcSession = useDrcStore((s) => s.sessionsByGateway[gatewaySn] ?? null);
  const setDrcModePhase = useDrcStore((s) => s.setDrcModePhase);
  const pushLocalLog = useDrcStore((s) => s.pushLocalLog);
  const clearTrail = useDrcStore((s) => s.clearTrail);
  const clearLogs = useDrcStore((s) => s.clearLogs);

  const isMqttConnected = mqttStatus.state === "connected";
  const canPublish = workMode !== "observer";
  const isDrcActive = drcSession?.drcMode === "active" || dock?.drc_state === 2;

  const payloadOptions = useMemo(() => extractCandidatePayloads(dock, aircraft), [aircraft, dock]);
  const [selectedPayload, setSelectedPayload] = useState(
    () => payloadOptions[0]?.value ?? "99-0-0",
  );
  if (payloadOptions[0] && !payloadOptions.some((item) => item.value === selectedPayload)) {
    setSelectedPayload(payloadOptions[0].value);
  }

  const defaultVideoId = useMemo(
    () => buildSuggestedVideoId(effectiveAircraftSn || dockSn, selectedPayload, "normal-0"),
    [dockSn, effectiveAircraftSn, selectedPayload],
  );
  const [streamConfig, setStreamConfig] = useState<DrcStreamConfig>(() =>
    loadSavedStreamConfig(dockSn, defaultVideoId),
  );
  const [draftStreamConfig, setDraftStreamConfig] = useState<DrcStreamConfig>(() =>
    loadSavedStreamConfig(dockSn, defaultVideoId),
  );
  const [streamReconnectToken, setStreamReconnectToken] = useState(0);
  const [streamState, setStreamState] = useState<StreamConnectionState>("idle");
  const [autoRetryUntil, setAutoRetryUntil] = useState<number | null>(null);
  const lastStreamWakeRef = useRef<number | null>(null);
  const wasAirborneRef = useRef(false);

  // 相机 / 飞控交互状态
  const [selectedLens, setSelectedLens] = useState<"wide" | "zoom" | "ir">("wide");
  const [cameraMode, setCameraMode] = useState<"photo" | "video">("photo");
  const [gimbalLocked, setGimbalLocked] = useState(false);
  const [zoomFactor, setZoomFactor] = useState<number>(1);
  const wheelZoomTimerRef = useRef<number | null>(null);
  const lastZoomDispatchAtRef = useRef<number>(0);
  const pendingZoomRef = useRef<{ zoom: number; cameraType: "zoom" | "ir" } | null>(null);
  const zoomFactorRef = useRef<number>(1);
  useLayoutEffect(() => {
    zoomFactorRef.current = zoomFactor;
  });

  const [isRecording, setIsRecording] = useState(false);
  const [rthRequested, setRthRequested] = useState(false);
  const [controlMode, setControlMode] = useState<DrcControlMode>("stick_control");
  const [sensitivity, setSensitivity] = useState<DrcSensitivityPreset>("standard");
  const [drcMaxSpeed, setDrcMaxSpeed] = useState<string>("12");
  const [keyboardEnabled, setKeyboardEnabled] = useState(true);

  // 极简桌面覆盖控制：抽屉与虚拟摇杆默认收起，保证 100% 画面沉浸感
  const [stageMode, setStageMode] = useState<DrcStageMode>("video");
  const [liveVideoEl, setLiveVideoEl] = useState<HTMLVideoElement | null>(null);
  const lastFittedRatioRef = useRef<number | null>(null);
  const [fusionConfig, setFusionConfig] = useState<CesiumFusionConfig>(() =>
    loadCesiumFusionConfig(),
  );
  const updateFusionConfig = useCallback((patch: Partial<CesiumFusionConfig>) => {
    setFusionConfig((prev) => {
      const next = { ...prev, ...patch };
      saveCesiumFusionConfig(next);
      return next;
    });
  }, []);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<DrcDrawerTab>("flight");
  const [logConsoleOpen, setLogConsoleOpen] = useState(false);
  const [showVirtualSticks, setShowVirtualSticks] = useState(false);
  const { hasNativeWindowControls } = window.commands;
  const { maximized, fullScreen } = useWindowState();
  const reserveTrafficLightSpace = hasNativeWindowControls && !fullScreen;
  const isWindowExpanded = maximized || fullScreen;
  const [coverWhenMaximized, setCoverWhenMaximized] = useState(false);
  const [toast, setToast] = useState<{
    id: string;
    variant: "info" | "success" | "warning" | "error";
    text: string;
  } | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const [enterParams, setEnterParams] = useState<DrcModeEnterParams>(() => ({
    mqtt_broker: deriveDrcBrokerFromCloud(activeCloud, gatewaySn),
    osd_frequency: 10,
    hsi_frequency: 1,
  }));

  const { height: dockHeight, latitude: dockLatitude, longitude: dockLongitude } = dock ?? {};
  const buildDefaultTakeoffParams = useCallback((): DrcTakeoffParams => {
    const baseHeight =
      typeof dockHeight === "number" && dockHeight > 0 ? Math.round(dockHeight + 60) : 100;
    return {
      target_latitude: dockLatitude ?? 0,
      target_longitude: dockLongitude ?? 0,
      target_height: baseHeight,
      security_takeoff_height: 50,
      rth_mode: 1,
      rth_altitude: 80,
      rc_lost_action: 2,
      commander_mode_lost_action: 1,
      commander_flight_mode: 1,
      commander_flight_height: 60,
      max_speed: 10,
      flight_safety_advance_check: true,
    };
  }, [dockHeight, dockLatitude, dockLongitude]);

  const [takeoffParams, setTakeoffParams] = useState<DrcTakeoffParams>(() =>
    buildDefaultTakeoffParams(),
  );

  const [flyToParams, setFlyToParams] = useState<DrcFlyToParams>(() => ({
    latitude: aircraft?.latitude ?? dock?.latitude ?? 0,
    longitude: aircraft?.longitude ?? dock?.longitude ?? 0,
    height: typeof aircraft?.height === "number" ? Math.round(aircraft.height) : 100,
    max_speed: 8,
  }));

  const preflightReport = useMemo(() => {
    if (!showTakeoffDialog || !dock) return null;
    const hmsList = hmsMap
      ? Object.values(hmsMap).filter(
          (item) =>
            item.deviceSn === dock.sn ||
            item.gatewaySn === dock.gatewaySn ||
            (dock.aircraft?.sn ? item.deviceSn === dock.aircraft.sn : false),
        )
      : [];
    return evaluatePreFlightCheck(dock, hmsList);
  }, [dock, hmsMap, showTakeoffDialog]);

  // 将最新一条 DRC 日志自动映射为顶部 3 秒轻量 Toast（无需常驻日志墙）
  const latestLog = drcSession?.logs[0] ?? null;
  const lastToastIdRef = useRef<string | null>(null);
  useEffect(() => {
    if (!latestLog || latestLog.id === lastToastIdRef.current) return;
    lastToastIdRef.current = latestLog.id;
    setToast({ id: latestLog.id, variant: latestLog.level, text: latestLog.text });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToast((curr) => (curr?.id === latestLog.id ? null : curr));
    }, 3200);
  }, [latestLog]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (wheelZoomTimerRef.current) window.clearTimeout(wheelZoomTimerRef.current);
    };
  }, []);

  const publish = useCallback(
    async (topic: string, payload: Record<string, unknown>, logLabel?: string) => {
      if (!canPublish) {
        pushLocalLog(gatewaySn, "warning", "当前处于只读模式，已拦截指令下发");
        return false;
      }
      const res = await window.commands.mqttPublish(topic, JSON.stringify(payload));
      if (!res.ok) {
        pushLocalLog(gatewaySn, "error", `下发失败：${res.error ?? "未知错误"}`);
        return false;
      }
      if (logLabel) {
        pushLocalLog(gatewaySn, "info", logLabel);
      }
      return true;
    },
    [canPublish, gatewaySn, pushLocalLog],
  );

  const handleEmergencyBrake = useCallback(() => {
    void publish(drcTopic, buildDroneEmergencyStopPayload(), "已触发紧急刹停悬停");
  }, [drcTopic, publish]);

  const flightLoop = useDrcFlightLoop({
    drcTopic,
    isDrcActive,
    canPublish,
    isMqttConnected,
    controlMode,
    sensitivity,
    keyboardEnabled,
    onPublish: (topic, payload) => {
      void window.commands.mqttPublish(topic, JSON.stringify(payload));
    },
    onEmergencyBrake: handleEmergencyBrake,
    onSafetyCutoff: (reason) => {
      pushLocalLog(gatewaySn, "warning", reason);
    },
  });

  const cockpitRecorder = useCockpitRecorder({
    onLog: (level, text) => {
      pushLocalLog(gatewaySn, level, text);
    },
  });

  const handleToggleCockpitRecording = useCallback(() => {
    if (cockpitRecorder.isRecording) {
      cockpitRecorder.stopRecording();
    } else {
      void cockpitRecorder.startRecording(dockName || dockSn);
    }
  }, [cockpitRecorder, dockName, dockSn]);

  const openDrawer = (targetTab: DrcDrawerTab) => {
    setLogConsoleOpen(false);
    if (drawerOpen && drawerTab === targetTab) {
      setDrawerOpen(false);
    } else {
      setDrawerTab(targetTab);
      setDrawerOpen(true);
    }
  };

  const toggleLogConsole = () => {
    setDrawerOpen(false);
    setLogConsoleOpen((open) => !open);
  };

  const openEnterDialog = () => {
    setEnterParams((prev) => ({
      ...prev,
      mqtt_broker: {
        ...deriveDrcBrokerFromCloud(activeCloud, gatewaySn),
        address:
          prev.mqtt_broker.address && prev.mqtt_broker.address !== "127.0.0.1:1883"
            ? prev.mqtt_broker.address
            : deriveDrcBrokerFromCloud(activeCloud, gatewaySn).address,
      },
    }));
    setShowEnterDialog(true);
  };

  const openLiveDialog = useCallback(() => {
    setDraftStreamConfig(streamConfig);
    setShowLiveDialog(true);
  }, [streamConfig]);

  const saveStreamConfig = (next: DrcStreamConfig) => {
    setStreamConfig(next);
    try {
      localStorage.setItem(streamStorageKey(dockSn), JSON.stringify(next));
    } catch {
      /* ignore quota */
    }
    setStreamReconnectToken((t) => t + 1);
  };

  const handleConfirmDrcEnter = async () => {
    setDrcModePhase(gatewaySn, "entering");
    const ok = await publish(
      servicesTopic,
      buildDrcModeEnterPayload(enterParams),
      `请求进入 DRC (${enterParams.mqtt_broker.address})`,
    );
    if (!ok) setDrcModePhase(gatewaySn, "error");
    setShowEnterDialog(false);
  };

  const handleDrcExit = async () => {
    setDrcModePhase(gatewaySn, "exiting");
    await publish(servicesTopic, buildDrcModeExitPayload(), "请求退出指令飞行");
  };

  const handleGrabFlightAuth = () => {
    void publish(servicesTopic, buildFlightAuthorityGrabPayload(), "请求抢占飞行控制权");
  };

  const handleGrabPayloadAuth = () => {
    void publish(
      servicesTopic,
      buildPayloadAuthorityGrabPayload(selectedPayload),
      `请求抢占负载控制权 (${selectedPayload})`,
    );
  };

  const handleStartLivePush = () => {
    if (!streamConfig.pushUrl.trim() || !streamConfig.videoId.trim()) {
      openLiveDialog();
      return;
    }
    void publish(
      servicesTopic,
      buildLiveStartPushPayload({
        urlType: streamConfig.pushUrlType,
        url: streamConfig.pushUrl,
        videoId: streamConfig.videoId,
        videoQuality: streamConfig.videoQuality,
      }),
      `下发开始推流 (${streamConfig.videoId})`,
    );
  };

  const handleStopLivePush = () => {
    void publish(
      servicesTopic,
      buildLiveStopPushPayload(streamConfig.videoId || defaultVideoId),
      "下发停止推流",
    );
  };

  const handleSwitchLens = (lens: "wide" | "zoom" | "ir") => {
    setSelectedLens(lens);
    void publish(
      servicesTopic,
      buildLiveLensChangePayload(lens, {
        payloadIndex: selectedPayload,
        videoId: streamConfig.videoId || defaultVideoId,
      }),
      `切换镜头 (${lens})`,
    );
  };

  const handleAimPoint = useCallback(
    (x: number, y: number) => {
      void publish(
        servicesTopic,
        buildCameraAimPayload({
          payloadIndex: selectedPayload,
          cameraType: selectedLens,
          locked: gimbalLocked,
          x,
          y,
        }),
        `指点云台 (${(x * 100).toFixed(0)}%, ${(y * 100).toFixed(0)}%)`,
      );
    },
    [gimbalLocked, publish, selectedLens, selectedPayload, servicesTopic],
  );

  const handleScreenDrag = useCallback(
    (pitchSpeed: number, yawSpeed: number) => {
      void publish(
        servicesTopic,
        buildCameraScreenDragPayload({
          payloadIndex: selectedPayload,
          locked: gimbalLocked,
          pitchSpeed,
          yawSpeed,
        }),
      );
    },
    [gimbalLocked, publish, selectedPayload, servicesTopic],
  );

  const dispatchZoom = useCallback(
    (nextZoom: number, cameraType: "zoom" | "ir") => {
      lastZoomDispatchAtRef.current = Date.now();
      pendingZoomRef.current = null;
      void publish(
        servicesTopic,
        buildCameraFocalLengthPayload({
          payloadIndex: selectedPayload,
          cameraType,
          zoomFactor: nextZoom,
        }),
        `变焦 ${nextZoom}x`,
      );
    },
    [publish, selectedPayload, servicesTopic],
  );

  const handleWheelZoom = useCallback(
    (direction: 1 | -1) => {
      const cameraType: "zoom" | "ir" = selectedLens === "ir" ? "ir" : "zoom";
      const maxZoom = cameraType === "ir" ? ZOOM_MAX_IR : ZOOM_MAX_VISIBLE;
      const curr = Math.round(zoomFactorRef.current);
      const nextZoom = Math.max(ZOOM_MIN_FACTOR, Math.min(maxZoom, curr + direction));
      if (nextZoom === curr) return;

      zoomFactorRef.current = nextZoom;
      setZoomFactor(nextZoom);

      const elapsed = Date.now() - lastZoomDispatchAtRef.current;
      if (elapsed >= WHEEL_ZOOM_THROTTLE_MS) {
        if (wheelZoomTimerRef.current) {
          window.clearTimeout(wheelZoomTimerRef.current);
          wheelZoomTimerRef.current = null;
        }
        dispatchZoom(nextZoom, cameraType);
      } else {
        pendingZoomRef.current = { zoom: nextZoom, cameraType };
        if (!wheelZoomTimerRef.current) {
          wheelZoomTimerRef.current = window.setTimeout(() => {
            wheelZoomTimerRef.current = null;
            const pending = pendingZoomRef.current;
            if (pending) {
              dispatchZoom(pending.zoom, pending.cameraType);
            }
          }, WHEEL_ZOOM_THROTTLE_MS - elapsed);
        }
      }
    },
    [dispatchZoom, selectedLens],
  );

  // 合并高频 DRC OSD 与常规 OSD
  const drcOsd = drcSession?.osd ?? null;
  const heading = drcOsd?.attitudeHead ?? aircraft?.attitude_head ?? 0;
  const roll = aircraft?.attitude_roll ?? 0;
  const pitch = aircraft?.attitude_pitch ?? 0;
  const lat = drcOsd?.latitude ?? aircraft?.latitude ?? null;
  const lon = drcOsd?.longitude ?? aircraft?.longitude ?? null;
  const relHeight = drcOsd?.elevation ?? aircraft?.elevation ?? null;
  const aslHeight = drcOsd?.height ?? aircraft?.height ?? null;
  const ultrasonicHeight = drcOsd?.ultrasonicHeight ?? aircraft?.ultrasonic_height ?? null;
  const hSpeed = drcOsd?.horizontalSpeed ?? aircraft?.horizontal_speed ?? 0;
  const vSpeed = drcOsd?.verticalSpeed ?? aircraft?.vertical_speed ?? 0;
  const gimbalPitch = drcOsd?.gimbalPitch ?? aircraft?.gimbal_pitch ?? null;
  const homeDistance = drcOsd?.homeDistance ?? aircraft?.home_distance ?? null;
  const windSpeed =
    drcOsd?.windSpeed != null
      ? drcOsd.windSpeed / 10
      : (aircraft?.wind_speed ?? dock?.wind_speed ?? null);
  const batteryPct = aircraft?.battery?.capacity_percent ?? null;
  const rttMs = drcSession?.heartbeat.rttMs ?? null;
  const sdrDelayMs = drcSession?.delay?.sdrCmdDelayMs ?? null;

  // 基于实时遥测（mode_code + 相对高度 + 在舱态）判定在空与返航状态，精确约束左侧起飞/指点/返航按钮
  const flightPhase = deriveFlightPhase(dock, aircraft, relHeight);
  const isAirborne = flightPhase.isAirborne;
  const isReturningHome = flightPhase.isReturning || (rthRequested && isAirborne);
  const aircraftModeLabel =
    typeof aircraft?.mode_code === "number"
      ? (AIRCRAFT_MODE_MAP[aircraft.mode_code] ?? null)
      : null;

  if (!isAirborne && rthRequested) setRthRequested(false);

  // 起飞指令成功（services_reply result=0 / takeoff_to_point_progress）、推流成功或检测到刚起飞离舱时，
  // 若当前画面未在播放且已配置拉流地址，自动开启 90 秒周期重连窗口，待飞机开机推流后立即出画
  const lastStreamWakeAt = drcSession?.lastStreamWakeAt ?? null;
  useEffect(() => {
    const wakeTriggered =
      lastStreamWakeAt !== null && lastStreamWakeAt !== lastStreamWakeRef.current;
    const justTookOff = isAirborne && !wasAirborneRef.current;
    wasAirborneRef.current = isAirborne;
    if (wakeTriggered) {
      lastStreamWakeRef.current = lastStreamWakeAt;
    }

    if (
      (wakeTriggered || justTookOff) &&
      streamConfig.playUrl.trim() &&
      streamState !== "playing"
    ) {
      setAutoRetryUntil(Date.now() + 90_000);
      setStreamReconnectToken((t) => t + 1);
    }
  }, [isAirborne, lastStreamWakeAt, streamConfig.playUrl, streamState]);

  // 自动匹配当前机场/飞行器光学规格（Dock 2 M3D/M3TD · Dock 3 M4D/M4TD · Dock 4 M5TD）
  const opticalProfile = useMemo(
    () => resolveOpticalProfile(dock, aircraft, selectedPayload),
    [aircraft, dock, selectedPayload],
  );

  const dockLocation = useMemo(() => {
    if (typeof dockLatitude !== "number" || typeof dockLongitude !== "number") return null;
    if (Math.abs(dockLatitude) < 0.0001 && Math.abs(dockLongitude) < 0.0001) return null;
    return {
      lat: dockLatitude,
      lon: dockLongitude,
      height: typeof dockHeight === "number" ? dockHeight : 0,
    };
  }, [dockHeight, dockLatitude, dockLongitude]);

  const effectiveZoomFactor = aircraft?.zoom_factor ?? zoomFactor;
  const effectiveIrZoomFactor =
    aircraft?.ir_zoom_factor ?? (selectedLens === "ir" ? zoomFactor : 1);

  // 单一遥测源优先：DRC 10Hz osd_info_push 活跃时严格只以其时间戳驱动位姿队列，
  // 防止 2Hz 常规 aircraft/osd 电池等无关字段交替打断导致“台阶式”抖动。
  const poseIsRecent = useBeforeDeadline(drcOsd ? drcOsd.updatedAt + 2000 : null);
  const hasFreshDrcPose = Boolean(
    drcOsd &&
    drcOsd.latitude !== null &&
    drcOsd.longitude !== null &&
    (Math.abs(drcOsd.latitude) > 0.0001 || Math.abs(drcOsd.longitude) > 0.0001) &&
    poseIsRecent,
  );

  const livePose: TelemetryPoseSample | null = useMemo(() => {
    if (hasFreshDrcPose && drcOsd && drcOsd.latitude !== null && drcOsd.longitude !== null) {
      const height =
        drcOsd.height ??
        aslHeight ??
        (dockLocation
          ? dockLocation.height + (drcOsd.elevation ?? relHeight ?? 0)
          : (relHeight ?? 0));
      return {
        timestamp: drcOsd.updatedAt,
        latitude: drcOsd.latitude,
        longitude: drcOsd.longitude,
        height,
        headingDeg: drcOsd.attitudeHead ?? heading,
        gimbalYawDeg: drcOsd.gimbalYaw ?? aircraft?.gimbal_yaw ?? drcOsd.attitudeHead ?? heading,
        gimbalPitchDeg: drcOsd.gimbalPitch ?? aircraft?.gimbal_pitch ?? -45,
        gimbalRollDeg: drcOsd.gimbalRoll ?? aircraft?.gimbal_roll ?? 0,
        zoomFactor: effectiveZoomFactor,
      };
    }

    if (lat === null || lon === null || !aircraft?.lastReport) return null;
    if (Math.abs(lat) < 0.0001 && Math.abs(lon) < 0.0001) return null;
    const height =
      aslHeight ?? (dockLocation ? dockLocation.height + (relHeight ?? 0) : (relHeight ?? 0));
    return {
      timestamp: aircraft.lastReport,
      latitude: lat,
      longitude: lon,
      height,
      headingDeg: heading,
      gimbalYawDeg: aircraft?.gimbal_yaw ?? heading,
      gimbalPitchDeg: aircraft?.gimbal_pitch ?? -45,
      gimbalRollDeg: aircraft?.gimbal_roll ?? 0,
      zoomFactor: effectiveZoomFactor,
    };
  }, [
    aircraft,
    aslHeight,
    dockLocation,
    drcOsd,
    effectiveZoomFactor,
    hasFreshDrcPose,
    heading,
    lat,
    lon,
    relHeight,
  ]);

  const laserTarget = useMemo(() => {
    if (
      (aircraft?.measure_target_error_state != null && aircraft.measure_target_error_state !== 0) ||
      aircraft?.measure_target_distance == null ||
      aircraft.measure_target_distance <= 1 ||
      typeof aircraft?.measure_target_latitude !== "number" ||
      typeof aircraft?.measure_target_longitude !== "number"
    ) {
      return null;
    }
    return {
      lat: aircraft.measure_target_latitude,
      lon: aircraft.measure_target_longitude,
      alt: aircraft.measure_target_altitude ?? null,
      distance: aircraft.measure_target_distance,
    };
  }, [aircraft]);

  const handleVideoDimensions = useCallback(
    (w: number, h: number) => {
      if (w <= 0 || h <= 0) return;
      const ratio = w / h;
      const prev = lastFittedRatioRef.current;
      // 仅在首次起流或镜头画幅比例实际变化（如 16:9 ↔ 4:3）时自适应一次窗口，切换 Tab 永不晃动窗口
      if (stageMode === "video" && (prev === null || Math.abs(prev - ratio) > 0.02)) {
        lastFittedRatioRef.current = ratio;
        void window.commands.windowFitAspectRatio(w, h);
      }
    },
    [stageMode],
  );

  const handleStreamStateChange = useCallback((nextState: StreamConnectionState) => {
    setStreamState(nextState);
    if (nextState === "playing") setAutoRetryUntil(null);
  }, []);

  const handleClearTrail = useCallback(() => {
    clearTrail(gatewaySn);
  }, [clearTrail, gatewaySn]);

  const handleClearLogs = useCallback(() => {
    clearLogs(gatewaySn);
  }, [clearLogs, gatewaySn]);

  return (
    <VStack width="100vw" height="100vh" className="relative overflow-hidden select-none bg-black">
      {/* 1. 主舞台画布：纯图传 / 三维视频融合 / 左右分屏（DrcVideoStage 常驻挂载不中断 WebRTC） */}
      <HStack width="100%" height="100%" className="absolute inset-0 z-0">
        <VStack
          className={
            stageMode === "video"
              ? "relative h-full w-full"
              : stageMode === "split"
                ? "relative h-full w-1/2 border-r border-white/10"
                : "pointer-events-none absolute top-0 left-0 h-px w-px overflow-hidden opacity-0"
          }
        >
          <DrcVideoStage
            playUrl={streamConfig.playUrl}
            protocolMode={streamConfig.protocolMode}
            reconnectToken={streamReconnectToken}
            autoRetryUntil={autoRetryUntil}
            aimEnabled={canPublish && isMqttConnected && stageMode !== "fusion3d"}
            zoomFactor={zoomFactor}
            videoFit={isWindowExpanded && coverWhenMaximized ? "cover" : "contain"}
            onAimPoint={handleAimPoint}
            onScreenDrag={handleScreenDrag}
            onWheelZoom={handleWheelZoom}
            onVideoDimensions={handleVideoDimensions}
            onVideoElementChange={setLiveVideoEl}
            onStateChange={handleStreamStateChange}
            onOpenStreamConfig={openLiveDialog}
          />
        </VStack>

        {stageMode !== "video" && (
          <VStack
            className={
              stageMode === "fusion3d" ? "relative h-full w-full" : "relative h-full w-1/2"
            }
          >
            <Suspense
              fallback={
                <VStack
                  width="100%"
                  height="100%"
                  align="center"
                  justify="center"
                  gap={2}
                  className="bg-black"
                >
                  <Icon icon={Globe2} size="lg" color="accent" />
                  <Text type="supporting" color="secondary">
                    正在初始化三维实景地球…
                  </Text>
                </VStack>
              }
            >
              <DrcCesiumStage
                videoElement={liveVideoEl}
                dockLocation={dockLocation}
                livePose={livePose}
                laserTarget={laserTarget}
                opticalProfile={opticalProfile}
                activeLens={selectedLens}
                irZoomFactor={effectiveIrZoomFactor}
                config={fusionConfig}
                onUpdateConfig={updateFusionConfig}
                onOpenFusionSettings={() => openDrawer("fusion")}
                onWheelZoom={canPublish && isMqttConnected ? handleWheelZoom : undefined}
                propellerState={
                  flightPhase.isAirborne
                    ? "flight"
                    : aircraft?.mode_code === 1 || aircraft?.mode_code === 2
                      ? "idle"
                      : "stopped"
                }
              />
            </Suspense>
          </VStack>
        )}
      </HStack>

      {/* 2. 顶部极细半透明遥测带（42px，DJI Pilot 2 招牌顶部状态栏） */}
      <HStack
        width="100%"
        height={42}
        align="center"
        justify="between"
        paddingInlineStart={reserveTrafficLightSpace ? undefined : 3}
        paddingInlineEnd={3}
        gap={3}
        className={`title-bar absolute top-0 left-0 right-0 z-30 border-b border-white/10 bg-black/70 backdrop-blur-md ${reserveTrafficLightSpace ? "ps-20" : ""}`}
      >
        {/* 左：设备名 + DRC 链路胶囊（flex-1 保持居中锁位；外层不加 no-drag，留白区域可正常拖拽窗口） */}
        <HStack align="center" gap={2} className="min-w-0 flex-1">
          <Icon icon={RadioTower} size="sm" color="accent" />
          <Text weight="semibold" className="whitespace-nowrap">
            {dockName}
          </Text>
          <HStack align="center" width={96} className="shrink-0 tabular-nums">
            <Badge
              variant={
                isDrcActive
                  ? "success"
                  : drcSession?.drcMode === "entering"
                    ? "info"
                    : drcSession?.drcMode === "error"
                      ? "error"
                      : "neutral"
              }
              label={
                isDrcActive
                  ? rttMs !== null
                    ? `DRC · ${rttMs}ms`
                    : "DRC 在线"
                  : drcSession?.drcMode === "entering"
                    ? "DRC 建链中…"
                    : "未建链"
              }
            />
          </HStack>
          {!isDrcActive && canPublish && isMqttConnected && (
            <HStack align="center" gap={1.5} className="no-drag shrink-0">
              <Button
                size="sm"
                variant="secondary"
                icon={<Icon icon={KeyRound} size="xsm" />}
                label="抢权"
                onClick={handleGrabFlightAuth}
              />
              <Button
                size="sm"
                variant="primary"
                icon={<Icon icon={Link2} size="xsm" />}
                label="进入 DRC"
                onClick={openEnterDialog}
              />
            </HStack>
          )}
          {isDrcActive && flightLoop.sendHz > 0 && (
            <HStack align="center" className="shrink-0 tabular-nums">
              <Badge variant="info" label={`${flightLoop.sendHz} Hz`} />
            </HStack>
          )}
          {aircraftModeLabel && (
            <Badge variant={isReturningHome ? "warning" : "neutral"} label={aircraftModeLabel} />
          )}
        </HStack>

        {/* 中：纯图传 / 三维融合 / 左右分屏模式切换（两侧等宽 flex-1，始终严格居中不动） */}
        <HStack align="center" className="no-drag shrink-0">
          <SegmentedControl
            size="sm"
            label="主画面视图模式"
            value={stageMode}
            onChange={(val) => {
              if (val === "video" || val === "fusion3d" || val === "split") {
                setStageMode(val);
              }
            }}
          >
            <SegmentedControlItem value="video" label="纯图传" />
            <SegmentedControlItem value="fusion3d" label="三维融合" />
            <SegmentedControlItem value="split" label="分屏" />
          </SegmentedControl>
        </HStack>

        {/* 右：精简航空状态条（外层 flex-1 保留左侧留白可拖拽，仅交互控件区域标记 no-drag） */}
        <HStack align="center" justify="end" className="min-w-0 flex-1">
          <HStack align="center" gap={2} className="no-drag">
            {cockpitRecorder.isRecording && (
              <HStack
                align="center"
                gap={1.5}
                paddingInline={2}
                paddingBlock={0.5}
                className="rounded-full border border-red-500/40 bg-red-500/15"
              >
                <StatusDot variant="error" label="正在录屏" />
                <Text
                  type="supporting"
                  weight="semibold"
                  hasTabularNumbers
                  className="font-mono text-red-400"
                >
                  REC {formatRecordingDuration(cockpitRecorder.elapsedSec)}
                </Text>
              </HStack>
            )}

            <Button
              size="sm"
              variant={canPublish ? "secondary" : "destructive"}
              icon={<Icon icon={canPublish ? ShieldCheck : ShieldAlert} size="xsm" />}
              label={canPublish ? "主动调试" : "只读锁定"}
              onClick={() => {
                const next: WorkMode = canPublish ? "observer" : "active";
                void setWorkMode(next);
              }}
            />

            <HStack align="center" gap={1.5}>
              <StatusDot
                variant={isMqttConnected ? "success" : "error"}
                label={isMqttConnected ? "在线" : "断开"}
              />
              <Icon icon={Signal} size="xsm" color="success" />
              <Text type="supporting" color="secondary" hasTabularNumbers>
                {sdrDelayMs !== null ? `${sdrDelayMs}ms` : isMqttConnected ? "4G" : "离线"}
              </Text>
            </HStack>

            {(() => {
              // 优先显示飞行器 RTK 状态；飞行器在舱关机未上报时回退显示机场自身 RTK 搜星状态
              // DJI Cloud API position_state.is_fixed: 0未开始 1收敛中 2收敛成功 3收敛失败
              const posState = aircraft?.position_state ?? dock?.position_state ?? null;
              const rtkFixed = posState?.is_fixed === 2 || posState?.quality === 10;
              const rtkVariant =
                posState == null
                  ? "neutral"
                  : rtkFixed
                    ? "success"
                    : posState.is_fixed === 3
                      ? "error"
                      : "warning";
              const rtkCount = posState?.rtk_number ?? posState?.gps_number ?? null;
              const rtkLabel =
                rtkCount == null
                  ? "RTK --"
                  : rtkFixed
                    ? `RTK ${rtkCount}`
                    : posState?.is_fixed === 1
                      ? `RTK ${rtkCount} 收敛中`
                      : `RTK ${rtkCount}`;
              return <Badge variant={rtkVariant} label={rtkLabel} />;
            })()}

            <Badge
              variant={
                batteryPct === null
                  ? "neutral"
                  : batteryPct <= 20
                    ? "error"
                    : batteryPct <= 35
                      ? "warning"
                      : "success"
              }
              label={`⚡ ${batteryPct ?? "--"}%`}
            />

            {!hasNativeWindowControls && (
              <>
                <Divider orientation="vertical" />

                <HStack align="center" gap={0.5}>
                  <IconButton
                    label="最小化"
                    variant="ghost"
                    size="sm"
                    icon={<Icon icon={Minus} size="sm" />}
                    onClick={() => void window.commands.windowMinimize()}
                  />
                  <IconButton
                    label="最大化"
                    variant="ghost"
                    size="sm"
                    icon={<Icon icon={Square} size="xsm" />}
                    onClick={() => void window.commands.windowMaximize()}
                  />
                  <IconButton
                    label="关闭"
                    variant="ghost"
                    size="sm"
                    icon={<Icon icon={X} size="sm" />}
                    onClick={() => void window.commands.windowClose()}
                  />
                </HStack>
              </>
            )}
          </HStack>
        </HStack>
      </HStack>

      {/* 3. 顶部居中瞬态提示带（仅在告警/安全护栏/指令回执时出现，平时 0 遮挡） */}
      {(flightLoop.safetyNotice || drcSession?.lastInvalidNotice || toast) && (
        <VStack
          align="center"
          gap={1.5}
          className="absolute top-14 left-1/2 -translate-x-1/2 z-30 pointer-events-none"
        >
          {flightLoop.safetyNotice && (
            <HStack
              align="center"
              gap={2}
              paddingInline={3}
              paddingBlock={1.5}
              className="pointer-events-auto rounded-full border border-white/15 bg-black/80 backdrop-blur-md shadow-lg"
            >
              <Icon icon={ShieldCheck} size="sm" color="warning" />
              <Text type="supporting" weight="medium">
                {flightLoop.safetyNotice}
              </Text>
              <IconButton
                size="sm"
                variant="ghost"
                label="关闭提示"
                icon={<Icon icon={X} size="xsm" />}
                onClick={flightLoop.clearSafetyNotice}
              />
            </HStack>
          )}
          {!flightLoop.safetyNotice && toast && (
            <HStack
              align="center"
              gap={1.5}
              paddingInline={3}
              paddingBlock={1}
              className="rounded-full border border-white/15 bg-black/75 backdrop-blur-md shadow-lg"
            >
              <StatusDot
                variant={
                  toast.variant === "error"
                    ? "error"
                    : toast.variant === "warning"
                      ? "warning"
                      : toast.variant === "success"
                        ? "success"
                        : "neutral"
                }
                label={toast.variant}
              />
              <Text type="supporting">{toast.text}</Text>
            </HStack>
          )}
        </VStack>
      )}

      {/* 4. 左侧悬浮飞行动作列（DJI RC Plus 左侧高频 4 键，随在空/返航状态实时互锁） */}
      <VStack
        gap={1.5}
        padding={1.5}
        className="absolute left-4 top-1/2 -translate-y-1/2 z-20 rounded-2xl border border-white/10 bg-black/65 backdrop-blur-md shadow-lg"
      >
        <Button
          size="sm"
          variant={isAirborne ? "secondary" : "primary"}
          width="100%"
          icon={<Icon icon={Upload} size="xsm" />}
          label={isAirborne ? "已起飞" : "起飞"}
          isDisabled={!canPublish || !isMqttConnected || isAirborne}
          onClick={() => {
            setTakeoffParams(buildDefaultTakeoffParams());
            setShowTakeoffDialog(true);
          }}
        />
        <Button
          size="sm"
          variant="secondary"
          width="100%"
          icon={<Icon icon={Navigation} size="xsm" />}
          label="指点"
          isDisabled={!canPublish || !isMqttConnected || !isAirborne}
          onClick={() => {
            setFlyToParams({
              latitude: lat ?? dock?.latitude ?? 0,
              longitude: lon ?? dock?.longitude ?? 0,
              height: aslHeight !== null ? Math.round(aslHeight) : 100,
              max_speed: 8,
            });
            setShowFlyToDialog(true);
          }}
        />
        <Button
          size="sm"
          variant={isReturningHome ? "destructive" : "secondary"}
          width="100%"
          icon={<Icon icon={Home} size="xsm" />}
          label={isReturningHome ? "取消" : "返航"}
          isDisabled={!canPublish || !isMqttConnected || !isAirborne}
          onClick={() => {
            if (isReturningHome) {
              void publish(servicesTopic, buildReturnHomeCancelPayload(), "请求取消返航");
              setRthRequested(false);
            } else {
              void publish(servicesTopic, buildReturnHomePayload(), "请求一键返航");
              setRthRequested(true);
            }
          }}
        />
        <Divider />
        <Button
          size="sm"
          variant="destructive"
          width="100%"
          icon={<Icon icon={Octagon} size="xsm" />}
          label="急停"
          isDisabled={!canPublish || !isMqttConnected}
          onClick={handleEmergencyBrake}
        />
      </VStack>

      {/* 5. 右侧悬浮大疆风格相机与云台控制柱 */}
      <VStack
        gap={2}
        padding={2}
        align="center"
        className="absolute right-4 top-1/2 -translate-y-1/2 z-20 rounded-2xl border border-white/10 bg-black/65 backdrop-blur-md shadow-lg"
      >
        {/* 镜头一键切换（广角 / 变焦 / 红外） */}
        <VStack gap={1} width="100%">
          {(
            [
              ["wide", "广角"],
              ["zoom", "变焦"],
              ["ir", "红外"],
            ] as const
          ).map(([lens, label]) => (
            <Button
              key={lens}
              size="sm"
              variant={selectedLens === lens ? "primary" : "ghost"}
              width="100%"
              label={label}
              isDisabled={!canPublish || !isMqttConnected}
              onClick={() => handleSwitchLens(lens)}
            />
          ))}
        </VStack>

        <Divider />

        {/* 当前倍率显示（Shift + 滚轮 ±1x 调节，点击复位 1x） */}
        <Button
          size="sm"
          variant="secondary"
          width="100%"
          label={`${zoomFactor}x`}
          isDisabled={!canPublish || !isMqttConnected}
          onClick={() => {
            if (zoomFactor === 1) return;
            zoomFactorRef.current = 1;
            setZoomFactor(1);
            dispatchZoom(1, selectedLens === "ir" ? "ir" : "zoom");
          }}
        />

        <Divider />

        {/* 拍照 / 录像模式切换 + 主快门键 */}
        <HStack gap={1}>
          <IconButton
            size="sm"
            variant={cameraMode === "photo" ? "primary" : "ghost"}
            label="拍照模式"
            icon={<Icon icon={Camera} size="xsm" />}
            isDisabled={!canPublish || !isMqttConnected}
            onClick={() => {
              setCameraMode("photo");
              void publish(
                servicesTopic,
                buildCameraModeSwitchPayload(selectedPayload, 0),
                "切换拍照模式",
              );
            }}
          />
          <IconButton
            size="sm"
            variant={cameraMode === "video" ? "primary" : "ghost"}
            label="录像模式"
            icon={<Icon icon={Video} size="xsm" />}
            isDisabled={!canPublish || !isMqttConnected}
            onClick={() => {
              setCameraMode("video");
              void publish(
                servicesTopic,
                buildCameraModeSwitchPayload(selectedPayload, 1),
                "切换录像模式",
              );
            }}
          />
        </HStack>

        {cameraMode === "photo" ? (
          <Button
            size="md"
            variant="primary"
            width="100%"
            icon={<Icon icon={Camera} size="sm" />}
            label="拍照"
            isDisabled={!canPublish || !isMqttConnected}
            onClick={() =>
              void publish(
                servicesTopic,
                buildDrcServicePayload("camera_photo_take", { payload_index: selectedPayload }),
                "触发拍照",
              )
            }
          />
        ) : (
          <Button
            size="md"
            variant={isRecording ? "destructive" : "primary"}
            width="100%"
            icon={<Icon icon={isRecording ? Square : Circle} size="sm" />}
            label={isRecording ? "停止" : "录像"}
            isDisabled={!canPublish || !isMqttConnected}
            onClick={() => {
              const method = isRecording ? "camera_recording_stop" : "camera_recording_start";
              void publish(
                servicesTopic,
                buildDrcServicePayload(method, { payload_index: selectedPayload }),
                isRecording ? "停止录像" : "开始录像",
              );
              setIsRecording((prev) => !prev);
            }}
          />
        )}

        <Divider />

        {/* 云台高频动作：图标 + 文字直出，与下方自由/锁头风格统一 */}
        <VStack gap={1} width="100%">
          <Button
            size="sm"
            variant="ghost"
            width="100%"
            icon={<Icon icon={Crosshair} size="xsm" />}
            label="回中"
            isDisabled={!canPublish || !isMqttConnected}
            onClick={() =>
              void publish(servicesTopic, buildGimbalResetPayload(selectedPayload, 0), "云台回中")
            }
          />
          <Button
            size="sm"
            variant="ghost"
            width="100%"
            icon={<Icon icon={ArrowDown} size="xsm" />}
            label="朝下"
            isDisabled={!canPublish || !isMqttConnected}
            onClick={() =>
              void publish(servicesTopic, buildGimbalResetPayload(selectedPayload, 1), "云台朝下")
            }
          />
        </VStack>
        <Button
          size="sm"
          variant={gimbalLocked ? "primary" : "ghost"}
          width="100%"
          icon={<Icon icon={gimbalLocked ? Lock : LockOpen} size="xsm" />}
          label={gimbalLocked ? "锁头" : "自由"}
          onClick={() => setGimbalLocked((prev) => !prev)}
        />
      </VStack>

      {/* 6. 左下角：DJI 迷你悬浮雷达（纯三维融合模式下隐藏，避免与三维地球重叠） */}
      {stageMode !== "fusion3d" && (
        <VStack className="absolute left-4 bottom-4 z-20">
          <TacticalRadarCard
            homeLat={dock?.latitude ?? null}
            homeLon={dock?.longitude ?? null}
            droneLat={lat}
            droneLon={lon}
            headingDeg={heading}
            trail={drcSession?.trail ?? EMPTY_TRAIL}
            hsi={drcSession?.hsi ?? null}
            onClearTrail={handleClearTrail}
          />
        </VStack>
      )}

      {/* 7. 底部居中：按需虚拟双摇杆 + 紧凑 PFD 主飞行仪表盘 */}
      <VStack align="center" gap={2} className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20">
        {/* 实时按键捕获指示（仅在按下飞控按键时显示） */}
        {flightLoop.activeKeys.length > 0 && (
          <HStack
            gap={1}
            paddingInline={3}
            paddingBlock={1}
            className="rounded-full border border-white/15 bg-black/70 backdrop-blur-md"
          >
            {flightLoop.activeKeys.map((code) => (
              <Badge
                key={code}
                variant="info"
                label={code.replace(/^Key/, "").replace(/^Arrow/, "")}
              />
            ))}
          </HStack>
        )}

        <HStack align="end" gap={2}>
          {showVirtualSticks && (
            <VirtualJoystickPad
              title="油门 / 偏航"
              verticalLabel="T"
              horizontalLabel="Y"
              verticalValue={flightLoop.liveStick.throttle}
              horizontalValue={flightLoop.liveStick.yaw}
              isDisabled={!isDrcActive || !canPublish || !isMqttConnected}
              onAxesChange={(x, y) => flightLoop.setVirtualAxes({ yaw: x, throttle: y })}
            />
          )}

          <FlightInstrumentCluster
            roll={roll}
            pitch={pitch}
            heading={heading}
            gimbalPitch={gimbalPitch}
            relHeight={relHeight}
            aslHeight={aslHeight}
            ultrasonicHeight={ultrasonicHeight}
            horizontalSpeed={hSpeed}
            verticalSpeed={vSpeed}
            homeDistance={homeDistance}
            windSpeed={windSpeed}
          />

          {showVirtualSticks && (
            <VirtualJoystickPad
              title="俯仰 / 横滚"
              verticalLabel="P"
              horizontalLabel="R"
              verticalValue={flightLoop.liveStick.pitch}
              horizontalValue={flightLoop.liveStick.roll}
              isDisabled={!isDrcActive || !canPublish || !isMqttConnected}
              onAxesChange={(x, y) => flightLoop.setVirtualAxes({ roll: x, pitch: y })}
            />
          )}
        </HStack>
      </VStack>

      {/* 8. 右下角：极简工具胶囊（满屏填充 / 座舱录屏 / 虚拟摇杆 / 回执日志 / 设置抽屉） */}
      {cockpitRecorder.savedNotice && !drawerOpen && !logConsoleOpen && (
        <HStack
          align="center"
          gap={2}
          paddingInline={3}
          paddingBlock={1.5}
          className="absolute right-4 bottom-16 z-20 rounded-xl border border-white/15 bg-black/80 backdrop-blur-md shadow-xl"
        >
          <StatusDot variant="success" label="已保存" />
          <Text type="supporting" hasTabularNumbers>
            录屏已保存 · {formatRecordingBytes(cockpitRecorder.savedNotice.bytesWritten)}
          </Text>
          <Button
            size="sm"
            variant="secondary"
            icon={<Icon icon={FolderOpen} size="xsm" />}
            label="打开目录"
            onClick={() => void cockpitRecorder.revealLastRecording()}
          />
          <IconButton
            size="sm"
            variant="ghost"
            label="关闭提示"
            icon={<Icon icon={X} size="xsm" />}
            onClick={cockpitRecorder.dismissSavedNotice}
          />
        </HStack>
      )}

      <HStack
        gap={1}
        padding={1.5}
        className="absolute right-4 bottom-4 z-20 rounded-xl border border-white/10 bg-black/65 backdrop-blur-md shadow-lg"
      >
        {isWindowExpanded && stageMode === "video" && (
          <Button
            size="sm"
            variant={coverWhenMaximized ? "primary" : "ghost"}
            icon={<Icon icon={Maximize2} size="xsm" />}
            label={coverWhenMaximized ? "铺满" : "原比例"}
            onClick={() => setCoverWhenMaximized((v) => !v)}
          />
        )}
        <Button
          size="sm"
          variant={cockpitRecorder.isRecording ? "destructive" : "ghost"}
          icon={<Icon icon={cockpitRecorder.isRecording ? Square : CircleDot} size="xsm" />}
          label={
            cockpitRecorder.isRecording
              ? formatRecordingDuration(cockpitRecorder.elapsedSec)
              : "录屏"
          }
          isDisabled={cockpitRecorder.isBusy}
          onClick={handleToggleCockpitRecording}
        />
        <Button
          size="sm"
          variant={showVirtualSticks ? "primary" : "ghost"}
          icon={<Icon icon={Gamepad2} size="xsm" />}
          label="摇杆"
          onClick={() => setShowVirtualSticks((v) => !v)}
        />
        <Button
          size="sm"
          variant={logConsoleOpen ? "primary" : "ghost"}
          icon={<Icon icon={ScrollText} size="xsm" />}
          label="日志"
          onClick={toggleLogConsole}
        />
        <Button
          size="sm"
          variant={drawerOpen ? "primary" : "ghost"}
          icon={<Icon icon={Settings2} size="xsm" />}
          label="设置"
          onClick={() => {
            if (drawerOpen) {
              setDrawerOpen(false);
            } else {
              setLogConsoleOpen(false);
              setDrawerOpen(true);
            }
          }}
        />
      </HStack>

      {/* 9. 独立悬浮飞行回执控制台（右下方轻盈浮窗，不与参数面板混杂） */}
      {logConsoleOpen && (
        <DrcLogConsole
          logs={drcSession?.logs ?? []}
          onClear={handleClearLogs}
          onClose={() => setLogConsoleOpen(false)}
        />
      )}

      {/* 10. 右侧悬浮暗夜座舱设置面板（关闭时不挂载，零高频渲染开销） */}
      {drawerOpen && (
        <DrcSettingsDrawer
          isOpen={drawerOpen}
          initialTab={drawerTab}
          onClose={() => setDrawerOpen(false)}
          canPublish={canPublish}
          isMqttConnected={isMqttConnected}
          isDrcActive={isDrcActive}
          drcSession={drcSession}
          sendHz={flightLoop.sendHz}
          controlMode={controlMode}
          onChangeControlMode={setControlMode}
          sensitivity={sensitivity}
          onChangeSensitivity={setSensitivity}
          drcMaxSpeed={drcMaxSpeed}
          onChangeDrcMaxSpeed={(v) => {
            setDrcMaxSpeed(v);
            void publish(
              drcTopic,
              buildDrcSetFlyingMaxSpeedPayload(Number(v)),
              `设置最大飞行速度 ${v} m/s`,
            );
          }}
          keyboardEnabled={keyboardEnabled}
          onChangeKeyboardEnabled={setKeyboardEnabled}
          gamepadName={flightLoop.gamepadName}
          onGrabFlightAuth={handleGrabFlightAuth}
          onOpenDrcEnter={openEnterDialog}
          onDrcExit={() => void handleDrcExit()}
          payloadOptions={payloadOptions}
          selectedPayload={selectedPayload}
          onChangePayload={setSelectedPayload}
          onGrabPayloadAuth={handleGrabPayloadAuth}
          streamQuality={streamConfig.videoQuality}
          onChangeStreamQuality={(quality) => {
            saveStreamConfig({ ...streamConfig, videoQuality: quality });
            void publish(
              servicesTopic,
              buildLiveSetQualityPayload(streamConfig.videoId || defaultVideoId, quality),
              `设置清晰度 (${quality})`,
            );
          }}
          onOpenStreamConfig={openLiveDialog}
          onStartLivePush={handleStartLivePush}
          onStopLivePush={handleStopLivePush}
          onSwitchDockFpv={(pos) =>
            void publish(
              servicesTopic,
              buildLiveCameraChangePayload(`${dockSn}/165-0-7/normal-0`, pos),
              pos === 0 ? "切换机场舱内 FPV" : "切换机场舱外 FPV",
            )
          }
          fusionConfig={fusionConfig}
          onUpdateFusionConfig={updateFusionConfig}
          opticalProfile={opticalProfile}
          recordResolution={cockpitRecorder.resolution}
          onChangeRecordResolution={cockpitRecorder.setResolution}
          recordIncludeAudio={cockpitRecorder.includeAudio}
          onChangeRecordIncludeAudio={cockpitRecorder.setIncludeAudio}
          isCockpitRecording={cockpitRecorder.isRecording || cockpitRecorder.isBusy}
          lastRecordingFileName={cockpitRecorder.lastSaved?.fileName ?? null}
          onRevealLastRecording={() => void cockpitRecorder.revealLastRecording()}
        />
      )}

      {/* 10. 标准弹窗组（仅在打开时挂载，避免 4 套表单弹窗随高频遥测持续重建 Fiber） */}
      {showEnterDialog && (
        <DrcEnterDialog
          isOpen={showEnterDialog}
          params={enterParams}
          setParams={setEnterParams}
          onConfirm={() => void handleConfirmDrcEnter()}
          onOpenChange={setShowEnterDialog}
        />
      )}

      {showLiveDialog && (
        <DrcLiveConfigDialog
          isOpen={showLiveDialog}
          config={draftStreamConfig}
          setConfig={setDraftStreamConfig}
          canPublish={canPublish && isMqttConnected}
          onSaveAndPlay={() => {
            saveStreamConfig(draftStreamConfig);
            setShowLiveDialog(false);
          }}
          onStartPushAndPlay={() => {
            saveStreamConfig(draftStreamConfig);
            void publish(
              servicesTopic,
              buildLiveStartPushPayload({
                urlType: draftStreamConfig.pushUrlType,
                url: draftStreamConfig.pushUrl,
                videoId: draftStreamConfig.videoId,
                videoQuality: draftStreamConfig.videoQuality,
              }),
              `下发开始推流 (${draftStreamConfig.videoId})`,
            );
            setShowLiveDialog(false);
          }}
          onOpenChange={setShowLiveDialog}
        />
      )}

      {showTakeoffDialog && (
        <DrcTakeoffDialog
          isOpen={showTakeoffDialog}
          params={takeoffParams}
          setParams={setTakeoffParams}
          preflight={preflightReport}
          onConfirm={() => {
            void publish(
              servicesTopic,
              buildTakeoffToPointPayload(takeoffParams),
              `下发一键起飞 (安全高 ${takeoffParams.security_takeoff_height}m)`,
            );
            setShowTakeoffDialog(false);
          }}
          onOpenChange={setShowTakeoffDialog}
        />
      )}

      {showFlyToDialog && (
        <DrcFlyToDialog
          isOpen={showFlyToDialog}
          params={flyToParams}
          setParams={setFlyToParams}
          onConfirm={() => {
            void publish(
              servicesTopic,
              buildFlyToPointPayload(flyToParams),
              `下发指点飞行 (${flyToParams.latitude.toFixed(5)}, ${flyToParams.longitude.toFixed(5)})`,
            );
            setShowFlyToDialog(false);
          }}
          onOpenChange={setShowFlyToDialog}
        />
      )}
    </VStack>
  );
};
