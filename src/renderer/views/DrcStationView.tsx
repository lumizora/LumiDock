import { AlertDialog } from "@astryxdesign/core/AlertDialog";
import { Badge } from "@astryxdesign/core/Badge";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { Code } from "@astryxdesign/core/Code";
import { Dialog, DialogHeader } from "@astryxdesign/core/Dialog";
import { Divider } from "@astryxdesign/core/Divider";
import { Grid } from "@astryxdesign/core/Grid";
import { Heading } from "@astryxdesign/core/Heading";
import { Icon } from "@astryxdesign/core/Icon";
import { IconButton } from "@astryxdesign/core/IconButton";
import { LayoutHeader } from "@astryxdesign/core/Layout";
import { NumberInput } from "@astryxdesign/core/NumberInput";
import { Selector } from "@astryxdesign/core/Selector";
import { HStack, VStack } from "@astryxdesign/core/Stack";
import { StatusDot } from "@astryxdesign/core/StatusDot";
import { Text } from "@astryxdesign/core/Text";
import type { MonitoredAircraft } from "@shared/protocol";
import {
  Camera,
  Circle,
  Home,
  Minus,
  Navigation,
  Octagon,
  Plus,
  RadioTower,
  Signal,
  Square,
  Upload,
  X,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useCloudStore } from "@/stores/cloudStore";
import { useDeviceStore } from "@/stores/deviceStore";

/* ------------------------------------------------------------------ */
/*  Attitude Indicator（姿态仪）                                        */
/* ------------------------------------------------------------------ */
function AttitudeIndicator({
  roll = 0,
  pitch = 0,
  heading = 0,
  size = 118,
}: {
  roll?: number;
  pitch?: number;
  heading?: number;
  size?: number;
}) {
  const r = size / 2;
  const horizonOffset = (pitch / 90) * r;
  const headingDeg = ((heading % 360) + 360) % 360;
  const headingLabel =
    headingDeg >= 337.5 || headingDeg < 22.5
      ? "N"
      : headingDeg < 67.5
        ? "NE"
        : headingDeg < 112.5
          ? "E"
          : headingDeg < 157.5
            ? "SE"
            : headingDeg < 202.5
              ? "S"
              : headingDeg < 247.5
                ? "SW"
                : headingDeg < 292.5
                  ? "W"
                  : "NW";

  return (
    <VStack align="center" gap={1}>
      <HStack align="center" gap={1.5}>
        <Text type="supporting" weight="bold">
          {headingLabel}
        </Text>
        <Code>{Math.round(headingDeg)}°</Code>
      </HStack>

      <VStack width={size} height={size} align="center" justify="center">
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <title>姿态仪</title>
          <defs>
            <clipPath id="horizonClip">
              <circle cx={r} cy={r} r={r - 3} />
            </clipPath>
          </defs>
          <circle
            cx={r}
            cy={r}
            r={r - 1.5}
            fill="none"
            stroke="var(--color-border-emphasized)"
            strokeWidth="1"
          />
          <g clipPath="url(#horizonClip)">
            <g transform={`rotate(${-roll} ${r} ${r})`}>
              <rect
                x={0}
                y={r - 3 + horizonOffset}
                width={size}
                height={size}
                fill="var(--color-background-green)"
                opacity="0.35"
              />
              <rect
                x={0}
                y={r - 3 + horizonOffset}
                width={size}
                height={2}
                fill="var(--color-success)"
              />
              {[-30, -20, -10, 10, 20, 30].map((deg) => {
                const y = r - 3 + horizonOffset + (deg / 90) * r;
                const w = Math.abs(deg) === 10 ? 28 : Math.abs(deg) === 20 ? 44 : 56;
                return (
                  <g key={deg}>
                    <line
                      x1={r - w / 2}
                      y1={y}
                      x2={r + w / 2}
                      y2={y}
                      stroke="var(--color-text-secondary)"
                      strokeWidth="1"
                      opacity="0.7"
                    />
                    <text
                      x={r + w / 2 + 6}
                      y={y + 3}
                      fill="var(--color-text-secondary)"
                      fontSize="9"
                      fontFamily="var(--font-family-code)"
                      opacity="0.8"
                    >
                      {Math.abs(deg)}
                    </text>
                  </g>
                );
              })}
            </g>
          </g>
          <g>
            <line
              x1={r - 36}
              y1={r}
              x2={r - 12}
              y2={r}
              stroke="var(--color-warning)"
              strokeWidth="2"
            />
            <line
              x1={r + 12}
              y1={r}
              x2={r + 36}
              y2={r}
              stroke="var(--color-warning)"
              strokeWidth="2"
            />
            <circle cx={r} cy={r} r={4} fill="none" stroke="var(--color-warning)" strokeWidth="2" />
          </g>
        </svg>
      </VStack>
    </VStack>
  );
}

