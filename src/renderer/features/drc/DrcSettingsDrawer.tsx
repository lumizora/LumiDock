import { Badge } from "@astryxdesign/core/Badge";
import { Button } from "@astryxdesign/core/Button";
import { Code } from "@astryxdesign/core/Code";
import { Divider } from "@astryxdesign/core/Divider";
import { Grid } from "@astryxdesign/core/Grid";
import { Heading } from "@astryxdesign/core/Heading";
import { Icon } from "@astryxdesign/core/Icon";
import { IconButton } from "@astryxdesign/core/IconButton";
import { Selector } from "@astryxdesign/core/Selector";
import { HStack, VStack } from "@astryxdesign/core/Stack";
import { StatusDot } from "@astryxdesign/core/StatusDot";
import { Switch } from "@astryxdesign/core/Switch";
import { Text } from "@astryxdesign/core/Text";
import type { DrcControlMode, DrcSensitivityPreset } from "@shared/protocol";
import {
  Gamepad2,
  Keyboard,
  KeyRound,
  Link2,
  Link2Off,
  Play,
  Settings2,
  Square,
  X,
} from "lucide-react";
import { useState } from "react";
import type { DrcGatewaySession } from "@/stores/drcStore";

const CONTROL_MODE_OPTIONS = [
  { value: "stick_control", label: "stick_control（推荐）" },
  { value: "drone_control", label: "drone_control（兼容速度）" },
];

const SENSITIVITY_OPTIONS = [
  { value: "precision", label: "精细（35%）" },
  { value: "standard", label: "标准（65%）" },
  { value: "sport", label: "运动（100%）" },
];

const DRC_MAX_SPEED_OPTIONS = [
  { value: "5", label: "5 m/s（精细巡检）" },
  { value: "8", label: "8 m/s（常规）" },
  { value: "12", label: "12 m/s（快速）" },
  { value: "15", label: "15 m/s（极速上限）" },
];

const QUALITY_OPTIONS = [
  { value: "0", label: "自适应" },
  { value: "1", label: "流畅" },
  { value: "2", label: "标清" },
  { value: "3", label: "高清" },
  { value: "4", label: "超清" },
];

export type DrcDrawerTab = "flight" | "payload" | "logs";

