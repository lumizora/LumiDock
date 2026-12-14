import { Badge } from "@astryxdesign/core/Badge";
import { Card } from "@astryxdesign/core/Card";
import { ClickableCard } from "@astryxdesign/core/ClickableCard";
import { Divider } from "@astryxdesign/core/Divider";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Grid } from "@astryxdesign/core/Grid";
import { Heading } from "@astryxdesign/core/Heading";
import { Icon } from "@astryxdesign/core/Icon";
import { IconButton } from "@astryxdesign/core/IconButton";
import { HStack, VStack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import { TextInput } from "@astryxdesign/core/TextInput";
import type { CloudConfig } from "@shared/dji";
import { COVER_SHORT_MAP, DOCK_PROFILES, type MonitoredDock, modeBadge } from "@shared/protocol";
import { Pencil, Thermometer, Trash2, Warehouse, Wind } from "lucide-react";
import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useDeviceStore } from "@/stores/deviceStore";
import { useUiStore } from "@/stores/uiStore";

interface AirportGridViewProps {
  cloud: CloudConfig;
  onEditCloud: () => void;
  onDeleteCloud: () => void;
}

const EMPTY_DOCKS: Record<string, MonitoredDock> = {};

export const AirportGridView = ({ cloud, onEditCloud, onDeleteCloud }: AirportGridViewProps) => {
  const navigate = useNavigate();
  const query = useUiStore((s) => s.searchQuery);
  const setQuery = useUiStore((s) => s.setSearchQuery);
  const docksMap = useDeviceStore((s) => s.docksByCloud[cloud.id] ?? EMPTY_DOCKS);

  const docks = useMemo(
    () => Object.values(docksMap).sort((a, b) => a.sn.localeCompare(b.sn)),
    [docksMap],
  );

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q) return docks;
    return docks.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.sn.toLowerCase().includes(q) ||
        d.gatewaySn.toLowerCase().includes(q) ||
        d.sub_device?.device_sn.toLowerCase().includes(q),
    );
  }, [docks, query]);

  return (
    <VStack gap={5}>
      {/* Cloud 概览头部 */}
      <Card padding={4} elevation="none">
        <HStack justify="between" align="center" wrap="wrap" gap={4}>
          <VStack gap={1}>
            <HStack align="center" gap={2}>
              <Heading level={3}>{cloud.name}</Heading>
              <Badge variant="info" label={`${docks.length} 个机场`} />
              <IconButton
                label="编辑 Cloud"
                tooltip="编辑当前 Cloud"
                variant="ghost"
                size="sm"
                icon={<Icon icon={Pencil} size="xsm" />}
                onClick={onEditCloud}
              />
              <IconButton
                label="删除 Cloud"
                tooltip="删除当前 Cloud"
                variant="ghost"
                size="sm"
                icon={<Icon icon={Trash2} size="xsm" />}
                onClick={onDeleteCloud}
              />
            </HStack>
            <HStack align="center" gap={2} wrap="wrap">
              <Text type="supporting" color="secondary">
                Broker:{" "}
                <Text type="code" color="primary" weight="medium">
                  {cloud.brokerUrl}
                </Text>
              </Text>
              <Text type="supporting" color="secondary">
                •
              </Text>
              <Text type="supporting" color="secondary">
                User:{" "}
                <Text type="code" color="primary" weight="medium">
                  {cloud.username || "未配置"}
                </Text>
              </Text>
            </HStack>
          </VStack>

          <TextInput
            label="搜索机场"
            isLabelHidden
            type="search"
            startIcon="search"
            size="sm"
            value={query}
            onChange={setQuery}
            placeholder="搜索机场名称或 SN 码..."
            hasClear
            width={256}
          />
        </HStack>
      </Card>

      {/* 机场卡片网格 */}
      {filtered.length === 0 ? (
        <Card padding={8} elevation="none">
          <EmptyState
            isCompact
            icon={<Icon icon={Warehouse} size="lg" color="secondary" />}
            title={docks.length === 0 ? "等待机场上报" : "没有匹配的机场"}
            description={
              docks.length === 0
                ? "该 Cloud 服务下暂未监听到任何机场设备（等待 MQTT 上报…）。"
                : "尝试清空或更换搜索关键字。"
            }
          />
        </Card>
      ) : (
        <Grid columns={{ minWidth: 320, max: 3 }} gap={4}>
          {filtered.map((dock) => {
            const profile = dock.generation ? DOCK_PROFILES[dock.generation] : null;
            const mode = profile?.modeMap[dock.mode_code] ?? modeBadge(dock.mode_code);
            const cover = COVER_SHORT_MAP[dock.cover_state] ?? "状态未知";
            const droneText = dock.drone_in_dock === 1 ? "舱内" : "舱外";
            const aircraftLabel =
              dock.sub_device?.device_model_key ?? dock.sub_device?.device_sn ?? "未绑定";
            const battery = dock.aircraft?.battery.capacity_percent;

            return (
              <ClickableCard
                key={dock.sn}
                label={`打开 ${dock.name} 监控详情`}
                padding={4}
                elevation="none"
                onClick={() => navigate(`/dock/${encodeURIComponent(dock.sn)}`)}
              >
                <VStack gap={3} height="100%" justify="between">
                  <VStack gap={3}>
                    <HStack justify="between" align="start" gap={2}>
                      <HStack align="center" gap={2}>
                        <Card variant="blue" padding={2} elevation="none">
                          <Icon icon={Warehouse} size="sm" color="blue" />
                        </Card>
                        <VStack gap={0}>
                          <HStack align="center" gap={1.5}>
                            <Heading level={5}>{dock.name}</Heading>
                            {profile && <Badge variant="neutral" label={profile.shortName} />}
                          </HStack>
                          <Text type="code" color="secondary">
                            {dock.sn}
                          </Text>
                        </VStack>
                      </HStack>
                      <Badge variant={mode.variant} label={mode.text} />
                    </HStack>

                    <Grid columns={2} gap={2} align="stretch">
                      <Card variant="muted" padding={2} elevation="none">
                        <VStack gap={0.5}>
                          <Text type="supporting" color="secondary">
                            机场舱门
                          </Text>
                          <Text weight="semibold">{cover}</Text>
                        </VStack>
                      </Card>
                      <Card variant="muted" padding={2} elevation="none">
                        <VStack gap={0.5}>
                          <Text type="supporting" color="secondary" maxLines={1}>
                            飞行器 ({aircraftLabel})
                          </Text>
                          <Text weight="semibold" hasTabularNumbers>
                            {droneText} ({battery == null ? "--" : `${battery}%`})
                          </Text>
                        </VStack>
                      </Card>
                    </Grid>
                  </VStack>

                  <VStack gap={2}>
                    <Divider />
                    <HStack gap={5} align="center">
                      <HStack gap={1} align="center">
                        <Icon icon={Wind} size="xsm" color="secondary" />
                        <Text type="supporting" color="secondary" hasTabularNumbers>
                          风速:{" "}
                          <Text type="code" color="primary" weight="semibold">
                            {dock.wind_speed.toFixed(1)} m/s
                          </Text>
                        </Text>
                      </HStack>
                      <HStack gap={1} align="center">
                        <Icon icon={Thermometer} size="xsm" color="secondary" />
                        <Text type="supporting" color="secondary" hasTabularNumbers>
                          环温:{" "}
                          <Text type="code" color="primary" weight="semibold">
                            {dock.environment_temperature.toFixed(1)} °C
                          </Text>
                        </Text>
                      </HStack>
                    </HStack>
                  </VStack>
                </VStack>
              </ClickableCard>
            );
          })}
        </Grid>
      )}
    </VStack>
  );
};