/* ------------------------------------------------------------------ */
/*  遥测数据行                                                          */
/* ------------------------------------------------------------------ */
function TelemetryRow({ label, value, unit }: { label: string; value: string; unit?: string }) {
  return (
    <HStack justify="between" align="center" gap={3} width="100%">
      <Text type="supporting" color="secondary" weight="medium">
        {label}
      </Text>
      <HStack align="center" gap={1}>
        <Text type="large" weight="bold" hasTabularNumbers>
          {value}
        </Text>
        {unit && (
          <Text type="supporting" color="secondary">
            {unit}
          </Text>
        )}
      </HStack>
    </HStack>
  );
}

function StatusCard({ aircraft }: { aircraft: MonitoredAircraft | null }) {
  const gpsFixed = aircraft?.position_state?.is_fixed === 1;
  const gpsCount = aircraft?.position_state?.gps_number ?? 0;
  const modeCode = aircraft?.mode_code;
  const modeLabel =
    modeCode === 0
      ? "待命"
      : modeCode === 1
        ? "起飞"
        : modeCode === 2
          ? "悬停"
          : modeCode === 3
            ? "飞行"
            : modeCode === 4
              ? "降落"
              : "--";

  return (
    <VStack gap={1.5} width="100%">
      <HStack justify="between" align="center">
        <Text type="supporting" color="secondary" weight="semibold">
          位置
        </Text>
        <HStack align="center" gap={1}>
          <StatusDot
            variant={gpsFixed ? "success" : "warning"}
            label={gpsFixed ? "已锁定" : "搜索中"}
          />
          <Text type="supporting">{gpsFixed ? "锁定" : "搜索"}</Text>
        </HStack>
      </HStack>
      <Divider />
      <HStack justify="between" align="center">
        <Text type="supporting" color="secondary">
          模式
        </Text>
        <Text weight="semibold">{modeLabel}</Text>
      </HStack>
      <HStack justify="between" align="center">
        <Text type="supporting" color="secondary">
          卫星
        </Text>
        <Code>{gpsCount}</Code>
      </HStack>
      <HStack justify="between" align="center">
        <Text type="supporting" color="secondary">
          纬度
        </Text>
        <Code>{aircraft?.latitude != null ? `${aircraft.latitude.toFixed(5)}°` : "--°"}</Code>
      </HStack>
      <HStack justify="between" align="center">
        <Text type="supporting" color="secondary">
          经度
        </Text>
        <Code>{aircraft?.longitude != null ? `${aircraft.longitude.toFixed(5)}°` : "--°"}</Code>
      </HStack>
    </VStack>
  );
}

type TakeoffParams = {
  target_latitude: number;
  target_longitude: number;
  target_height: number;
  security_takeoff_height: number;
  rth_mode: number;
  rth_altitude: number;
  rc_lost_action: number;
  commander_mode_lost_action: number;
  commander_flight_mode: number;
  commander_flight_height: number;
  max_speed: number;
};

const RTH_MODE_OPTIONS = [
  { value: "0", label: "智能高度" },
  { value: "1", label: "设定高度" },
];

const RC_LOST_OPTIONS = [
  { value: "0", label: "悬停" },
  { value: "1", label: "着陆 (降落)" },
  { value: "2", label: "返航" },
];

const COMMANDER_LOST_OPTIONS = [
  { value: "0", label: "继续执行指点飞行任务" },
  { value: "1", label: "退出指点飞行任务，执行普通失控行为" },
];

const COMMANDER_MODE_OPTIONS = [
  { value: "0", label: "智能高度飞行" },
  { value: "1", label: "设定高度飞行" },
];

