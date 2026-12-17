import { Badge } from "@astryxdesign/core/Badge";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Heading } from "@astryxdesign/core/Heading";
import { Icon } from "@astryxdesign/core/Icon";
import { Item } from "@astryxdesign/core/Item";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { HStack, VStack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import { TextInput } from "@astryxdesign/core/TextInput";
import {
  buildHmsTroubleshootingReport,
  type HmsAlarmRecord,
  type HmsLevel,
} from "@shared/protocol";
import { ArrowUpRight, CheckCircle2, Download, ShieldAlert, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useCloudStore } from "@/stores/cloudStore";
import { useDeviceStore } from "@/stores/deviceStore";
import { OFFLINE_REPLAY_CLOUD_ID, useReplayStore } from "@/stores/replayStore";

const EMPTY_HMS: Record<string, HmsAlarmRecord> = {};

type HmsViewFilter = "active" | "all" | "critical";

function levelVariant(level: HmsLevel): "error" | "warning" | "info" {
  if (level === 2) return "error";
  if (level === 1) return "warning";
  return "info";
}

function formatClock(ts: number): string {
  const d = new Date(ts);
  return `${d.toTimeString().split(" ")[0]}.${String(d.getMilliseconds()).padStart(3, "0")}`;
}

export const HmsCenterView = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialSn = searchParams.get("sn") ?? "";

  const clouds = useCloudStore((s) => s.clouds);
  const activeCloudId = useCloudStore((s) => s.activeCloudId);
  const hasReplaySession = useReplayStore((s) => s.records.length > 0);
  const effectiveCloudId = hasReplaySession
    ? OFFLINE_REPLAY_CLOUD_ID
    : (activeCloudId ?? OFFLINE_REPLAY_CLOUD_ID);

  const hmsMap = useDeviceStore((s) => s.hmsByCloud[effectiveCloudId] ?? EMPTY_HMS);
  const clearInactiveHms = useDeviceStore((s) => s.clearInactiveHms);

  const [filter, setFilter] = useState<HmsViewFilter>("active");
  const [search, setSearch] = useState(initialSn);
  const [exportHint, setExportHint] = useState<{
    variant: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    if (!exportHint) return;
    const id = setTimeout(() => setExportHint(null), 5000);
    return () => clearTimeout(id);
  }, [exportHint]);

  const activeCloudName = useMemo(() => {
    if (hasReplaySession) return "离线回放会话";
    return clouds.find((c) => c.id === activeCloudId)?.name ?? "未命名环境";
  }, [activeCloudId, clouds, hasReplaySession]);

  const allAlarms = useMemo(
    () =>
      Object.values(hmsMap).sort((a, b) => {
        if (a.active !== b.active) return a.active ? -1 : 1;
        if (a.level !== b.level) return b.level - a.level;
        return b.lastSeen - a.lastSeen;
      }),
    [hmsMap],
  );

  const activeAlarms = useMemo(() => allAlarms.filter((a) => a.active), [allAlarms]);
  const inactiveCount = allAlarms.length - activeAlarms.length;
  const criticalCount = activeAlarms.filter((a) => a.level === 2).length;
  const warnCount = activeAlarms.filter((a) => a.level === 1).length;
  const infoCount = activeAlarms.filter((a) => a.level === 0).length;

  const filteredAlarms = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allAlarms.filter((alarm) => {
      if (filter === "active" && !alarm.active) return false;
      if (filter === "critical" && (!alarm.active || alarm.level !== 2)) return false;
      if (!q) return true;
      return (
        alarm.deviceSn.toLowerCase().includes(q) ||
        (alarm.gatewaySn?.toLowerCase().includes(q) ?? false) ||
        alarm.code.toLowerCase().includes(q) ||
        alarm.message.toLowerCase().includes(q) ||
        alarm.deviceDomainLabel.toLowerCase().includes(q)
      );
    });
  }, [allAlarms, filter, search]);

  const handleExportReport = async () => {
    const md = buildHmsTroubleshootingReport(allAlarms, activeCloudName);
    const res = await window.commands.hmsExportReport(md);
    if (res.ok) {
      setExportHint({ variant: "success", text: "已导出排障报告" });
    } else if (res.error && res.error !== "已取消导出") {
      setExportHint({ variant: "error", text: res.error });
    }
  };

  return (
    <VStack gap={2}>
      {/* 顶部合并栏：标题 + 实时分级统计 + 导出与清理 */}
      <Card padding={2} elevation="none">
        <HStack justify="between" align="center" wrap="wrap" gap={2}>
          <HStack align="center" gap={2} wrap="wrap">
            <Icon
              icon={ShieldAlert}
              size="sm"
              color={criticalCount > 0 ? "error" : warnCount > 0 ? "warning" : "success"}
            />
            <Heading level={4}>HMS 健康告警</Heading>
            <Badge variant="error" label={`警告 ${criticalCount}`} />
            <Badge variant="warning" label={`提醒 ${warnCount}`} />
            <Badge variant="info" label={`通知 ${infoCount}`} />
            {hasReplaySession && <Badge variant="purple" label="离线回放视图" />}
          </HStack>

          <HStack align="center" gap={1.5} wrap="wrap">
            {exportHint && <Badge variant={exportHint.variant} label={exportHint.text} />}
            <Button
              label="导出排障报告 (.md)"
              variant="secondary"
              size="sm"
              isDisabled={allAlarms.length === 0}
              icon={<Icon icon={Download} size="xsm" />}
              onClick={() => void handleExportReport()}
            />
            <Button
              label={`清理已消除 (${inactiveCount})`}
              variant="ghost"
              size="sm"
              isDisabled={inactiveCount === 0}
              icon={<Icon icon={Trash2} size="xsm" />}
              onClick={() => clearInactiveHms(effectiveCloudId)}
            />
          </HStack>
        </HStack>
      </Card>

      {/* 筛选栏 */}
      <Card padding={2} elevation="none">
        <HStack justify="between" align="center" wrap="wrap" gap={2}>
          <HStack align="center" gap={2} wrap="wrap">
            <SegmentedControl
              size="sm"
              label="告警筛选"
              value={filter}
              onChange={(v) => setFilter(v as HmsViewFilter)}
            >
              <SegmentedControlItem value="active" label={`活跃告警 (${activeAlarms.length})`} />
              <SegmentedControlItem value="critical" label={`仅警告 (${criticalCount})`} />
              <SegmentedControlItem value="all" label={`全部历史 (${allAlarms.length})`} />
            </SegmentedControl>

            <TextInput
              label="搜索告警"
              isLabelHidden
              type="search"
              startIcon="search"
              size="sm"
              width={280}
              hasClear
              placeholder="搜索设备 SN / 告警码 / 描述…"
              value={search}
              onChange={setSearch}
            />
          </HStack>

          <Text type="supporting" color="secondary" hasTabularNumbers>
            匹配 {filteredAlarms.length} 条
          </Text>
        </HStack>
      </Card>

      {/* 告警明细列表 */}
      <Card padding={2} elevation="none">
        {filteredAlarms.length === 0 ? (
          <VStack height="calc(100vh - 280px)" minHeight={240} align="center" justify="center">
            <EmptyState
              isCompact
              icon={<Icon icon={CheckCircle2} size="lg" color="success" />}
              title={activeAlarms.length === 0 ? "设备健康，暂无活跃 HMS 告警" : "没有匹配的告警"}
              description={
                activeAlarms.length === 0
                  ? "监听到机场、飞行器、O4 地面站、中继或移动电源的 hms 事件后，会自动按官方字典翻译并聚合在此处。"
                  : "请放宽等级筛选或清空搜索关键词。"
              }
            />
          </VStack>
        ) : (
          <VStack gap={1} height="calc(100vh - 280px)" minHeight={240} isScrollable>
            {filteredAlarms.map((alarm) => (
              <Item
                key={alarm.id}
                density="compact"
                startContent={
                  <HStack align="center" gap={1.5}>
                    <Badge variant={levelVariant(alarm.level)} label={alarm.levelLabel} />
                    <Badge
                      variant={alarm.active ? "neutral" : "success"}
                      label={alarm.active ? (alarm.inTheSky ? "飞行中" : "地面") : "已消除"}
                    />
                  </HStack>
                }
                label={
                  <Text weight="semibold" maxLines={2} hasTruncateTooltip={false}>
                    {alarm.message}
                  </Text>
                }
                description={`${alarm.deviceSn} · ${alarm.deviceDomainLabel} · ${alarm.code} · ${alarm.moduleLabel}`}
                endContent={
                  <HStack align="center" gap={2}>
                    <Text type="code" color="secondary" hasTabularNumbers>
                      {formatClock(alarm.lastSeen)}
                    </Text>
                    <Button
                      label="查报文"
                      variant="ghost"
                      size="sm"
                      icon={<Icon icon={ArrowUpRight} size="xsm" />}
                      onClick={() =>
                        void navigate(`/inspector?sn=${encodeURIComponent(alarm.deviceSn)}`)
                      }
                    />
                  </HStack>
                }
              />
            ))}
          </VStack>
        )}
      </Card>
    </VStack>
  );
};
