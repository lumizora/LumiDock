import { Button } from "@astryxdesign/core/Button";
import { Grid } from "@astryxdesign/core/Grid";
import { Icon } from "@astryxdesign/core/Icon";
import { IconButton } from "@astryxdesign/core/IconButton";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { Selector } from "@astryxdesign/core/Selector";
import { Slider } from "@astryxdesign/core/Slider";
import { HStack, VStack } from "@astryxdesign/core/Stack";
import { StatusDot } from "@astryxdesign/core/StatusDot";
import { Switch } from "@astryxdesign/core/Switch";
import { Text } from "@astryxdesign/core/Text";
import { TextInput } from "@astryxdesign/core/TextInput";
import type {
  AircraftOpticalProfile,
  DrcControlMode,
  DrcSensitivityPreset,
} from "@shared/protocol";
import {
  FolderOpen,
  Gamepad2,
  Globe2,
  Keyboard,
  KeyRound,
  Link2,
  Link2Off,
  Play,
  RotateCcw,
  Settings2,
  SlidersHorizontal,
  Square,
  X,
} from "lucide-react";
import { useState } from "react";
import type { DrcGatewaySession } from "@/stores/drcStore";
import { type CesiumFusionConfig, DEFAULT_CESIUM_FUSION_CONFIG } from "./fusionConfig";
import {
  isRecordingResolution,
  RECORDING_RESOLUTION_OPTIONS,
  type RecordingResolution,
} from "./recordingResolution";

const CONTROL_MODE_OPTIONS = [
  { value: "stick_control", label: "虚拟摇杆模式（推荐）" },
  { value: "drone_control", label: "速度向量模式（兼容）" },
];

export type DrcDrawerTab = "flight" | "payload" | "fusion";

const TAB_TITLE: Record<DrcDrawerTab, string> = {
  flight: "飞控参数",
  payload: "图传与负载",
  fusion: "三维校准",
};

/** 暗夜座舱面板内统一的半透明分组块 */
function CockpitSection({
  title,
  trailing,
  children,
}: {
  title: string;
  trailing?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <VStack
      width="100%"
      gap={2}
      padding={3}
      className="rounded-lg border border-white/10 bg-white/5"
    >
      <HStack justify="between" align="center" width="100%">
        <Text type="supporting" color="secondary" weight="semibold">
          {title}
        </Text>
        {trailing}
      </HStack>
      {children}
    </VStack>
  );
}

/** 开关行：左标签 + 右开关，紧凑航空仪表对齐 */
function SwitchRow({
  label,
  value,
  isDisabled,
  onChange,
}: {
  label: string;
  value: boolean;
  isDisabled?: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <HStack justify="between" align="center" width="100%">
      <Text type="supporting">{label}</Text>
      <Switch
        label={label}
        isLabelHidden
        value={value}
        isDisabled={isDisabled}
        onChange={onChange}
      />
    </HStack>
  );
}

/**
 * 悬浮暗夜座舱设置面板（对标 DJI Pilot 2 / 司空 2 右侧悬浮浮层：
 * 四边留白不贴边、不遮挡右下角工具胶囊，统一深黑磨砂玻璃与分段切换控件）。
 */
