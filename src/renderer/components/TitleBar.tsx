import { Button } from "@astryxdesign/core/Button";
import { Divider } from "@astryxdesign/core/Divider";
import { Heading } from "@astryxdesign/core/Heading";
import { Icon } from "@astryxdesign/core/Icon";
import { IconButton } from "@astryxdesign/core/IconButton";
import { LayoutHeader } from "@astryxdesign/core/Layout";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { Selector } from "@astryxdesign/core/Selector";
import { HStack } from "@astryxdesign/core/Stack";
import { StatusDot } from "@astryxdesign/core/StatusDot";
import { Text } from "@astryxdesign/core/Text";
import type { CloudConfig } from "@shared/dji";
import type { MqttStatusEvent, ThemeMode, WorkMode } from "@shared/ipc";
import {
  Cloud,
  Copy,
  Lock,
  Minus,
  Moon,
  PlaneTakeoff,
  Plus,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Square,
  Sun,
  X,
} from "lucide-react";
import { useMemo } from "react";
import { useWindowState } from "@/hooks/useWindowState";

interface TitleBarProps {
  currentPath: string;
  clouds: CloudConfig[];
  activeCloudId: string | null;
  status: MqttStatusEvent;
  workMode: WorkMode;
  colorMode: ThemeMode;
  onNavigate: (path: string) => void;
  onChangeWorkMode: (mode: WorkMode) => void;
  onToggleColorMode: () => void;
  onSwitchCloud: (id: string) => void;
  onAddCloud: () => void;
  onReconnect: () => void;
  onGoHome: () => void;
}

const STATUS_TEXT: Record<MqttStatusEvent["state"], string> = {
  connecting: "连接中",
  connected: "已连接",
  reconnecting: "重连中",
  disconnected: "未连接",
  error: "连接异常",
};

const WORK_MODE_OPTIONS: Array<{ value: WorkMode; label: string; description: string }> = [
  { value: "observer", label: "只读观测", description: "安全锁：禁止发送任何下行控制指令" },
  { value: "active", label: "主动调试", description: "允许手动下发指令与 DRC 操控" },
  { value: "auto-responder", label: "接管应答", description: "允许下发并接管设备端请求应答" },
];

function statusDotVariant(
  state: MqttStatusEvent["state"],
): "success" | "warning" | "error" | "neutral" {
  switch (state) {
    case "connected":
      return "success";
    case "connecting":
    case "reconnecting":
      return "warning";
    case "error":
      return "error";
    default:
      return "neutral";
  }
}