function formatTime(ts: number): string {
  const d = new Date(ts);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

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
}) {
  const [tab, setTab] = useState<DrcDrawerTab>(initialTab);

  // 同步外部切换的默认标签（如点底部「日志」按钮直达日志页）
  const [lastSyncedInitial, setLastSyncedInitial] = useState(initialTab);
  if (initialTab !== lastSyncedInitial) {
    setLastSyncedInitial(initialTab);
    setTab(initialTab);
  }

  if (!isOpen) return null;

  return (
    <VStack
      width={336}
      className="absolute top-11 right-0 bottom-0 z-40 border-l border-white/10 bg-[var(--color-background-surface)]/95 backdrop-blur-xl shadow-2xl"
    >
      {/* 抽屉顶栏 */}
      <HStack
        width="100%"
        padding={3}
        justify="between"
        align="center"
        className="border-b border-white/10"
      >
        <Heading level={5}>飞控与图传设置</Heading>
        <IconButton
          size="sm"
          variant="ghost"
          label="关闭面板"
          icon={<Icon icon={X} size="sm" />}
          onClick={onClose}
        />
      </HStack>

      {/* 分组切换胶囊 */}
      <HStack width="100%" padding={2} gap={1.5} className="border-b border-white/10">
        <Button
          size="sm"
          variant={tab === "flight" ? "primary" : "ghost"}
          label="链路与飞控"
          onClick={() => setTab("flight")}
        />
        <Button
          size="sm"
          variant={tab === "payload" ? "primary" : "ghost"}
          label="图传与负载"
          onClick={() => setTab("payload")}
        />
        <Button
          size="sm"
          variant={tab === "logs" ? "primary" : "ghost"}
          label={`日志 (${drcSession?.logs.length ?? 0})`}
          onClick={() => setTab("logs")}
        />
      </HStack>

      {/* 抽屉内容区 */}
      <VStack width="100%" padding={3} gap={3} isScrollable className="flex-1 min-h-0">
        {tab === "flight" && (
          <>
            <VStack gap={2} width="100%">
              <HStack justify="between" align="center" width="100%">
                <Text type="supporting" color="secondary" weight="semibold">
                  DRC 建链与控制权
                </Text>
                <Badge
                  variant={isDrcActive ? "success" : "neutral"}
                  label={isDrcActive ? `在线 · ${sendHz} Hz` : "未建链"}
                />
              </HStack>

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

              <HStack justify="between" align="center" width="100%">
                <Text type="supporting" color="secondary">
                  心跳 RTT
                </Text>
                <Code>
                  {drcSession?.heartbeat.rttMs != null
                    ? `${drcSession.heartbeat.rttMs} ms (#${drcSession.heartbeat.lastEchoSeq ?? 0})`
                    : "--"}
                </Code>
              </HStack>
            </VStack>

            <Divider />

            <VStack gap={3} width="100%">
              <Selector
                size="sm"
                label="杆量协议模式"
                options={CONTROL_MODE_OPTIONS}
                value={controlMode}
                onChange={(v) => {
                  if (v) onChangeControlMode(v as DrcControlMode);
                }}
                width="100%"
              />
              <Selector
                size="sm"
                label="杆量灵敏度档位"
                options={SENSITIVITY_OPTIONS}
                value={sensitivity}
                onChange={(v) => {
                  if (v) onChangeSensitivity(v as DrcSensitivityPreset);
                }}
                width="100%"
              />
              <Selector
                size="sm"
                label="最大飞行速度 (drc_set_flying_max_speed)"
                options={DRC_MAX_SPEED_OPTIONS}
                value={drcMaxSpeed}
                isDisabled={!isDrcActive || !canPublish || !isMqttConnected}
                onChange={(v) => {
                  if (v) onChangeDrcMaxSpeed(v);
                }}
                width="100%"
              />
            </VStack>

            <Divider />

            <VStack gap={2} width="100%">
              <HStack justify="between" align="center" width="100%">
                <HStack align="center" gap={1.5}>
                  <Icon icon={Keyboard} size="xsm" color="secondary" />
                  <Text type="supporting">键盘飞控 (WASD / QE / ↑↓ / RF)</Text>
                </HStack>
                <Switch
                  label="键盘飞控"
                  value={keyboardEnabled}
                  onChange={onChangeKeyboardEnabled}
                />
              </HStack>

              <HStack justify="between" align="center" width="100%">
                <HStack align="center" gap={1.5}>
                  <Icon icon={Gamepad2} size="xsm" color="secondary" />
                  <Text type="supporting" color="secondary">
                    物理手柄 (Gamepad)
                  </Text>
                </HStack>
                <Badge
                  variant={gamepadName ? "success" : "neutral"}
                  label={gamepadName ? "已接入" : "未检测到"}
                />
              </HStack>
            </VStack>
          </>
        )}

        {tab === "payload" && (
          <>
            <VStack gap={2} width="100%">
              <Selector
                size="sm"
                label="当前负载 (payload_index)"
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
            </VStack>

            <Divider />

            <VStack gap={2} width="100%">
              <Text type="supporting" color="secondary" weight="semibold">
                图传推流与清晰度
              </Text>
              <Button
                size="sm"
                variant="secondary"
                width="100%"
                icon={<Icon icon={Settings2} size="xsm" />}
                label="配置拉流 / 推流地址"
                onClick={onOpenStreamConfig}
              />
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

              <Selector
                size="sm"
                label="图传清晰度"
                options={QUALITY_OPTIONS}
                value={String(streamQuality)}
                onChange={(v) => {
                  if (v != null) onChangeStreamQuality(Number(v));
                }}
                width="100%"
              />

              <Grid columns={2} gap={2}>
                <Button
                  size="sm"
                  variant="secondary"
                  width="100%"
                  label="机场舱内 FPV"
                  isDisabled={!canPublish || !isMqttConnected}
                  onClick={() => onSwitchDockFpv(0)}
                />
                <Button
                  size="sm"
                  variant="secondary"
                  width="100%"
                  label="机场舱外 FPV"
                  isDisabled={!canPublish || !isMqttConnected}
                  onClick={() => onSwitchDockFpv(1)}
                />
              </Grid>
            </VStack>
          </>
        )}

        {tab === "logs" && (
          <VStack gap={1.5} width="100%">
            {!drcSession || drcSession.logs.length === 0 ? (
              <Text type="supporting" color="secondary">
                暂无回执记录。
              </Text>
            ) : (
              drcSession.logs.map((entry) => (
                <HStack
                  key={entry.id}
                  gap={1.5}
                  align="start"
                  width="100%"
                  padding={2}
                  className="rounded-md border border-white/10 bg-black/30"
                >
                  <StatusDot
                    variant={
                      entry.level === "error"
                        ? "error"
                        : entry.level === "warning"
                          ? "warning"
                          : entry.level === "success"
                            ? "success"
                            : "neutral"
                    }
                    label={entry.level}
                  />
                  <VStack gap={0.5} className="min-w-0 flex-1">
                    <Text type="supporting" className="break-all">
                      {entry.text}
                    </Text>
                    <Code color="secondary">{formatTime(entry.timestamp)}</Code>
                  </VStack>
                </HStack>
              ))
            )}
          </VStack>
        )}
      </VStack>
    </VStack>
  );
}