function TakeoffDialog({
  isOpen,
  params,
  setParams,
  onConfirm,
  onOpenChange,
}: {
  isOpen: boolean;
  params: TakeoffParams;
  setParams: React.Dispatch<React.SetStateAction<TakeoffParams>>;
  onConfirm: () => void;
  onOpenChange: (isOpen: boolean) => void;
}) {
  const updateNum = (key: keyof TakeoffParams) => (value: number) => {
    setParams((prev) => ({ ...prev, [key]: value }));
  };

  const updateSelect = (key: keyof TakeoffParams) => (value: string | null) => {
    if (value != null) {
      setParams((prev) => ({ ...prev, [key]: Number(value) }));
    }
  };

  return (
    <Dialog isOpen={isOpen} onOpenChange={onOpenChange} width={520} purpose="form">
      <DialogHeader
        title="起飞参数设置"
        subtitle="配置指点起飞坐标、高度与失控保护策略"
        onOpenChange={onOpenChange}
      />

      <VStack gap={3} padding={4} isScrollable>
        <Grid columns={2} gap={3}>
          <NumberInput
            label="目标纬度"
            value={params.target_latitude}
            step={0.00001}
            onChange={updateNum("target_latitude")}
            width="100%"
          />
          <NumberInput
            label="目标经度"
            value={params.target_longitude}
            step={0.00001}
            onChange={updateNum("target_longitude")}
            width="100%"
          />
          <NumberInput
            label="目标高度"
            units="m"
            min={2}
            max={1500}
            step={0.1}
            value={params.target_height}
            onChange={updateNum("target_height")}
            width="100%"
          />
          <NumberInput
            label="安全起飞高度 (相对机场)"
            units="m"
            min={20}
            max={1500}
            step={0.1}
            value={params.security_takeoff_height}
            onChange={updateNum("security_takeoff_height")}
            width="100%"
          />
          <Selector
            label="返航模式"
            options={RTH_MODE_OPTIONS}
            value={String(params.rth_mode)}
            onChange={updateSelect("rth_mode")}
            width="100%"
          />
          <NumberInput
            label="返航高度 (相对机场)"
            units="m"
            min={2}
            max={1500}
            value={params.rth_altitude}
            onChange={updateNum("rth_altitude")}
            width="100%"
          />
          <Selector
            label="遥控信号丢失"
            options={RC_LOST_OPTIONS}
            value={String(params.rc_lost_action)}
            onChange={updateSelect("rc_lost_action")}
            width="100%"
          />
          <Selector
            label="航线飞行模式"
            options={COMMANDER_MODE_OPTIONS}
            value={String(params.commander_flight_mode)}
            onChange={updateSelect("commander_flight_mode")}
            width="100%"
          />
          <NumberInput
            label="航线飞行高度 (相对机场)"
            units="m"
            min={2}
            max={3000}
            step={0.1}
            value={params.commander_flight_height}
            onChange={updateNum("commander_flight_height")}
            width="100%"
          />
          <NumberInput
            label="最大速度"
            units="m/s"
            min={1}
            max={15}
            value={params.max_speed}
            onChange={updateNum("max_speed")}
            width="100%"
          />
        </Grid>

        <Selector
          label="航线信号丢失"
          options={COMMANDER_LOST_OPTIONS}
          value={String(params.commander_mode_lost_action)}
          onChange={updateSelect("commander_mode_lost_action")}
          width="100%"
        />

        <HStack justify="end" gap={2} paddingBlockStart={2}>
          <Button label="取消" variant="secondary" onClick={() => onOpenChange(false)} />
          <Button label="确认起飞" variant="primary" onClick={onConfirm} />
        </HStack>
      </VStack>
    </Dialog>
  );
}