export function DrcSettingsDrawer({
  isOpen,
  initialTab,
  onClose,
  canPublish,
  isMqttConnected,
  isDrcActive,
  drcSession,
  sendHz,
  controlMode,
  onChangeControlMode,
  sensitivity,
  onChangeSensitivity,
  drcMaxSpeed,
  onChangeDrcMaxSpeed,
  keyboardEnabled,
  onChangeKeyboardEnabled,
  gamepadName,
  onGrabFlightAuth,
  onOpenDrcEnter,
  onDrcExit,
  payloadOptions,
  selectedPayload,
  onChangePayload,
  onGrabPayloadAuth,
  streamQuality,
  onChangeStreamQuality,
  onOpenStreamConfig,
  onStartLivePush,
  onStopLivePush,
  onSwitchDockFpv,
  fusionConfig,
  onUpdateFusionConfig,
  opticalProfile,
  recordResolution,
  onChangeRecordResolution,
  recordIncludeAudio,
  onChangeRecordIncludeAudio,
  isCockpitRecording,
  lastRecordingFileName,
  onRevealLastRecording,
}: {
  isOpen: boolean;
  initialTab: DrcDrawerTab;
  onClose: () => void;
  canPublish: boolean;
  isMqttConnected: boolean;
  isDrcActive: boolean;
  drcSession: DrcGatewaySession | null;
  sendHz: number;
  controlMode: DrcControlMode;
  onChangeControlMode: (mode: DrcControlMode) => void;
  sensitivity: DrcSensitivityPreset;
  onChangeSensitivity: (preset: DrcSensitivityPreset) => void;
  drcMaxSpeed: string;
  onChangeDrcMaxSpeed: (speed: string) => void;
  keyboardEnabled: boolean;
  onChangeKeyboardEnabled: (enabled: boolean) => void;
  gamepadName: string | null;
  onGrabFlightAuth: () => void;
  onOpenDrcEnter: () => void;
  onDrcExit: () => void;
  payloadOptions: Array<{ value: string; label: string }>;
  selectedPayload: string;
  onChangePayload: (payload: string) => void;
  onGrabPayloadAuth: () => void;
  streamQuality: number;
  onChangeStreamQuality: (quality: number) => void;
  onOpenStreamConfig: () => void;
  onStartLivePush: () => void;
  onStopLivePush: () => void;
  onSwitchDockFpv: (position: 0 | 1) => void;
  fusionConfig: CesiumFusionConfig;
  onUpdateFusionConfig: (patch: Partial<CesiumFusionConfig>) => void;
  opticalProfile: AircraftOpticalProfile;
  recordResolution: RecordingResolution;
  onChangeRecordResolution: (resolution: RecordingResolution) => void;
  recordIncludeAudio: boolean;
  onChangeRecordIncludeAudio: (includeAudio: boolean) => void;
  isCockpitRecording: boolean;
  lastRecordingFileName: string | null;
  onRevealLastRecording: () => void;
}) {
  const [tab, setTab] = useState<DrcDrawerTab>(initialTab);

  // 同步外部点击「校准 / 设置」时直达对应分栏
  const [lastSyncedInitial, setLastSyncedInitial] = useState(initialTab);
  if (initialTab !== lastSyncedInitial) {
    setLastSyncedInitial(initialTab);
    setTab(initialTab);
  }

  if (!isOpen) return null;

  return (
    <VStack
      width={344}
      className="absolute top-14 right-4 bottom-16 z-30 rounded-xl border border-white/10 bg-black/80 backdrop-blur-xl shadow-2xl overflow-hidden"
    >
      {/* 顶栏：紧凑座舱标题 + 关闭 */}
      <HStack
        width="100%"
        paddingBlock={2}
        paddingInline={3}
        justify="between"
        align="center"
        className="border-b border-white/10 shrink-0"
      >
        <HStack align="center" gap={1.5}>
          <Icon icon={tab === "fusion" ? Globe2 : SlidersHorizontal} size="xsm" color="accent" />
          <Text type="supporting" weight="semibold">
            {TAB_TITLE[tab]}
          </Text>
        </HStack>
        <IconButton
          size="sm"
          variant="ghost"
          label="关闭面板"
          icon={<Icon icon={X} size="xsm" />}
          onClick={onClose}
        />
      </HStack>

      {/* 分段式三栏导航（飞控 / 图传 / 三维） */}
      <HStack
        width="100%"
        paddingBlock={2}
        paddingInline={3}
        className="border-b border-white/10 shrink-0"
      >
        <SegmentedControl
          size="sm"
          layout="fill"
          label="座舱设置分组"
          value={tab}
          onChange={(val) => {
            if (val === "flight" || val === "payload" || val === "fusion") {
              setTab(val);
            }
          }}
        >
          <SegmentedControlItem value="flight" label="飞控" />
          <SegmentedControlItem value="payload" label="图传" />
          <SegmentedControlItem value="fusion" label="三维" />
        </SegmentedControl>
      </HStack>

      {/* 内容区：悬浮暗黑微透分组块 */}
      <VStack width="100%" padding={3} gap={3} isScrollable className="flex-1 min-h-0">
        {tab === "flight" && (
          <>
            <CockpitSection
              title="链路与控制权"
              trailing={
                <HStack align="center" gap={1.5}>
                  <StatusDot
                    variant={isDrcActive ? "success" : "neutral"}
                    label={isDrcActive ? "在线" : "未建链"}
                  />
                  <Text type="supporting" color="secondary" hasTabularNumbers className="font-mono">
                    {isDrcActive
                      ? drcSession?.heartbeat.rttMs != null
                        ? `${drcSession.heartbeat.rttMs}ms · ${sendHz}Hz`
                        : `${sendHz}Hz`
                      : "未建链"}
                  </Text>
                </HStack>
              }
            >
              <Grid columns={2} gap={2}>
                <Button
                  size="sm"
                  variant={drcSession?.flightAuthority === "granted" ? "secondary" : "primary"}
                  width="100%"
                  icon={<Icon icon={KeyRound} size="xsm" />}
                  label="抢飞控权"
                  isDisabled={!canPublish || !isMqttConnected}
                  onClick={onGrabFlightAuth}
                />
                {isDrcActive ? (
                  <Button
                    size="sm"
                    variant="destructive"
                    width="100%"
                    icon={<Icon icon={Link2Off} size="xsm" />}
                    label="退出 DRC"
                    isDisabled={!canPublish || !isMqttConnected}
                    onClick={onDrcExit}
                  />
                ) : (
                  <Button
                    size="sm"
                    variant="primary"
                    width="100%"
                    icon={<Icon icon={Link2} size="xsm" />}
                    label="进入 DRC"
                    isDisabled={!canPublish || !isMqttConnected}
                    onClick={onOpenDrcEnter}
                  />
                )}
              </Grid>
            </CockpitSection>

            <CockpitSection title="操控手感与限速">
              <VStack gap={1} width="100%">
                <Text type="supporting" color="secondary">
                  杆量灵敏度
                </Text>
                <SegmentedControl
                  size="sm"
                  layout="fill"
                  label="杆量灵敏度"
                  value={sensitivity}
                  onChange={(val) => {
                    if (val === "precision" || val === "standard" || val === "sport") {
                      onChangeSensitivity(val);
                    }
                  }}
                >
                  <SegmentedControlItem value="precision" label="精细 35%" />
                  <SegmentedControlItem value="standard" label="标准 65%" />
                  <SegmentedControlItem value="sport" label="运动 100%" />
                </SegmentedControl>
              </VStack>

              <VStack gap={1} width="100%">
                <HStack justify="between" align="center" width="100%">
                  <Text type="supporting" color="secondary">
                    最大飞行速度
                  </Text>
                  <Text type="supporting" color="secondary" hasTabularNumbers className="font-mono">
                    {drcMaxSpeed} m/s
                  </Text>
                </HStack>
                <SegmentedControl
                  size="sm"
                  layout="fill"
                  label="最大飞行速度"
                  value={drcMaxSpeed}
                  isDisabled={!isDrcActive || !canPublish || !isMqttConnected}
                  onChange={(val) => {
                    if (val) onChangeDrcMaxSpeed(val);
                  }}
                >
                  <SegmentedControlItem value="5" label="5" />
                  <SegmentedControlItem value="8" label="8" />
                  <SegmentedControlItem value="12" label="12" />
                  <SegmentedControlItem value="15" label="15" />
                </SegmentedControl>
              </VStack>

              <Selector
                size="sm"
                label="操控协议"
                options={CONTROL_MODE_OPTIONS}
                value={controlMode}
                onChange={(v) => {
                  if (v) onChangeControlMode(v as DrcControlMode);
                }}
                width="100%"
              />
            </CockpitSection>

            <CockpitSection title="输入设备">
              <HStack justify="between" align="center" width="100%">
                <HStack align="center" gap={1.5}>
                  <Icon icon={Keyboard} size="xsm" color="secondary" />
                  <Text type="supporting">键盘飞控 (WASD / QE / ↑↓ / RF)</Text>
                </HStack>
                <Switch
                  label="键盘飞控"
                  isLabelHidden
                  value={keyboardEnabled}
                  onChange={onChangeKeyboardEnabled}
                />
              </HStack>

              <HStack justify="between" align="center" width="100%">
                <HStack align="center" gap={1.5}>
                  <Icon icon={Gamepad2} size="xsm" color="secondary" />
                  <Text type="supporting" color="secondary">
                    物理手柄
                  </Text>
                </HStack>
                <HStack align="center" gap={1.5}>
                  <StatusDot
                    variant={gamepadName ? "success" : "neutral"}
                    label={gamepadName ? "已接入" : "未连接"}
                  />
                  <Text type="supporting" color="secondary">
                    {gamepadName ? "已接入" : "未连接"}
                  </Text>
                </HStack>
              </HStack>
            </CockpitSection>
          </>
        )}

        {tab === "payload" && (
          <>
            <CockpitSection title="云台负载">
              <Selector
                size="sm"
                label="当前负载"
                options={payloadOptions}
                value={selectedPayload}
                onChange={(v) => {
                  if (v) onChangePayload(v);
                }}
                width="100%"
              />
              <Button
                size="sm"
                variant="secondary"
                width="100%"
                icon={<Icon icon={KeyRound} size="xsm" />}
                label="抢占负载控制权"
                isDisabled={!canPublish || !isMqttConnected}
                onClick={onGrabPayloadAuth}
              />
            </CockpitSection>

            <CockpitSection title="视频流与清晰度">
              <VStack gap={1} width="100%">
                <Text type="supporting" color="secondary">
                  推流清晰度
                </Text>
                <SegmentedControl
                  size="sm"
                  layout="fill"
                  label="推流清晰度"
                  value={String(streamQuality)}
                  onChange={(val) => {
                    if (val != null) onChangeStreamQuality(Number(val));
                  }}
                >
                  <SegmentedControlItem value="0" label="自动" />
                  <SegmentedControlItem value="1" label="流畅" />
                  <SegmentedControlItem value="2" label="标清" />
                  <SegmentedControlItem value="3" label="高清" />
                  <SegmentedControlItem value="4" label="超清" />
                </SegmentedControl>
              </VStack>

              <Grid columns={2} gap={2}>
                <Button
                  size="sm"
                  variant="primary"
                  width="100%"
                  icon={<Icon icon={Play} size="xsm" />}
                  label="开始推流"
                  isDisabled={!canPublish || !isMqttConnected}
                  onClick={onStartLivePush}
                />
                <Button
                  size="sm"
                  variant="secondary"
                  width="100%"
                  icon={<Icon icon={Square} size="xsm" />}
                  label="停止推流"
                  isDisabled={!canPublish || !isMqttConnected}
                  onClick={onStopLivePush}
                />
              </Grid>

              <Button
                size="sm"
                variant="ghost"
                width="100%"
                icon={<Icon icon={Settings2} size="xsm" />}
                label="配置拉流 / 推流地址"
                onClick={onOpenStreamConfig}
              />
            </CockpitSection>

            <CockpitSection title="机场监控视角">
              <Grid columns={2} gap={2}>
                <Button
                  size="sm"
                  variant="secondary"
                  width="100%"
                  label="舱内视角"
                  isDisabled={!canPublish || !isMqttConnected}
                  onClick={() => onSwitchDockFpv(0)}
                />
                <Button
                  size="sm"
                  variant="secondary"
                  width="100%"
                  label="舱外视角"
                  isDisabled={!canPublish || !isMqttConnected}
                  onClick={() => onSwitchDockFpv(1)}
                />
              </Grid>
            </CockpitSection>

            <CockpitSection title="座舱录屏">
              <Selector
                size="sm"
                label="录制分辨率"
                options={RECORDING_RESOLUTION_OPTIONS}
                value={recordResolution}
                isDisabled={isCockpitRecording}
                onChange={(value) => {
                  if (isRecordingResolution(value)) onChangeRecordResolution(value);
                }}
                width="100%"
              />
              <SwitchRow
                label="录屏包含系统声音"
                value={recordIncludeAudio}
                isDisabled={isCockpitRecording}
                onChange={onChangeRecordIncludeAudio}
              />
              <Text type="supporting" color="secondary">
                {isCockpitRecording
                  ? "停止录屏后可调整分辨率和声音。"
                  : window.commands.isMacOS && recordResolution === "window"
                    ? "录制尺寸以开始时的窗口为准，调整窗口后会补黑边以保留完整画面。"
                    : "固定分辨率会保留完整画面，必要时补黑边。"}
              </Text>
              {lastRecordingFileName && (
                <Button
                  size="sm"
                  variant="ghost"
                  width="100%"
                  icon={<Icon icon={FolderOpen} size="xsm" />}
                  label="打开最近录像所在目录"
                  onClick={onRevealLastRecording}
                />
              )}
            </CockpitSection>
          </>
        )}

        {tab === "fusion" && (
          <>
            <CockpitSection
              title="实景底图与地形"
              trailing={
                <Text type="supporting" color="secondary" className="font-mono">
                  {opticalProfile.label}
                </Text>
              }
            >
              <TextInput
                size="sm"
                label="Ion Access Token"
                value={fusionConfig.ionToken}
                onChange={(val) => onUpdateFusionConfig({ ionToken: val })}
                placeholder="eyJhbGciOiJIUzI1NiIs..."
              />

              <TextInput
                size="sm"
                label="倾斜摄影资产 ID（可选）"
                value={fusionConfig.customTilesetAssetId}
                onChange={(val) => onUpdateFusionConfig({ customTilesetAssetId: val })}
                placeholder="例如：2275207"
              />

              <SwitchRow
                label="全球高精度地形"
                value={fusionConfig.enableTerrain}
                onChange={(v) => onUpdateFusionConfig({ enableTerrain: v })}
              />
              <SwitchRow
                label="OSM 3D 建筑白模"
                value={fusionConfig.enableOsmBuildings}
                onChange={(v) => onUpdateFusionConfig({ enableOsmBuildings: v })}
              />
            </CockpitSection>

            <CockpitSection title="融合图层与视锥">
              <SwitchRow
                label="视频实时投影叠加"
                value={fusionConfig.projectionEnabled}
                onChange={(v) => onUpdateFusionConfig({ projectionEnabled: v })}
              />

              <VStack gap={1} width="100%">
                <Text type="supporting" color="secondary">
                  融合模式
                </Text>
                <SegmentedControl
                  size="sm"
                  layout="fill"
                  label="融合模式"
                  value={fusionConfig.projectionMode}
                  onChange={(val) => {
                    if (val === "drape" || val === "frustum") {
                      onUpdateFusionConfig({ projectionMode: val });
                    }
                  }}
                >
                  <SegmentedControlItem value="drape" label="地表贴合" />
                  <SegmentedControlItem value="frustum" label="空中画幅" />
                </SegmentedControl>
              </VStack>

              {fusionConfig.projectionMode === "drape" ? (
                <>
                  <Slider
                    label="最大投影距离"
                    value={fusionConfig.maxRangeM}
                    min={100}
                    max={3000}
                    step={50}
                    valueDisplay="text"
                    formatValue={(v) => `${v} m`}
                    onChange={(val: number) => {
                      onUpdateFusionConfig({ maxRangeM: val });
                    }}
                  />
                  <Slider
                    label="掠射角防拉丝阈值"
                    value={fusionConfig.minGrazingDeg}
                    min={0}
                    max={35}
                    step={1}
                    valueDisplay="text"
                    formatValue={(v) => (v === 0 ? "关闭" : `${v}°`)}
                    onChange={(val: number) => {
                      onUpdateFusionConfig({ minGrazingDeg: val });
                    }}
                  />
                </>
              ) : (
                <Slider
                  label="空中画幅视距"
                  value={fusionConfig.frustumDistanceM}
                  min={30}
                  max={600}
                  step={10}
                  valueDisplay="text"
                  formatValue={(v) => `${v} m`}
                  onChange={(val: number) => {
                    onUpdateFusionConfig({ frustumDistanceM: val });
                  }}
                />
              )}

              <SwitchRow
                label="视锥虚线与角标"
                value={fusionConfig.showFrustum}
                onChange={(v) => onUpdateFusionConfig({ showFrustum: v })}
              />
              <SwitchRow
                label="三维历史航迹"
                value={fusionConfig.showTrail}
                onChange={(v) => onUpdateFusionConfig({ showTrail: v })}
              />
              <SwitchRow
                label="激光测距准星"
                value={fusionConfig.showLaserTarget}
                onChange={(v) => onUpdateFusionConfig({ showLaserTarget: v })}
              />
              <SwitchRow
                label="建筑背面遮挡剔除"
                value={fusionConfig.cullBackface}
                onChange={(v) => onUpdateFusionConfig({ cullBackface: v })}
              />
              <SwitchRow
                label="锁定云台横滚角 0°"
                value={fusionConfig.lockGimbalRoll}
                onChange={(v) => onUpdateFusionConfig({ lockGimbalRoll: v })}
              />

              <Slider
                label="位姿防抖平滑"
                value={Math.round(fusionConfig.stabilizationStrength * 100)}
                min={0}
                max={100}
                step={5}
                valueDisplay="text"
                formatValue={(v) => (v === 0 ? "关闭" : `${v}%`)}
                onChange={(val: number) => {
                  onUpdateFusionConfig({ stabilizationStrength: val / 100 });
                }}
              />
              <Slider
                label="画面透明度"
                value={Math.round(fusionConfig.opacity * 100)}
                min={10}
                max={100}
                step={5}
                valueDisplay="text"
                formatValue={(v) => `${v}%`}
                onChange={(val: number) => {
                  onUpdateFusionConfig({ opacity: val / 100 });
                }}
              />
            </CockpitSection>

            <CockpitSection
              title="时延与姿态微调"
              trailing={
                <Button
                  size="sm"
                  variant="ghost"
                  icon={<Icon icon={RotateCcw} size="xsm" />}
                  label="重置"
                  onClick={() =>
                    onUpdateFusionConfig({
                      maxRangeM: DEFAULT_CESIUM_FUSION_CONFIG.maxRangeM,
                      minGrazingDeg: DEFAULT_CESIUM_FUSION_CONFIG.minGrazingDeg,
                      frustumDistanceM: DEFAULT_CESIUM_FUSION_CONFIG.frustumDistanceM,
                      stabilizationStrength: DEFAULT_CESIUM_FUSION_CONFIG.stabilizationStrength,
                      lockGimbalRoll: DEFAULT_CESIUM_FUSION_CONFIG.lockGimbalRoll,
                      videoDelayMs: DEFAULT_CESIUM_FUSION_CONFIG.videoDelayMs,
                      heightOffsetM: 0,
                      yawOffsetDeg: 0,
                      pitchOffsetDeg: 0,
                      rollOffsetDeg: 0,
                      fovScale: 1,
                    })
                  }
                />
              }
            >
              <Slider
                label="图传时延补偿"
                value={fusionConfig.videoDelayMs}
                min={0}
                max={1000}
                step={25}
                valueDisplay="text"
                formatValue={(v) => `${v} ms`}
                onChange={(val: number) => {
                  onUpdateFusionConfig({ videoDelayMs: val });
                }}
              />
              <Slider
                label="高度基准偏移"
                value={fusionConfig.heightOffsetM}
                min={-100}
                max={100}
                step={1}
                valueDisplay="text"
                formatValue={(v) => `${v > 0 ? "+" : ""}${v} m`}
                onChange={(val: number) => {
                  onUpdateFusionConfig({ heightOffsetM: val });
                }}
              />
              <Slider
                label="偏航微调 (Yaw)"
                value={fusionConfig.yawOffsetDeg}
                min={-15}
                max={15}
                step={0.5}
                valueDisplay="text"
                formatValue={(v) => `${v > 0 ? "+" : ""}${v.toFixed(1)}°`}
                onChange={(val: number) => {
                  onUpdateFusionConfig({ yawOffsetDeg: val });
                }}
              />
              <Slider
                label="俯仰微调 (Pitch)"
                value={fusionConfig.pitchOffsetDeg}
                min={-15}
                max={15}
                step={0.5}
                valueDisplay="text"
                formatValue={(v) => `${v > 0 ? "+" : ""}${v.toFixed(1)}°`}
                onChange={(val: number) => {
                  onUpdateFusionConfig({ pitchOffsetDeg: val });
                }}
              />
              <Slider
                label="横滚微调 (Roll)"
                value={fusionConfig.rollOffsetDeg}
                min={-10}
                max={10}
                step={0.5}
                valueDisplay="text"
                formatValue={(v) => `${v > 0 ? "+" : ""}${v.toFixed(1)}°`}
                onChange={(val: number) => {
                  onUpdateFusionConfig({ rollOffsetDeg: val });
                }}
              />
              <Slider
                label="视场缩放 (FOV)"
                value={Math.round(fusionConfig.fovScale * 100)}
                min={80}
                max={120}
                step={1}
                valueDisplay="text"
                formatValue={(v) => `${(v / 100).toFixed(2)}×`}
                onChange={(val: number) => {
                  onUpdateFusionConfig({ fovScale: val / 100 });
                }}
              />
            </CockpitSection>
          </>
        )}
      </VStack>
    </VStack>
  );
}