export const TitleBar = ({
  currentPath,
  clouds,
  activeCloudId,
  status,
  workMode,
  colorMode,
  onNavigate,
  onChangeWorkMode,
  onToggleColorMode,
  onSwitchCloud,
  onAddCloud,
  onReconnect,
  onGoHome,
}: TitleBarProps) => {
  const { hasNativeWindowControls } = window.commands;
  const { maximized, fullScreen } = useWindowState();
  const reserveTrafficLightSpace = hasNativeWindowControls && !fullScreen;

  const cloudOptions = useMemo(
    () =>
      clouds.map((cloud) => ({
        value: cloud.id,
        label: cloud.name,
        description: cloud.brokerUrl,
      })),
    [clouds],
  );

  const isPulsing =
    status.state === "connected" ||
    status.state === "connecting" ||
    status.state === "reconnecting";

  const hasActiveCloud = activeCloudId != null && clouds.some((c) => c.id === activeCloudId);

  const workModeIcon =
    workMode === "observer" ? Lock : workMode === "active" ? ShieldCheck : ShieldAlert;
  const workModeColor =
    workMode === "observer" ? "success" : workMode === "active" ? "accent" : "warning";

  return (
    <LayoutHeader hasDivider padding={0} label="顶部导航栏">
      <HStack
        className={reserveTrafficLightSpace ? "title-bar ps-20" : "title-bar"}
        width="100%"
        height={48}
        align="center"
        justify="between"
        gap={3}
        paddingInlineStart={reserveTrafficLightSpace ? undefined : 3}
        paddingInlineEnd={3}
      >
        <HStack className="no-drag" align="center" gap={3}>
          <HStack align="center" gap={1.5}>
            <IconButton
              label="返回机场总览"
              variant="ghost"
              size="sm"
              icon={<Icon icon={PlaneTakeoff} size="md" color="accent" />}
              onClick={onGoHome}
            />
            <Heading level={5}>LumiDock</Heading>
          </HStack>

          <SegmentedControl
            size="sm"
            label="主工作区切换"
            value={
              currentPath.startsWith("/topology")
                ? "/topology"
                : currentPath.startsWith("/hms")
                  ? "/hms"
                  : currentPath.startsWith("/media")
                    ? "/media"
                    : currentPath.startsWith("/inspector")
                      ? "/inspector"
                      : "/"
            }
            onChange={onNavigate}
          >
            <SegmentedControlItem value="/" label="舰队" />
            <SegmentedControlItem value="/topology" label="拓扑树" />
            <SegmentedControlItem value="/hms" label="HMS 告警" />
            <SegmentedControlItem value="/media" label="媒体库" />
            <SegmentedControlItem value="/inspector" label="协议实验室" />
          </SegmentedControl>
        </HStack>

        <HStack className="no-drag" align="center" gap={2}>
          {/* 组 1：环境与连接状态 */}
          <HStack align="center" gap={1}>
            {clouds.length > 0 ? (
              <>
                <Selector
                  label="切换 DJI Cloud"
                  isLabelHidden
                  size="sm"
                  variant="secondary"
                  width={156}
                  startIcon={<Icon icon={Cloud} size="xsm" color="accent" />}
                  options={cloudOptions}
                  value={activeCloudId ?? undefined}
                  onChange={(next) => {
                    if (next) onSwitchCloud(next);
                  }}
                />
                <HStack align="center" gap={1.5} paddingInline={1.5}>
                  <StatusDot
                    variant={statusDotVariant(status.state)}
                    label={STATUS_TEXT[status.state]}
                    isPulsing={isPulsing}
                  />
                  <Text type="supporting" color="secondary" weight="medium">
                    {STATUS_TEXT[status.state]}
                  </Text>
                </HStack>
                {hasActiveCloud && (
                  <IconButton
                    label="重新连接"
                    variant="ghost"
                    size="sm"
                    icon={<Icon icon={RefreshCw} size="xsm" />}
                    onClick={onReconnect}
                  />
                )}
                <IconButton
                  label="新增 Cloud"
                  variant="ghost"
                  size="sm"
                  icon={<Icon icon={Plus} size="xsm" />}
                  onClick={onAddCloud}
                />
              </>
            ) : (
              <Button
                label="新增 Cloud"
                variant="secondary"
                size="sm"
                icon={<Icon icon={Plus} size="xsm" />}
                onClick={onAddCloud}
              />
            )}
          </HStack>

          <HStack height={18} align="center">
            <Divider orientation="vertical" />
          </HStack>

          {/* 组 2：安全模式锁 */}
          <Selector
            label="工作模式"
            isLabelHidden
            size="sm"
            variant="secondary"
            width={126}
            startIcon={<Icon icon={workModeIcon} size="xsm" color={workModeColor} />}
            options={WORK_MODE_OPTIONS}
            value={workMode}
            onChange={(next) => {
              if (next === "observer" || next === "active" || next === "auto-responder") {
                onChangeWorkMode(next);
              }
            }}
          />

          <HStack height={18} align="center">
            <Divider orientation="vertical" />
          </HStack>

          {/* 组 3：明暗主题 */}
          <IconButton
            label={colorMode === "dark" ? "切换亮色模式" : "切换暗色模式"}
            variant="ghost"
            size="sm"
            icon={<Icon icon={colorMode === "dark" ? Sun : Moon} size="xsm" />}
            onClick={onToggleColorMode}
          />

          {!hasNativeWindowControls && (
            <>
              <HStack height={18} align="center">
                <Divider orientation="vertical" />
              </HStack>

              <HStack align="center" gap={0.5}>
                <IconButton
                  label="最小化"
                  variant="ghost"
                  size="sm"
                  icon={<Icon icon={Minus} size="xsm" />}
                  onClick={() => void window.commands.windowMinimize()}
                />
                <IconButton
                  label={maximized ? "还原" : "最大化"}
                  variant="ghost"
                  size="sm"
                  icon={<Icon icon={maximized ? Copy : Square} size="xsm" />}
                  onClick={() => void window.commands.windowMaximize()}
                />
                <IconButton
                  label="关闭"
                  variant="ghost"
                  size="sm"
                  icon={<Icon icon={X} size="xsm" />}
                  onClick={() => void window.commands.windowClose()}
                />
              </HStack>
            </>
          )}
        </HStack>
      </HStack>
    </LayoutHeader>
  );
};