/* ------------------------------------------------------------------ */
/*  主视图                                                               */
/* ------------------------------------------------------------------ */
export const DrcStationView = () => {
  const [searchParams] = useSearchParams();
  const dockSn = searchParams.get("dockSn") ?? "--";
  const dockName = searchParams.get("dockName") ?? dockSn;
  const aircraftSn = searchParams.get("aircraftSn") ?? undefined;

  const activeCloudId = useCloudStore((s) => s.activeCloudId);
  const dock = useDeviceStore((s) =>
    activeCloudId ? (s.docksByCloud[activeCloudId]?.[dockSn] ?? null) : null,
  );
  const [roll, setRoll] = useState(0);
  const [pitch, setPitch] = useState(0);
  const [isEmergencyDialogOpen, setIsEmergencyDialogOpen] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const aircraft: MonitoredAircraft | null = dock?.aircraft ?? null;
  const gatewaySn = dock?.gatewaySn ?? dockSn;

  useEffect(() => {
    if (aircraft) {
      setRoll(aircraft.attitude_roll ?? 0);
      setPitch(aircraft.attitude_pitch ?? 0);
    }
  }, [aircraft]);

  const publish = useCallback(
    (topic: string, payload: Record<string, unknown>) =>
      void window.commands.mqttPublish(topic, JSON.stringify(payload)),
    [],
  );

  const drcTopic = `thing/product/${gatewaySn}/drc/down`;
  const servicesTopic = `thing/product/${gatewaySn}/services`;

  const defaultTakeoffParams = useCallback(() => {
    return {
      target_latitude: dock?.latitude ?? 35.14738,
      target_longitude: dock?.longitude ?? 118.25557,
      target_height: 100,
      security_takeoff_height: 100,
      rth_mode: 1,
      rth_altitude: 100,
      rc_lost_action: 2,
      commander_mode_lost_action: 1,
      commander_flight_mode: 1,
      commander_flight_height: 80,
      max_speed: 10,
    };
  }, [dock?.latitude, dock?.longitude]);

  const [showTakeoffPanel, setShowTakeoffPanel] = useState(false);
  const [takeoffParams, setTakeoffParams] = useState(() => defaultTakeoffParams());

  const handleTakeoff = useCallback(() => {
    setTakeoffParams(defaultTakeoffParams());
    setShowTakeoffPanel(true);
  }, [defaultTakeoffParams]);

  const handleTakeoffConfirm = useCallback(() => {
    publish(servicesTopic, {
      bid: crypto.randomUUID(),
      tid: crypto.randomUUID(),
      timestamp: Date.now(),
      method: "takeoff_to_point",
      data: {
        flight_id: crypto.randomUUID(),
        ...takeoffParams,
      },
    });
    setShowTakeoffPanel(false);
  }, [publish, servicesTopic, takeoffParams]);

  const [isReturningHome, setIsReturningHome] = useState(false);

  const handleReturnHome = useCallback(() => {
    publish(servicesTopic, { data: {}, method: "return_home" });
    setIsReturningHome(true);
  }, [publish, servicesTopic]);

  const handleCancelReturnHome = useCallback(() => {
    publish(servicesTopic, { data: {}, method: "return_home_cancel" });
    setIsReturningHome(false);
  }, [publish, servicesTopic]);

  const handleEmergencyStopConfirm = useCallback(() => {
    publish(drcTopic, { data: {}, method: "drone_emergency_stop" });
    setIsEmergencyDialogOpen(false);
  }, [publish, drcTopic]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    let pc: RTCPeerConnection | null = null;

    const play = async () => {
      try {
        pc = new RTCPeerConnection({ iceServers: [] });
        pc.addTransceiver("video", { direction: "recvonly" });
        pc.ontrack = (event) => {
          video.srcObject = event.streams[0] ?? null;
        };

        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);

        const response = await fetch(
          "//192.168.111.248:80/index/api/webrtc?app=SBTP010204&stream=37130000991180000001_37130000991320000001&type=play",
          {
            method: "POST",
            headers: { "Content-Type": "application/sdp" },
            body: offer.sdp,
          },
        );

        const json = await response.json();
        await pc.setRemoteDescription({ type: json.type, sdp: json.sdp });
      } catch {
        /* WebRTC 不可达时静默降级 */
      }
    };

    void play();

    return () => {
      pc?.close();
    };
  }, []);

  return (
    <VStack width="100vw" height="100vh" className="relative overflow-hidden select-none bg-black">
      {/* WebRTC 直播背景 */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className="absolute inset-0 size-full object-cover z-0"
      >
        <track kind="captions" />
      </video>

      {/* 顶部栏 */}
      <VStack className="absolute top-0 left-0 right-0 z-40">
        <LayoutHeader hasDivider padding={2} height={52} label="DRC 飞行控制顶部栏">
          <HStack
            className="title-bar"
            width="100%"
            height="100%"
            align="center"
            justify="between"
            gap={3}
            paddingInline={2}
          >
            <HStack align="center" gap={2}>
              <Badge
                variant="success"
                icon={<Icon icon={RadioTower} size="xsm" />}
                label={dockName}
              />
              <Code color="secondary">{dockSn}</Code>
              {aircraftSn && <Code color="secondary">✦ {aircraftSn}</Code>}
            </HStack>

            <HStack className="no-drag" align="center" gap={3}>
              <HStack align="center" gap={1.5}>
                <Icon icon={Signal} size="xsm" color="success" />
                <Text type="supporting" weight="semibold">
                  4G
                </Text>
                <Code color="secondary">
                  {dock?.network_state?.rate != null ? `${dock.network_state.rate}kbps` : "N/A"}
                </Code>
              </HStack>

              <Badge
                variant="success"
                label={`RTK ${aircraft?.position_state?.rtk_number ?? "--"}`}
              />

              <Badge
                variant={(aircraft?.battery?.capacity_percent ?? 100) <= 20 ? "error" : "success"}
                label={`⚡ ${aircraft?.battery?.capacity_percent ?? "--"}%${
                  dock?.drone_charge_state?.state === 1 ? " 充电" : ""
                }`}
              />

              <Divider orientation="vertical" />

              <HStack align="center" gap={0.5}>
                <IconButton
                  label="最小化"
                  tooltip="最小化"
                  variant="ghost"
                  size="sm"
                  icon={<Icon icon={Minus} size="sm" />}
                  onClick={() => void window.commands.windowMinimize()}
                />
                <IconButton
                  label="最大化"
                  tooltip="最大化"
                  variant="ghost"
                  size="sm"
                  icon={<Icon icon={Square} size="xsm" />}
                  onClick={() => void window.commands.windowMaximize()}
                />
                <IconButton
                  label="关闭"
                  tooltip="关闭"
                  variant="ghost"
                  size="sm"
                  icon={<Icon icon={X} size="sm" />}
                  onClick={() => void window.commands.windowClose()}
                />
              </HStack>
            </HStack>
          </HStack>
        </LayoutHeader>
      </VStack>

      {/* 左侧：飞行控制 */}
      <VStack width={172} gap={2} className="absolute left-5 top-1/2 -translate-y-1/2 z-30">
        <Card padding={3} elevation="high">
          <VStack gap={2}>
            <Heading level={6} color="secondary">
              飞行控制
            </Heading>
            <Button
              label="一键起飞"
              variant="primary"
              width="100%"
              icon={<Icon icon={Upload} size="sm" />}
              onClick={handleTakeoff}
            />
            <Button
              label={isReturningHome ? "取消返航" : "一键返航"}
              variant="secondary"
              width="100%"
              icon={<Icon icon={Home} size="sm" />}
              onClick={isReturningHome ? handleCancelReturnHome : handleReturnHome}
            />
            <Divider />
            <Button
              label="急停"
              variant="destructive"
              width="100%"
              icon={<Icon icon={Octagon} size="sm" />}
              onClick={() => setIsEmergencyDialogOpen(true)}
            />
          </VStack>
        </Card>
      </VStack>

      {/* 右侧：负载控制 */}
      <VStack width={148} gap={2} className="absolute right-5 top-1/2 -translate-y-1/2 z-30">
        <Card padding={3} elevation="high">
          <VStack gap={2}>
            <Heading level={6} color="secondary">
              负载控制
            </Heading>
            <Button
              label="拍照"
              variant="secondary"
              width="100%"
              icon={<Icon icon={Camera} size="sm" />}
              onClick={() => publish(servicesTopic, { data: {}, method: "camera_photo_take" })}
            />
            <Button
              label="录像"
              variant="secondary"
              width="100%"
              icon={<Icon icon={Circle} size="xsm" color="error" />}
              onClick={() => publish(servicesTopic, { data: {}, method: "camera_recording_start" })}
            />
          </VStack>
        </Card>
      </VStack>

      {/* 左下角：小地图 */}
      <VStack width={256} height={176} className="absolute left-5 bottom-5 z-30 overflow-hidden">
        <Card padding={0} elevation="high" width="100%" height="100%">
          <VStack width="100%" height="100%" className="relative">
            <svg className="absolute inset-0 size-full" viewBox="0 0 256 176">
              <title>飞行器位置小地图</title>
              {[0, 24.5, 49, 73.5, 98, 122.5, 147, 171.5].map((y) => (
                <line
                  key={`h-${y}`}
                  x1="0"
                  y1={y}
                  x2="256"
                  y2={y}
                  stroke="var(--color-border)"
                  strokeWidth="0.6"
                />
              ))}
              {[0, 25.6, 51.2, 76.8, 102.4, 128, 153.6, 179.2, 204.8, 230.4, 256].map((x) => (
                <line
                  key={`v-${x}`}
                  x1={x}
                  y1="0"
                  x2={x}
                  y2="176"
                  stroke="var(--color-border)"
                  strokeWidth="0.6"
                />
              ))}
              <path
                d="M 52 132 Q 99 86 116 80 Q 151 66 180 48"
                stroke="var(--color-warning)"
                strokeWidth="2"
                strokeDasharray="4 3"
                fill="none"
              />
              <circle
                cx="52"
                cy="132"
                r="10"
                fill="var(--color-background-surface)"
                stroke="var(--color-text-primary)"
                strokeWidth="1.5"
              />
              <text
                x="52"
                y="136"
                textAnchor="middle"
                fill="var(--color-text-primary)"
                fontSize="10"
                fontWeight="700"
              >
                H
              </text>
              <circle cx="180" cy="48" r="5" fill="var(--color-success)" />
            </svg>

            <VStack gap={0.5} className="absolute top-1 right-1 z-10">
              <IconButton
                label="放大地图"
                variant="secondary"
                size="sm"
                icon={<Icon icon={Plus} size="xsm" />}
                onClick={() => {}}
              />
              <IconButton
                label="缩小地图"
                variant="secondary"
                size="sm"
                icon={<Icon icon={Minus} size="xsm" />}
                onClick={() => {}}
              />
            </VStack>

            <HStack align="center" gap={1} className="absolute bottom-1 left-2 z-10">
              <Icon icon={Navigation} size="xsm" color="info" />
              <Text type="supporting" weight="bold">
                N
              </Text>
            </HStack>
          </VStack>
        </Card>
      </VStack>

      {/* 底部 HUD */}
      <VStack className="absolute left-72 right-5 bottom-5 z-30">
        <Card padding={4} elevation="high">
          <Grid columns={4} gap={4} align="center">
            <VStack gap={2}>
              <TelemetryRow
                label="水平"
                value={(aircraft?.horizontal_speed ?? 0).toFixed(1)}
                unit="m/s"
              />
              <TelemetryRow
                label="垂直"
                value={(aircraft?.vertical_speed ?? 0).toFixed(1)}
                unit="m/s"
              />
            </VStack>

            <VStack align="center" justify="center">
              <AttitudeIndicator
                roll={roll}
                pitch={pitch}
                heading={aircraft?.attitude_head ?? 0}
                size={118}
              />
            </VStack>

            <VStack gap={2}>
              <TelemetryRow label="海拔" value={(aircraft?.elevation ?? 0).toFixed(1)} unit="m" />
              <TelemetryRow label="相对" value={(aircraft?.height ?? 0).toFixed(1)} unit="m" />
              <TelemetryRow
                label="超声"
                value={(aircraft?.ultrasonic_height ?? 0).toFixed(1)}
                unit="m"
              />
            </VStack>

            <StatusCard aircraft={aircraft} />
          </Grid>
        </Card>
      </VStack>

      <TakeoffDialog
        isOpen={showTakeoffPanel}
        params={takeoffParams}
        setParams={setTakeoffParams}
        onConfirm={handleTakeoffConfirm}
        onOpenChange={setShowTakeoffPanel}
      />

      <AlertDialog
        isOpen={isEmergencyDialogOpen}
        onOpenChange={setIsEmergencyDialogOpen}
        title="确认执行紧急停桨？"
        description="急停将立即停止所有电机，飞行器会直接坠落。仅在危及人身或重大财产安全时执行。"
        actionLabel="确认急停"
        cancelLabel="取消"
        actionVariant="destructive"
        onAction={handleEmergencyStopConfirm}
      />
    </VStack>
  );
};
