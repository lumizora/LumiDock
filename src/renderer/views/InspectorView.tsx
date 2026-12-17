import { Badge } from "@astryxdesign/core/Badge";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { Icon } from "@astryxdesign/core/Icon";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { HStack, VStack } from "@astryxdesign/core/Stack";
import { Activity } from "lucide-react";
import { useEffect, useState } from "react";
import { PacketStreamPanel } from "@/features/inspector/PacketStreamPanel";
import { ReplayActionButtons, ReplayPlaybackBar } from "@/features/inspector/ReplayToolbar";
import { TransactionChainPanel } from "@/features/inspector/TransactionChainPanel";
import { useThrottledValue } from "@/hooks/useThrottledValue";
import { useCloudStore } from "@/stores/cloudStore";
import { EMPTY_PACKET_STATS, usePacketStore } from "@/stores/packetStore";
import { OFFLINE_REPLAY_CLOUD_ID, useReplayStore } from "@/stores/replayStore";

type InspectorTab = "stream" | "transactions";

export const InspectorView = () => {
  const [tab, setTab] = useState<InspectorTab>("stream");
  const activeCloudId = useCloudStore((s) => s.activeCloudId);
  const hasReplaySession = useReplayStore((s) => s.records.length > 0);
  // 导入离线回放文件时自动切入独立回放视图，避免与在线 MQTT 实时流混杂
  const effectiveCloudId = hasReplaySession
    ? OFFLINE_REPLAY_CLOUD_ID
    : (activeCloudId ?? OFFLINE_REPLAY_CLOUD_ID);

  const rawStats = usePacketStore((s) => s.statsByCloud[effectiveCloudId] ?? EMPTY_PACKET_STATS);
  const refreshStats = usePacketStore((s) => s.refreshStats);
  const isPaused = usePacketStore((s) => s.isPaused);
  const setPaused = usePacketStore((s) => s.setPaused);
  const clearCloud = usePacketStore((s) => s.clearCloud);

  // 仅接收主进程轻量统计计数，按 500ms 节流触发视口刷新，保证点击交互零阻塞
  const stats = useThrottledValue(rawStats, 500);

  useEffect(() => {
    void refreshStats(effectiveCloudId);
  }, [effectiveCloudId, refreshStats]);

  return (
    <VStack gap={2}>
      <Card padding={2} elevation="none">
        <VStack gap={2}>
          <HStack justify="between" align="center" wrap="wrap" gap={2}>
            <HStack align="center" gap={2} wrap="wrap">
              <Icon icon={Activity} size="sm" color="accent" />
              <Heading level={4}>协议实验室</Heading>
              <Badge
                variant={hasReplaySession ? "purple" : activeCloudId ? "success" : "info"}
                label={hasReplaySession ? "离线回放视图" : activeCloudId ? "在线监测" : "离线模式"}
              />
              <SegmentedControl
                size="sm"
                label="分析视角"
                value={tab}
                onChange={(v) => setTab(v as InspectorTab)}
              >
                <SegmentedControlItem
                  value="stream"
                  label={`实时抓包流 (${stats.totalCount.toLocaleString()})`}
                />
                <SegmentedControlItem
                  value="transactions"
                  label={`双向 RPC 事务链 (${stats.rpcCount.toLocaleString()})`}
                />
              </SegmentedControl>
            </HStack>

            <ReplayActionButtons cloudId={effectiveCloudId} totalPackets={stats.totalCount} />
          </HStack>

          <ReplayPlaybackBar />
        </VStack>
      </Card>

      {tab === "stream" ? (
        <PacketStreamPanel
          key={effectiveCloudId}
          cloudId={effectiveCloudId}
          latestId={stats.latestId}
          totalInDb={stats.totalCount}
          isPaused={isPaused}
          onTogglePause={() => void setPaused(!isPaused)}
          onClear={() => void clearCloud(effectiveCloudId)}
        />
      ) : (
        <TransactionChainPanel
          key={effectiveCloudId}
          cloudId={effectiveCloudId}
          rpcCount={stats.rpcCount}
        />
      )}
    </VStack>
  );
};
