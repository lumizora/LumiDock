import { Button } from "@astryxdesign/core/Button";
import { Heading } from "@astryxdesign/core/Heading";
import { Icon } from "@astryxdesign/core/Icon";
import { IconButton } from "@astryxdesign/core/IconButton";
import { LayoutHeader } from "@astryxdesign/core/Layout";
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
  Pencil,
  PlaneTakeoff,
  Plus,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Square,
  Sun,
  Trash2,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

interface TitleBarProps {
  clouds: CloudConfig[];
  activeCloudId: string | null;
  status: MqttStatusEvent;
  workMode: WorkMode;
  colorMode: ThemeMode;
  onChangeWorkMode: (mode: WorkMode) => void;
  onToggleColorMode: () => void;
  onSwitchCloud: (id: string) => void;
  onAddCloud: () => void;
  onEditCloud: () => void;
  onDeleteCloud: () => void;
  onReconnect: () => void;
  onGoHome: () => void;
}

const STATUS_TEXT: Record<MqttStatusEvent["state"], string> = {
  connecting: "连接中…",
  connected: "已连接 MQTT 5.0",
  reconnecting: "重连中…",
  disconnected: "未连接",
  error: "连接错误",
};

const WORK_MODE_OPTIONS: Array<{ value: WorkMode; label: string; description: string }> = [
  { value: "observer", label: "只读观测", description: "安全锁：主进程拦截所有下行发布" },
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
  clouds,
  activeCloudId,
  status,
  workMode,
  colorMode,
  onChangeWorkMode,
  onToggleColorMode,
  onSwitchCloud,
  onAddCloud,
  onEditCloud,
  onDeleteCloud,
  onReconnect,
  onGoHome,
}: TitleBarProps) => {
  const [maximized, setMaximized] = useState(false);

  useEffect(() => {
    return window.commands.onMaximizeChange((next) => setMaximized(next));
  }, []);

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
        className="title-bar"
        width="100%"
        height={48}
        align="center"
        justify="between"
        gap={3}
        paddingInline={3}
      >
        <HStack className="no-drag" align="center" gap={2}>
          <IconButton
            label="返回机场总览"
            tooltip="返回机场总览"
            variant="ghost"
            size="sm"
            icon={<Icon icon={PlaneTakeoff} size="md" color="accent" />}
            onClick={onGoHome}
          />
          <Heading level={5}>Lumi · DJI Cloud</Heading>
        </HStack>

        <HStack className="no-drag" align="center" gap={2}>
          {/* MQTT 状态指示 */}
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

          {/* 全局工作模式 / 安全锁 */}
          <Selector
            label="工作模式"
            isLabelHidden
            size="sm"
            variant="secondary"
            width={134}
            startIcon={<Icon icon={workModeIcon} size="xsm" color={workModeColor} />}
            options={WORK_MODE_OPTIONS}
            value={workMode}
            onChange={(next) => {
              if (next === "observer" || next === "active" || next === "auto-responder") {
                onChangeWorkMode(next);
              }
            }}
          />

          {/* Cloud 切换与编辑删除 */}
          {clouds.length > 0 && (
            <HStack align="center" gap={1}>
              <Selector
                label="切换 DJI Cloud"
                isLabelHidden
                size="sm"
                variant="secondary"
                width={170}
                startIcon={<Icon icon={Cloud} size="xsm" color="accent" />}
                options={cloudOptions}
                value={activeCloudId ?? undefined}
                onChange={(next) => {
                  if (next) onSwitchCloud(next);
                }}
              />
              {hasActiveCloud && (
                <>
                  <IconButton
                    label="编辑当前 Cloud"
                    tooltip="编辑当前 Cloud"
                    variant="ghost"
                    size="sm"
                    icon={<Icon icon={Pencil} size="xsm" />}
                    onClick={onEditCloud}
                  />
                  <IconButton
                    label="重新连接"
                    tooltip="重新连接 MQTT"
                    variant="ghost"
                    size="sm"
                    icon={<Icon icon={RefreshCw} size="xsm" />}
                    onClick={onReconnect}
                  />
                  <IconButton
                    label="删除当前 Cloud"
                    tooltip="删除当前 Cloud"
                    variant="ghost"
                    size="sm"
                    icon={<Icon icon={Trash2} size="xsm" />}
                    onClick={onDeleteCloud}
                  />
                </>
              )}
            </HStack>
          )}

          <Button
            label="新增 Cloud"
            variant="primary"
            size="sm"
            icon={<Icon icon={Plus} size="xsm" />}
            onClick={onAddCloud}
          />

          <IconButton
            label={colorMode === "dark" ? "切换亮色模式" : "切换暗色模式"}
            tooltip={colorMode === "dark" ? "切换亮色模式" : "切换暗色模式"}
            variant="ghost"
            size="sm"
            icon={<Icon icon={colorMode === "dark" ? Sun : Moon} size="xsm" />}
            onClick={onToggleColorMode}
          />

          {/* 窗口控制 */}
          <HStack align="center" gap={0.5} paddingInlineStart={1}>
            <IconButton
              label="最小化"
              tooltip="最小化"
              variant="ghost"
              size="sm"
              icon={<Icon icon={Minus} size="xsm" />}
              onClick={() => void window.commands.windowMinimize()}
            />
            <IconButton
              label={maximized ? "还原" : "最大化"}
              tooltip={maximized ? "还原" : "最大化"}
              variant="ghost"
              size="sm"
              icon={<Icon icon={maximized ? Copy : Square} size="xsm" />}
              onClick={() => void window.commands.windowMaximize()}
            />
            <IconButton
              label="关闭"
              tooltip="关闭"
              variant="ghost"
              size="sm"
              icon={<Icon icon={X} size="xsm" />}
              onClick={() => void window.commands.windowClose()}
            />
          </HStack>
        </HStack>
      </HStack>
    </LayoutHeader>
  );
};
