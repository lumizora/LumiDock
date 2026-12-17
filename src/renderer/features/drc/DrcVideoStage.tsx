import { Badge } from "@astryxdesign/core/Badge";
import { Button } from "@astryxdesign/core/Button";
import { Icon } from "@astryxdesign/core/Icon";
import { HStack, VStack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import { RefreshCw, Settings2, VideoOff } from "lucide-react";
import { memo, useCallback, useEffect, useRef, useState } from "react";

export type StreamProtocolMode = "zlm-webrtc" | "whep" | "direct";

export interface DrcStreamConfig {
  protocolMode: StreamProtocolMode;
  /** 下发给机场 live_start_push 的推流目标地址（RTMP / WHIP / Agora / GB28181） */
  pushUrl: string;
  /** 推流协议类型：0=Agora, 1=RTMP, 3=GB28181, 4=WebRTC(WHIP) */
  pushUrlType: number;
  /** 播放器拉流地址（ZLMediaKit WebRTC / 标准 WHEP / HTTP-FLV / HLS） */
  playUrl: string;
  /** DJI video_id：{sn}/{camera_index}/{video_index} */
  videoId: string;
  /** 清晰度：0自适应 1流畅 2标清 3高清 4超清 */
  videoQuality: number;
}

export type StreamConnectionState = "idle" | "connecting" | "playing" | "error";

interface DrcVideoStageProps {
  playUrl: string;
  protocolMode: StreamProtocolMode;
  reconnectToken: number;
  /** 若当前时间早于该截止时间戳且拉流处于 error 状态，每 3 秒自动静默重试直到画面恢复 */
  autoRetryUntil?: number | null;
  aimEnabled: boolean;
  zoomFactor?: number;
  videoFit?: "contain" | "cover";
  onAimPoint: (x: number, y: number) => void;
  onScreenDrag?: (pitchSpeed: number, yawSpeed: number) => void;
  onWheelZoom?: (direction: 1 | -1) => void;
  onVideoDimensions?: (width: number, height: number) => void;
  /** 将底层 live HTMLVideoElement 暴露给三维视频融合层，避免切换视图时断流重连 */
  onVideoElementChange?: (video: HTMLVideoElement | null) => void;
  onOpenStreamConfig: () => void;
  onStateChange?: (state: StreamConnectionState, resolution: string | null, error?: string) => void;
}

const DRAG_ACTIVATION_PX = 8;
const DRAG_FULL_RADIUS_PX = 160;
const DRAG_BASE_MAX_DEG_PER_SEC = 35;
const DRAG_SEND_INTERVAL_MS = 180;

/**
 * 将用户粘贴的流媒体信令地址规范化为浏览器 fetch 可请求的 http(s) URL。
 * 兼容 ZLMediaKit / SRS 常见的 `webrtc://`、`webrtcs://`、`//host` 或无协议头格式。
 */
export function normalizeSignalingUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  let candidate = trimmed;
  if (/^webrtcs:\/\//i.test(candidate)) {
    candidate = `https://${candidate.slice("webrtcs://".length)}`;
  } else if (/^webrtc:\/\//i.test(candidate)) {
    candidate = `http://${candidate.slice("webrtc://".length)}`;
  } else if (candidate.startsWith("//")) {
    candidate = `http:${candidate}`;
  } else if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(candidate)) {
    candidate = `http://${candidate}`;
  }

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export const DrcVideoStage = memo(function DrcVideoStage({
  playUrl,
  protocolMode,
  reconnectToken,
  autoRetryUntil = null,
  aimEnabled,
  zoomFactor,
  videoFit = "contain",
  onAimPoint,
  onScreenDrag,
  onWheelZoom,
  onVideoDimensions,
  onVideoElementChange,
  onOpenStreamConfig,
  onStateChange,
}: DrcVideoStageProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const onStateChangeRef = useRef(onStateChange);
  onStateChangeRef.current = onStateChange;
  const onScreenDragRef = useRef(onScreenDrag);
  onScreenDragRef.current = onScreenDrag;
  const onWheelZoomRef = useRef(onWheelZoom);
  onWheelZoomRef.current = onWheelZoom;
  const onVideoDimensionsRef = useRef(onVideoDimensions);
  onVideoDimensionsRef.current = onVideoDimensions;
  const onVideoElementChangeRef = useRef(onVideoElementChange);
  onVideoElementChangeRef.current = onVideoElementChange;
  const lastDimsKeyRef = useRef("");

  useEffect(() => {
    onVideoElementChangeRef.current?.(videoRef.current);
    return () => {
      onVideoElementChangeRef.current?.(null);
    };
  }, []);
  const aimEnabledRef = useRef(aimEnabled);
  aimEnabledRef.current = aimEnabled;
  const zoomFactorRef = useRef(zoomFactor ?? 1);
  zoomFactorRef.current = zoomFactor ?? 1;

  const [state, setState] = useState<StreamConnectionState>("idle");
  const [errorText, setErrorText] = useState<string | null>(null);
  const [aimMarker, setAimMarker] = useState<{
    xPx: number;
    yPx: number;
    viewW: number;
    viewH: number;
    id: number;
  } | null>(null);
  const [dragVisual, setDragVisual] = useState<{
    originX: number;
    originY: number;
    currX: number;
    currY: number;
    viewW: number;
    viewH: number;
    pitchSpeed: number;
    yawSpeed: number;
  } | null>(null);
  const dragSessionRef = useRef<{
    pointerId: number;
    startClientX: number;
    startClientY: number;
    originPxX: number;
    originPxY: number;
    active: boolean;
    pitchSpeed: number;
    yawSpeed: number;
  } | null>(null);
  const dragTimerRef = useRef<number | null>(null);
  const [zoomHudVisible, setZoomHudVisible] = useState(false);
  const zoomHudTimerRef = useRef<number | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  const isAutoRetrying =
    state === "error" &&
    Boolean(playUrl.trim()) &&
    typeof autoRetryUntil === "number" &&
    Date.now() < autoRetryUntil;

  // 起飞指令成功或推流唤醒后，若流尚未就绪（如 stream not found），每 3 秒自动重连直到画面就绪或超期
  useEffect(() => {
    if (
      state !== "error" ||
      !playUrl.trim() ||
      typeof autoRetryUntil !== "number" ||
      Date.now() >= autoRetryUntil
    ) {
      return;
    }
    const timer = window.setTimeout(() => {
      setRetryCount((c) => c + 1);
    }, 3000);
    return () => window.clearTimeout(timer);
  }, [autoRetryUntil, playUrl, retryCount, state]);

  const stopScreenDrag = useCallback(() => {
    if (dragTimerRef.current) {
      window.clearInterval(dragTimerRef.current);
      dragTimerRef.current = null;
    }
    const curr = dragSessionRef.current;
    dragSessionRef.current = null;
    setDragVisual(null);
    if (curr?.active) {
      // 松手/失焦瞬间立即发送 0 速度停止云台继续转动
      onScreenDragRef.current?.(0, 0);
    }
  }, []);

  useEffect(() => {
    const onBlur = () => stopScreenDrag();
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("blur", onBlur);
      stopScreenDrag();
    };
  }, [stopScreenDrag]);

  // 原生 non-passive wheel 监听：统一要求 Shift + 滚轮调节焦距，避免普通滚动误触；
  // 兼容 Windows/Chromium 按住 Shift 滚轮时将垂直滚动映射为 deltaX 的行为
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    let wheelAccum = 0;
    let accumResetTimer: number | null = null;
    const NOTCH_THRESHOLD = 80;

    const handleWheel = (event: WheelEvent) => {
      if (!event.shiftKey || !aimEnabledRef.current || !onWheelZoomRef.current) return;
      const primaryDelta =
        Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
      if (Math.abs(primaryDelta) < 1) return;
      event.preventDefault();

      // 若反向滚动则清零累积量，避免滞后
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
        setZoomHudVisible(true);
        if (zoomHudTimerRef.current) window.clearTimeout(zoomHudTimerRef.current);
        zoomHudTimerRef.current = window.setTimeout(() => {
          setZoomHudVisible(false);
        }, 1400);
      }
    };
    video.addEventListener("wheel", handleWheel, { passive: false });
    return () => {
      video.removeEventListener("wheel", handleWheel);
      if (accumResetTimer) window.clearTimeout(accumResetTimer);
      if (zoomHudTimerRef.current) window.clearTimeout(zoomHudTimerRef.current);
    };
  }, []);

  const reportState = useCallback(
    (next: StreamConnectionState, res: string | null, err?: string) => {
      setState(next);
      setErrorText(err ?? null);
      onStateChangeRef.current?.(next, res, err);
    },
    [],
  );

  useEffect(() => {
    void reconnectToken;
    void retryCount;
    const video = videoRef.current;
    const trimmed = playUrl.trim();
    if (!video || !trimmed) {
      if (video) {
        video.srcObject = null;
        video.removeAttribute("src");
      }
      reportState("idle", null);
      return;
    }

    const normalizedUrl = normalizeSignalingUrl(trimmed);
    if (!normalizedUrl) {
      reportState(
        "error",
        null,
        `拉流地址格式无效（仅支持 http / https / webrtc 协议）：${trimmed}`,
      );
      return;
    }

    let cancelled = false;
    let pc: RTCPeerConnection | null = null;
    const controller = new AbortController();

    const handlePlaying = () => {
      if (cancelled) return;
      const w = video.videoWidth;
      const h = video.videoHeight;
      if (w > 0 && h > 0) {
        const key = `${w}x${h}`;
        if (lastDimsKeyRef.current !== key) {
          lastDimsKeyRef.current = key;
          onVideoDimensionsRef.current?.(w, h);
        }
      }
      reportState("playing", w > 0 && h > 0 ? `${w}×${h}` : null);
    };
    video.addEventListener("playing", handlePlaying);
    video.addEventListener("loadedmetadata", handlePlaying);
    video.addEventListener("resize", handlePlaying);

    const startDirect = async () => {
      reportState("connecting", null);
      video.srcObject = null;
      video.src = normalizedUrl;
      try {
        await video.play();
      } catch (err) {
        if (!cancelled) {
          reportState(
            "error",
            null,
            err instanceof Error ? err.message : "直接拉流播放失败，请检查地址与编码格式",
          );
        }
      }
    };

    const startWebRtc = async () => {
      reportState("connecting", null);
      try {
        pc = new RTCPeerConnection({ iceServers: [] });
        pc.addTransceiver("video", { direction: "recvonly" });
        pc.addTransceiver("audio", { direction: "recvonly" });
        pc.ontrack = (event) => {
          if (cancelled || !videoRef.current) return;
          if (event.streams[0]) {
            videoRef.current.srcObject = event.streams[0];
          } else {
            const stream = new MediaStream([event.track]);
            videoRef.current.srcObject = stream;
          }
          void videoRef.current.play().catch(() => {});
        };
        pc.onconnectionstatechange = () => {
          if (cancelled || !pc) return;
          if (pc.connectionState === "failed" || pc.connectionState === "disconnected") {
            reportState("error", null, `WebRTC 连接状态：${pc.connectionState}`);
          }
        };

        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);

        const response = await fetch(normalizedUrl, {
          method: "POST",
          headers: { "Content-Type": "application/sdp" },
          body: offer.sdp ?? "",
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`信令服务器响应 HTTP ${response.status}`);
        }

        const contentType = response.headers.get("content-type") ?? "";
        let answerSdp = "";
        if (protocolMode === "zlm-webrtc" || contentType.includes("json")) {
          const json = (await response.json()) as {
            code?: number;
            msg?: string;
            sdp?: string;
            type?: RTCSdpType;
          };
          if (typeof json.code === "number" && json.code !== 0) {
            throw new Error(json.msg || `流媒体网关返回错误码 ${json.code}`);
          }
          answerSdp = json.sdp ?? "";
        } else {
          answerSdp = await response.text();
        }

        if (!answerSdp) {
          throw new Error("未收到有效的远端 SDP Answer");
        }
        if (cancelled || !pc) return;
        await pc.setRemoteDescription({ type: "answer", sdp: answerSdp });
      } catch (err) {
        if (cancelled) return;
        reportState("error", null, err instanceof Error ? err.message : String(err));
      }
    };

    if (protocolMode === "direct") {
      void startDirect();
    } else {
      void startWebRtc();
    }

    return () => {
      cancelled = true;
      controller.abort();
      video.removeEventListener("playing", handlePlaying);
      video.removeEventListener("loadedmetadata", handlePlaying);
      video.removeEventListener("resize", handlePlaying);
      pc?.close();
      video.srcObject = null;
    };
  }, [playUrl, protocolMode, reconnectToken, retryCount, reportState]);

  const handleDoubleClick = (event: React.MouseEvent<HTMLVideoElement>) => {
    if (!aimEnabled) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const xPx = Math.max(0, Math.min(rect.width, event.clientX - rect.left));
    const yPx = Math.max(0, Math.min(rect.height, event.clientY - rect.top));
    const x = xPx / rect.width;
    const y = yPx / rect.height;
    const id = Date.now();
    setAimMarker({ xPx, yPx, viewW: rect.width, viewH: rect.height, id });
    onAimPoint(x, y);
    window.setTimeout(() => {
      setAimMarker((curr) => (curr?.id === id ? null : curr));
    }, 1000);
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLVideoElement>) => {
    if (event.button !== 0 || !aimEnabled || !onScreenDragRef.current) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragSessionRef.current = {
      pointerId: event.pointerId,
      startClientX: event.clientX,
      startClientY: event.clientY,
      originPxX: Math.max(0, Math.min(rect.width, event.clientX - rect.left)),
      originPxY: Math.max(0, Math.min(rect.height, event.clientY - rect.top)),
      active: false,
      pitchSpeed: 0,
      yawSpeed: 0,
    };
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLVideoElement>) => {
    const sess = dragSessionRef.current;
    if (!sess || sess.pointerId !== event.pointerId) return;
    const dx = event.clientX - sess.startClientX;
    const dy = event.clientY - sess.startClientY;
    const dist = Math.hypot(dx, dy);
    if (!sess.active && dist < DRAG_ACTIVATION_PX) return;

    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    // 高倍率变焦时自动降低云台角速度，避免长焦下画面剧烈晃动
    const maxDegPerSec = DRAG_BASE_MAX_DEG_PER_SEC / Math.sqrt(Math.max(1, zoomFactorRef.current));
    const normX = Math.max(-1, Math.min(1, dx / DRAG_FULL_RADIUS_PX));
    const normY = Math.max(-1, Math.min(1, -dy / DRAG_FULL_RADIUS_PX));
    const yawSpeed = Math.round(normX * maxDegPerSec * 10) / 10;
    const pitchSpeed = Math.round(normY * maxDegPerSec * 10) / 10;

    sess.pitchSpeed = pitchSpeed;
    sess.yawSpeed = yawSpeed;

    if (!sess.active) {
      sess.active = true;
      onScreenDragRef.current?.(pitchSpeed, yawSpeed);
      dragTimerRef.current = window.setInterval(() => {
        const cur = dragSessionRef.current;
        if (cur?.active) {
          onScreenDragRef.current?.(cur.pitchSpeed, cur.yawSpeed);
        }
      }, DRAG_SEND_INTERVAL_MS);
    }

    setDragVisual({
      originX: sess.originPxX,
      originY: sess.originPxY,
      currX: Math.max(0, Math.min(rect.width, event.clientX - rect.left)),
      currY: Math.max(0, Math.min(rect.height, event.clientY - rect.top)),
      viewW: rect.width,
      viewH: rect.height,
      pitchSpeed,
      yawSpeed,
    });
  };

  const handlePointerUpOrCancel = (event: React.PointerEvent<HTMLVideoElement>) => {
    const sess = dragSessionRef.current;
    if (!sess || sess.pointerId !== event.pointerId) return;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    stopScreenDrag();
  };

  return (
    <VStack width="100%" height="100%" className="relative overflow-hidden bg-black">
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        onDoubleClick={handleDoubleClick}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUpOrCancel}
        onPointerCancel={handlePointerUpOrCancel}
        className={
          dragVisual
            ? `absolute inset-0 size-full ${videoFit === "cover" ? "object-cover" : "object-contain"} z-0 cursor-grabbing touch-none`
            : `absolute inset-0 size-full ${videoFit === "cover" ? "object-cover" : "object-contain"} z-0 cursor-crosshair touch-none`
        }
      >
        <track kind="captions" />
      </video>

      {/* 画面拖动云台矢量摇杆（camera_screen_drag，精密光学仪器风格：纯白细线 + 柔和微阴影 + 航空琥珀高速提示） */}
      {dragVisual &&
        (() => {
          const dx = dragVisual.currX - dragVisual.originX;
          const dy = dragVisual.currY - dragVisual.originY;
          const len = Math.hypot(dx, dy);
          const ux = len > 0.001 ? dx / len : 0;
          const uy = len > 0.001 ? dy / len : 0;
          const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
          const intensity = Math.min(1, len / DRAG_FULL_RADIUS_PX);
          const isFastSlew = intensity > 0.6;
          const accentStroke = isFastSlew ? "#f59e0b" : "rgba(255,255,255,0.92)";
          const startOff = 4.5;
          const endOff = 9;
          const hasStem = len > startOff + endOff + 2;
          const sx = dragVisual.originX + ux * startOff;
          const sy = dragVisual.originY + uy * startOff;
          const ex = dragVisual.currX - ux * endOff;
          const ey = dragVisual.currY - uy * endOff;
          const readoutY =
            dragVisual.originY > dragVisual.viewH - 36
              ? dragVisual.originY - 16
              : dragVisual.originY + 20;
          const readoutX = Math.max(76, Math.min(dragVisual.viewW - 76, dragVisual.originX));
          const pitchText = `${dragVisual.pitchSpeed > 0 ? "+" : ""}${dragVisual.pitchSpeed.toFixed(1)}`;
          const yawText = `${dragVisual.yawSpeed > 0 ? "+" : ""}${dragVisual.yawSpeed.toFixed(1)}`;

          return (
            <svg
              className="absolute inset-0 size-full pointer-events-none z-10"
              viewBox={`0 0 ${dragVisual.viewW} ${dragVisual.viewH}`}
            >
              <title>画面拖动云台方向指示</title>
              <defs>
                <filter id="drc-drag-shadow" x="-30%" y="-30%" width="160%" height="160%">
                  <feDropShadow
                    dx="0"
                    dy="1"
                    stdDeviation="1.4"
                    floodColor="#000000"
                    floodOpacity="0.6"
                  />
                </filter>
                <linearGradient
                  id="drc-drag-stem-grad"
                  gradientUnits="userSpaceOnUse"
                  x1={dragVisual.originX}
                  y1={dragVisual.originY}
                  x2={dragVisual.currX}
                  y2={dragVisual.currY}
                >
                  <stop offset="0%" stopColor="rgba(255,255,255,0.32)" />
                  <stop offset="100%" stopColor={accentStroke} />
                </linearGradient>
              </defs>

              <g filter="url(#drc-drag-shadow)">
                {/* 极细光学矢量引导线 */}
                {hasStem && (
                  <line
                    x1={sx}
                    y1={sy}
                    x2={ex}
                    y2={ey}
                    stroke="url(#drc-drag-stem-grad)"
                    strokeWidth={1.25}
                    strokeLinecap="round"
                  />
                )}

                {/* 起点零点基准环（极克制 8px 镂空微环） */}
                <circle
                  cx={dragVisual.originX}
                  cy={dragVisual.originY}
                  r={4}
                  fill="rgba(0,0,0,0.22)"
                  stroke="rgba(255,255,255,0.88)"
                  strokeWidth={1.25}
                />

                {/* 终点镂空光学细环 + 随方向旋转的速率微弧翼（>60% 行程转为航空琥珀橙） */}
                <g transform={`translate(${dragVisual.currX} ${dragVisual.currY})`}>
                  <circle
                    cx={0}
                    cy={0}
                    r={8.5}
                    fill="none"
                    stroke="rgba(255,255,255,0.92)"
                    strokeWidth={1.25}
                  />
                  {len > 14 && (
                    <g transform={`rotate(${angleDeg})`}>
                      <path
                        d="M 10.2 -7.2 A 12.5 12.5 0 0 1 10.2 7.2"
                        fill="none"
                        stroke={accentStroke}
                        strokeWidth={1.7}
                        strokeLinecap="round"
                      />
                    </g>
                  )}
                </g>

                {/* 随手无框等宽微字读数（视线留在目标区域，不需抬头看顶部） */}
                <text
                  x={readoutX}
                  y={readoutY}
                  textAnchor="middle"
                  fill={isFastSlew ? "#fbbf24" : "rgba(255,255,255,0.86)"}
                  fontSize={10.5}
                  fontWeight={500}
                  fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                >
                  {`P ${pitchText}°/s · Y ${yawText}°/s`}
                </text>
              </g>
            </svg>
          );
        })()}

      {/* 双击指点云台（camera_aim）光电吊舱极简锁焦框（28×28px 纯白细角标 + 翠绿锁定核 + 160ms 收拢动效） */}
      {aimMarker && (
        <svg
          key={aimMarker.id}
          className="absolute inset-0 size-full pointer-events-none z-10"
          viewBox={`0 0 ${aimMarker.viewW} ${aimMarker.viewH}`}
        >
          <title>指点云台目标准星</title>
          <defs>
            <filter id="drc-aim-shadow" x="-40%" y="-40%" width="180%" height="180%">
              <feDropShadow
                dx="0"
                dy="1"
                stdDeviation="1.4"
                floodColor="#000000"
                floodOpacity="0.62"
              />
            </filter>
          </defs>
          <g
            transform={`translate(${aimMarker.xPx} ${aimMarker.yPx})`}
            filter="url(#drc-aim-shadow)"
          >
            <animate
              attributeName="opacity"
              values="0;1;1;0"
              keyTimes="0;0.1;0.74;1"
              dur="0.96s"
              fill="freeze"
            />
            {/* 四角 28×28px 锐角光学 L 型细括弧（160ms 利落收拢锁定） */}
            <g>
              <animateTransform
                attributeName="transform"
                type="scale"
                from="1.32"
                to="1"
                dur="0.16s"
                calcMode="spline"
                keyTimes="0;1"
                keySplines="0.16 1 0.3 1"
                fill="freeze"
              />
              <path
                d="M -14 -8 L -14 -14 L -8 -14 M 8 -14 L 14 -14 L 14 -8 M 14 8 L 14 14 L 8 14 M -8 14 L -14 14 L -14 8"
                fill="none"
                stroke="rgba(255,255,255,0.96)"
                strokeWidth={1.25}
                strokeLinecap="square"
                strokeLinejoin="miter"
              />
            </g>

            {/* 中心翠绿光学锁定核（与右侧三维绿色视锥同源语义） */}
            <circle cx={0} cy={0} r={2.2} fill="#34d399" />

            {/* 右下角极轻光电吊舱字符微标 */}
            <text
              x={17}
              y={17}
              fill="rgba(255,255,255,0.75)"
              fontSize={9}
              fontWeight={600}
              letterSpacing={1.2}
              fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
            >
              AIM
            </text>
          </g>
        </svg>
      )}

      {/* 无画面或异常时的居中状态提示（不遮挡左右操控栏） */}
      {state !== "playing" && (
        <VStack
          align="center"
          justify="center"
          gap={2}
          className="absolute inset-0 z-10 pointer-events-none"
        >
          <VStack
            align="center"
            gap={2}
            padding={5}
            maxWidth={420}
            className="pointer-events-auto rounded-lg border border-[var(--color-border)] bg-[var(--color-background-surface)]/90"
          >
            <Icon icon={VideoOff} size="lg" color="secondary" />
            <Text weight="semibold">
              {state === "connecting"
                ? "正在协商图传视频流…"
                : isAutoRetrying
                  ? "等待飞行器起飞推流，正在自动重连…"
                  : state === "error"
                    ? "图传拉流未就绪"
                    : "未配置图传预览地址"}
            </Text>
            <Text type="supporting" color="secondary" className="text-center">
              {errorText ??
                "填写 WebRTC / WHEP 或直连拉流地址即可实时预览（设备推流目标可留空）；画面就绪后双击即可指点云台（camera_aim）。"}
            </Text>
            <HStack gap={2}>
              <Button
                size="sm"
                variant="primary"
                icon={<Icon icon={Settings2} size="xsm" />}
                label="配置图传流"
                onClick={onOpenStreamConfig}
              />
              {playUrl.trim() && (
                <Button
                  size="sm"
                  variant="secondary"
                  icon={<Icon icon={RefreshCw} size="xsm" />}
                  label="重试拉流"
                  onClick={() => setRetryCount((c) => c + 1)}
                />
              )}
            </HStack>
          </VStack>
        </VStack>
      )}

      {/* 画面中心等比光学发丝准星（柔和微阴影替代黑底线，通透克制不抢实景） */}
      {state === "playing" && !dragVisual && (
        <svg
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 size-10 pointer-events-none z-10"
          viewBox="0 0 40 40"
        >
          <title>画面中心参考十字</title>
          <defs>
            <filter id="drc-reticle-shadow" x="-30%" y="-30%" width="160%" height="160%">
              <feDropShadow
                dx="0"
                dy="0.8"
                stdDeviation="1"
                floodColor="#000000"
                floodOpacity="0.48"
              />
            </filter>
          </defs>
          <path
            d="M 9 20 L 15 20 M 25 20 L 31 20 M 20 9 L 20 15 M 20 25 L 20 31"
            fill="none"
            stroke="rgba(255,255,255,0.62)"
            strokeWidth={1}
            strokeLinecap="round"
            filter="url(#drc-reticle-shadow)"
          />
        </svg>
      )}

      {/* 滚轮变焦瞬态提示（仅在滚动变焦时浮现 1.4s，平时保持画面极致纯净） */}
      {state === "playing" && zoomHudVisible && typeof zoomFactor === "number" && (
        <HStack className="absolute top-14 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
          <Badge variant="info" label={`变焦 ${zoomFactor}x`} />
        </HStack>
      )}
    </VStack>
  );
});
