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
import { COVER_SHORT_MAP, DOCK_PROFILES, modeBadge } from "@shared/protocol";
import { Pencil, Thermometer, Trash2, Warehouse, Wind } from "lucide-react";
import { memo, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useShallow } from "zustand/react/shallow";
import { useDeviceStore } from "@/stores/deviceStore";
import { useUiStore } from "@/stores/uiStore";

interface AirportGridViewProps {
  cloud: CloudConfig;
  onEditCloud: () => void;
  onDeleteCloud: () => void;
}

interface DockSummaryCardProps {
  cloudId: string;
  dockSn: string;
  onOpenDock: (sn: string) => void;
}

/**
 * 单机场概览卡片：仅订阅卡片展示的原始字段（经 useShallow 浅比较），
 * 挂机时若展示数值未变化（仅 lastReport 刷新）则零重渲染、零 Fiber 分配。
 */
const DockSummaryCard = memo(({ cloudId, dockSn, onOpenDock }: DockSummaryCardProps) => {
  const card = useDeviceStore(
    useShallow((s) => {
      const dock = s.docksByCloud[cloudId]?.[dockSn];
      if (!dock) return null;
      return {
        name: dock.name,
        sn: dock.sn,
        generation: dock.generation,
        modeCode: dock.mode_code,
        coverState: dock.cover_state,
        droneInDock: dock.drone_in_dock,
        aircraftLabel: dock.sub_device?.device_model_key ?? dock.sub_device?.device_sn ?? "未绑定",
        battery: dock.aircraft?.battery.capacity_percent ?? null,
        windText: dock.wind_speed.toFixed(1),
        tempText: dock.environment_temperature.toFixed(1),
      };
    }),
  );

  const handleClick = useCallback(() => {
    onOpenDock(dockSn);
  }, [dockSn, onOpenDock]);

  if (!card) return null;

  const profile = card.generation ? DOCK_PROFILES[card.generation] : null;
  const mode = profile?.modeMap[card.modeCode] ?? modeBadge(card.modeCode);
  const cover = COVER_SHORT_MAP[card.coverState] ?? "状态未知";
  const droneText = card.droneInDock === 1 ? "舱内" : "舱外";

  return (
    <ClickableCard
      label={`打开 ${card.name} 监控详情`}
      padding={4}
      elevation="none"
      onClick={handleClick}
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
                  <Heading level={5}>{card.name}</Heading>
                  {profile && <Badge variant="neutral" label={profile.shortName} />}
                </HStack>
                <Text type="code" color="secondary">
                  {card.sn}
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
                <Text type="supporting" color="secondary" maxLines={1} hasTruncateTooltip={false}>
                  飞行器 ({card.aircraftLabel})
                </Text>
                <Text weight="semibold" hasTabularNumbers>
                  {droneText} ({card.battery == null ? "--" : `${card.battery}%`})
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
                  {card.windText} m/s
                </Text>
              </Text>
            </HStack>
            <HStack gap={1} align="center">
              <Icon icon={Thermometer} size="xsm" color="secondary" />
              <Text type="supporting" color="secondary" hasTabularNumbers>
                环温:{" "}
                <Text type="code" color="primary" weight="semibold">
                  {card.tempText} °C
                </Text>
              </Text>
            </HStack>
          </HStack>
        </VStack>
      </VStack>
    </ClickableCard>
  );
});

export const AirportGridView = ({ cloud, onEditCloud, onDeleteCloud }: AirportGridViewProps) => {
  const navigate = useNavigate();
  const query = useUiStore((s) => s.searchQuery);
  const setQuery = useUiStore((s) => s.setSearchQuery);

  // 仅订阅机场身份索引串（sn|name|gatewaySn|subSn），隔离高频 OSD 数值变动导致的整页重渲染
  const dockIndexKey = useDeviceStore((s) => {
    const map = s.docksByCloud[cloud.id];
    if (!map) return "";
    return Object.values(map)
      .sort((a, b) => a.sn.localeCompare(b.sn))
      .map((d) => `${d.sn}\0${d.name}\0${d.gatewaySn}\0${d.sub_device?.device_sn ?? ""}`)
      .join("\n");
  });

  const dockEntries = useMemo(() => {
    if (!dockIndexKey) return [];
    return dockIndexKey.split("\n").map((line) => {
      const [sn = "", name = "", gatewaySn = "", subSn = ""] = line.split("\0");
      return { sn, name, gatewaySn, subSn };
    });
  }, [dockIndexKey]);

  const filteredSns = useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q) return dockEntries.map((d) => d.sn);
    return dockEntries
      .filter(
        (d) =>
          d.name.toLowerCase().includes(q) ||
          d.sn.toLowerCase().includes(q) ||
          d.gatewaySn.toLowerCase().includes(q) ||
          d.subSn.toLowerCase().includes(q),
      )
      .map((d) => d.sn);
  }, [dockEntries, query]);

  const handleOpenDock = useCallback(
    (sn: string) => {
      void navigate(`/dock/${encodeURIComponent(sn)}`);
    },
    [navigate],
  );

  return (
    <VStack gap={5}>
      {/* Cloud 概览头部 */}
      <Card padding={4} elevation="none">
        <HStack justify="between" align="center" wrap="wrap" gap={4}>
          <VStack gap={1}>
            <HStack align="center" gap={2}>
              <Heading level={3}>{cloud.name}</Heading>
              <Badge variant="info" label={`${dockEntries.length} 个机场`} />
              <IconButton
                label="编辑 Cloud"
                variant="ghost"
                size="sm"
                icon={<Icon icon={Pencil} size="xsm" />}
                onClick={onEditCloud}
              />
              <IconButton
                label="删除 Cloud"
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
      {filteredSns.length === 0 ? (
        <Card padding={8} elevation="none">
          <EmptyState
            isCompact
            icon={<Icon icon={Warehouse} size="lg" color="secondary" />}
            title={dockEntries.length === 0 ? "等待机场上报" : "没有匹配的机场"}
            description={
              dockEntries.length === 0
                ? "该 Cloud 服务下暂未监听到任何机场设备（等待 MQTT 上报…）。"
                : "尝试清空或更换搜索关键字。"
            }
          />
        </Card>
      ) : (
        <Grid columns={{ minWidth: 320, max: 3 }} gap={4}>
          {filteredSns.map((sn) => (
            <DockSummaryCard key={sn} cloudId={cloud.id} dockSn={sn} onOpenDock={handleOpenDock} />
          ))}
        </Grid>
      )}
    </VStack>
  );
};
