import { Badge } from "@astryxdesign/core/Badge";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { CodeBlock } from "@astryxdesign/core/CodeBlock";
import { Divider } from "@astryxdesign/core/Divider";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Grid } from "@astryxdesign/core/Grid";
import { Heading } from "@astryxdesign/core/Heading";
import { Icon } from "@astryxdesign/core/Icon";
import { Item } from "@astryxdesign/core/Item";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { Selector } from "@astryxdesign/core/Selector";
import { HStack, VStack } from "@astryxdesign/core/Stack";
import { Switch } from "@astryxdesign/core/Switch";
import { Text } from "@astryxdesign/core/Text";
import { TextInput } from "@astryxdesign/core/TextInput";
import {
  computeJsonDiff,
  DOCK_PROFILES,
  detectDockGeneration,
  lookupErrorCode,
  type PacketChannel,
  type PacketDetailResult,
  type PacketDirection,
  type PacketSummary,
  parsePayloadForProfile,
} from "@shared/protocol";
import { useVirtualizer } from "@tanstack/react-virtual";
import { ArrowDownLeft, ArrowUpRight, GitCompare, Pause, Play, Radio, Trash2 } from "lucide-react";
import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useUiStore } from "@/stores/uiStore";

interface PacketStreamPanelProps {
  cloudId: string;
  latestId: number;
  totalInDb: number;
  isPaused: boolean;
  onTogglePause: () => void;
  onClear: () => void;
}

const CHANNEL_OPTIONS: Array<{ value: string; label: string }> = [
  { value: "all", label: "全部频道" },
  { value: "osd", label: "osd (遥测)" },
  { value: "state", label: "state (状态)" },
  { value: "services", label: "services (指令下发)" },
  { value: "services_reply", label: "services_reply (指令回包)" },
  { value: "requests", label: "requests (设备请求)" },
  { value: "requests_reply", label: "requests_reply (请求应答)" },
  { value: "events", label: "events (事件)" },
  { value: "events_reply", label: "events_reply (事件应答)" },
  { value: "status", label: "status (拓扑/上下线)" },
  { value: "status_reply", label: "status_reply" },
  { value: "drc_up", label: "drc/up" },
  { value: "drc_down", label: "drc/down" },
];

const ROW_HEIGHT = 36;
const WINDOW_OVERSCAN = 24;
const WINDOW_FETCH_SIZE = 90;
const MAX_RENDERED_JSON_CHARS = 64_000;

type DetailTab = "json" | "diff" | "parsed";

function formatClock(ts: number): string {
  const d = new Date(ts);
  return `${d.toTimeString().split(" ")[0]}.${String(d.getMilliseconds()).padStart(3, "0")}`;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes}B`;
  return `${(bytes / 1024).toFixed(1)}KB`;
}

function channelBadgeVariant(
  channel: PacketChannel,
): "info" | "success" | "warning" | "error" | "purple" | "neutral" {
  switch (channel) {
    case "services":
    case "services_reply":
      return "info";
    case "requests":
    case "requests_reply":
      return "purple";
    case "events":
    case "events_reply":
      return "warning";
    case "status":
    case "status_reply":
      return "success";
    default:
      return "neutral";
  }
}

function safeParseJson(raw: string): Record<string, unknown> | null {
  try {
    const val = JSON.parse(raw);
    return val && typeof val === "object" && !Array.isArray(val)
      ? (val as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

export const PacketStreamPanel = ({
  cloudId,
  latestId,
  totalInDb,
  isPaused,
  onTogglePause,
  onClear,
}: PacketStreamPanelProps) => {
  const [searchParams] = useSearchParams();
  const initialSn = searchParams.get("sn") ?? "";
  const [channelFilter, setChannelFilter] = useState<string>("all");
  const [directionFilter, setDirectionFilter] = useState<string>("all");
  const [search, setSearch] = useState(initialSn);
  const [searchBody, setSearchBody] = useState(false);
  const autoTail = useUiStore((s) => s.inspectorAutoTail);
  const setAutoTail = useUiStore((s) => s.setInspectorAutoTail);

  const [matchedTotal, setMatchedTotal] = useState(0);
  const [windowOffset, setWindowOffset] = useState(0);
  const [windowItems, setWindowItems] = useState<PacketSummary[]>([]);

  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [detail, setDetail] = useState<PacketDetailResult>({ packet: null, prevComparable: null });
  const [detailTab, setDetailTab] = useState<DetailTab>("json");

  const deferredSearch = useDeferredValue(search);
  const scrollRef = useRef<HTMLElement>(null);
  const reqSeqRef = useRef(0);
  const lastTailIdRef = useRef(0);

  const virtualizer = useVirtualizer({
    count: matchedTotal,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => ROW_HEIGHT,
    overscan: 8,
  });

  const virtualItems = virtualizer.getVirtualItems();
  const firstVisibleIdx = virtualItems.length > 0 ? virtualItems[0]!.index : 0;
  const paddingTop = virtualItems.length > 0 ? virtualItems[0]!.start : 0;
  const paddingBottom =
    virtualItems.length > 0
      ? Math.max(0, virtualizer.getTotalSize() - virtualItems[virtualItems.length - 1]!.end)
      : 0;

  // 切换数据源（在线 Cloud ↔ 离线回放）时重置选中项与滚动位置
  useEffect(() => {
    void cloudId;
    setSelectedId(null);
    setDetail({ packet: null, prevComparable: null });
    lastTailIdRef.current = 0;
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, [cloudId]);

  // 非 autoTail 模式下按滚动位置计算分页起点（order: "asc" 尾部追加，刷新时不改 scrollTop，阅读旧帧绝不跳动）；
  // autoTail 模式下由 SQLite 用 tail:true 一步定位末尾，并随新帧自动滚动到底部。
  const pagedOffset = autoTail
    ? 0
    : Math.max(0, Math.floor(firstVisibleIdx / 20) * 20 - WINDOW_OVERSCAN);

  useEffect(() => {
    void latestId;
    void totalInDb;
    const seq = ++reqSeqRef.current;
    let cancelled = false;

    void window.commands
      .packetsQueryWindow({
        cloudId,
        offset: pagedOffset,
        limit: WINDOW_FETCH_SIZE,
        tail: autoTail,
        order: "asc",
        channel: channelFilter as PacketChannel | "all",
        direction: directionFilter as PacketDirection | "all",
        search: deferredSearch,
        searchBody,
      })
      .then((res) => {
        if (cancelled || seq !== reqSeqRef.current) return;
        setMatchedTotal(res.totalCount);
        setWindowOffset(res.offset);
        setWindowItems(res.items);

        if (autoTail && res.items.length > 0) {
          const newestId = res.items[res.items.length - 1]!.id;
          if (newestId !== lastTailIdRef.current) {
            lastTailIdRef.current = newestId;
            requestAnimationFrame(() => {
              const el = scrollRef.current;
              if (el) el.scrollTop = el.scrollHeight;
            });
          }
        }
      });

    return () => {
      cancelled = true;
    };
  }, [
    autoTail,
    channelFilter,
    cloudId,
    deferredSearch,
    directionFilter,
    latestId,
    pagedOffset,
    searchBody,
    totalInDb,
  ]);

  // 点击某一行时按 id 从主进程 SQLite 亚毫秒懒加载完整正文 + 上一帧对照报文
  const handleSelectRow = (id: number) => {
    setSelectedId(id);
    void window.commands.packetsGetDetail(id).then((res) => {
      setDetail(res);
    });
  };

  const selectedPacket = detail.packet;
  const prevComparable = detail.prevComparable;

  const selectedJson = useMemo(
    () => (selectedPacket ? safeParseJson(selectedPacket.payload) : null),
    [selectedPacket],
  );

  const formattedJsonCode = useMemo(() => {
    if (!selectedPacket || detailTab !== "json") return "";
    const full = selectedJson ? JSON.stringify(selectedJson, null, 2) : selectedPacket.payload;
    if (full.length <= MAX_RENDERED_JSON_CHARS) return full;
    return `${full.slice(0, MAX_RENDERED_JSON_CHARS)}\n\n... (载荷超过 64 KB，已截断显示)`;
  }, [detailTab, selectedJson, selectedPacket]);

  const diffRows = useMemo(() => {
    if (detailTab !== "diff" || !selectedJson || !prevComparable) return [];
    const prevJson = safeParseJson(prevComparable.payload);
    if (!prevJson) return [];
    return computeJsonDiff(prevJson.data ?? prevJson, selectedJson.data ?? selectedJson);
  }, [detailTab, prevComparable, selectedJson]);

  const parsedRows = useMemo(() => {
    if (detailTab !== "parsed" || !selectedPacket || !selectedJson) return [];
    const sn = selectedPacket.sn ?? "";
    const data =
      selectedJson.data &&
      typeof selectedJson.data === "object" &&
      !Array.isArray(selectedJson.data)
        ? (selectedJson.data as Record<string, unknown>)
        : undefined;
    const gen = detectDockGeneration({ sn, data }) ?? "dock4";
    return parsePayloadForProfile(DOCK_PROFILES[gen], selectedJson);
  }, [detailTab, selectedJson, selectedPacket]);

  return (
    <VStack gap={2}>
      {/* 过滤工具栏 */}
      <Card padding={2} elevation="none">
        <HStack justify="between" align="center" wrap="wrap" gap={2}>
          <HStack align="center" gap={2} wrap="wrap">
            <Selector
              label="频道过滤"
              isLabelHidden
              size="sm"
              variant="secondary"
              width={175}
              options={CHANNEL_OPTIONS}
              value={channelFilter}
              onChange={(v) => {
                if (v) setChannelFilter(v);
              }}
            />
            <SegmentedControl
              size="sm"
              label="报文方向"
              value={directionFilter}
              onChange={setDirectionFilter}
            >
              <SegmentedControlItem value="all" label="全部" />
              <SegmentedControlItem value="up" label="上行 ↑" />
              <SegmentedControlItem value="down" label="下行 ↓" />
            </SegmentedControl>
            <TextInput
              label="搜索报文"
              isLabelHidden
              type="search"
              startIcon="search"
              size="sm"
              width={220}
              hasClear
              placeholder="搜索 SN / method / tid..."
              value={search}
              onChange={setSearch}
            />
            <Switch label="搜正文" size="sm" value={searchBody} onChange={setSearchBody} />
          </HStack>

          <HStack align="center" gap={2} wrap="wrap">
            <Switch label="跟随最新" size="sm" value={autoTail} onChange={setAutoTail} />
            <Badge
              variant="neutral"
              label={`命中 ${matchedTotal.toLocaleString()} / 总计 ${totalInDb.toLocaleString()}`}
            />
            <Button
              label={isPaused ? "恢复抓包" : "暂停抓包"}
              variant={isPaused ? "primary" : "secondary"}
              size="sm"
              icon={<Icon icon={isPaused ? Play : Pause} size="xsm" />}
              onClick={onTogglePause}
            />
            <Button
              label="清空"
              variant="ghost"
              size="sm"
              isDisabled={totalInDb === 0}
              icon={<Icon icon={Trash2} size="xsm" />}
              onClick={() => {
                setSelectedId(null);
                setDetail({ packet: null, prevComparable: null });
                setMatchedTotal(0);
                setWindowItems([]);
                onClear();
              }}
            />
          </HStack>
        </HStack>
      </Card>

      {/* 左右分栏：极简等高视口抓包表 + 按需正文检视器 */}
      <Grid columns={{ minWidth: 380, max: 2 }} gap={3} align="stretch">
        <Card padding={3} elevation="none">
          <VStack gap={2}>
            <HStack justify="between" align="center">
              <Heading level={5}>MQTT 抓包流</Heading>
              <Text type="supporting" color="secondary">
                共 {matchedTotal.toLocaleString()} 条匹配
              </Text>
            </HStack>
            <Divider />

            <VStack
              ref={scrollRef}
              height="calc(100vh - 332px)"
              minHeight={260}
              isScrollable
              onWheel={(e) => {
                // 用户向上滚动看历史报文时，自动解除「跟随最新」，防止拉回底部
                if (e.deltaY < 0 && autoTail) {
                  setAutoTail(false);
                }
              }}
            >
              {matchedTotal === 0 ? (
                <VStack height="100%" align="center" justify="center">
                  <EmptyState
                    isCompact
                    icon={<Icon icon={Radio} size="lg" color="secondary" />}
                    title="暂无匹配报文"
                    description="连接 MQTT Broker 或点击上方「导入 .jsonl 回放」即可开始分析。"
                  />
                </VStack>
              ) : (
                <>
                  {paddingTop > 0 && (
                    <VStack height={paddingTop} minHeight={paddingTop} className="shrink-0" />
                  )}
                  {virtualItems.map((vRow) => {
                    const localIdx = vRow.index - windowOffset;
                    const pkt =
                      localIdx >= 0 && localIdx < windowItems.length
                        ? windowItems[localIdx]
                        : undefined;

                    if (!pkt) {
                      return (
                        <VStack
                          key={`placeholder-${vRow.index}`}
                          height={ROW_HEIGHT}
                          minHeight={ROW_HEIGHT}
                          justify="center"
                          paddingInline={2}
                          className="shrink-0"
                        >
                          <Text type="supporting" color="secondary">
                            加载 #{vRow.index + 1}…
                          </Text>
                        </VStack>
                      );
                    }

                    const isSelected = selectedId === pkt.id;
                    const dirIcon = pkt.direction === "down" ? ArrowDownLeft : ArrowUpRight;
                    const dirColor = pkt.direction === "down" ? "accent" : "success";

                    return (
                      <VStack
                        key={pkt.id}
                        height={ROW_HEIGHT}
                        minHeight={ROW_HEIGHT}
                        justify="center"
                        className="shrink-0"
                      >
                        <Item
                          density="compact"
                          layout="inline"
                          isSelected={isSelected}
                          onClick={() => handleSelectRow(pkt.id)}
                          startContent={
                            <HStack align="center" gap={1.5}>
                              <Icon icon={dirIcon} size="xsm" color={dirColor} />
                              <Badge
                                variant={channelBadgeVariant(pkt.channel)}
                                label={pkt.channel}
                              />
                            </HStack>
                          }
                          label={
                            <Text type="code" weight="semibold" maxLines={1}>
                              {pkt.sn ?? "--"}
                            </Text>
                          }
                          description={
                            pkt.method ? (
                              <Text type="code" color="secondary" maxLines={1}>
                                {pkt.method}
                              </Text>
                            ) : undefined
                          }
                          endContent={
                            <HStack align="center" gap={1.5}>
                              {pkt.result != null && (
                                <Badge
                                  variant={pkt.result === 0 ? "success" : "error"}
                                  label={pkt.result === 0 ? "OK" : `${pkt.result}`}
                                />
                              )}
                              <Text type="code" color="secondary" hasTabularNumbers>
                                {formatBytes(pkt.byteSize)}
                              </Text>
                              <Text type="supporting" color="secondary" hasTabularNumbers>
                                {formatClock(pkt.timestamp)}
                              </Text>
                            </HStack>
                          }
                        />
                      </VStack>
                    );
                  })}
                  {paddingBottom > 0 && (
                    <VStack height={paddingBottom} minHeight={paddingBottom} className="shrink-0" />
                  )}
                </>
              )}
            </VStack>
          </VStack>
        </Card>

        {/* 右侧：按需加载的正文与 Diff 检视器 */}
        <Card padding={3} elevation="none">
          <VStack gap={2}>
            <HStack justify="between" align="center" wrap="wrap" gap={2}>
              <Heading level={5}>报文详情与相邻帧 Diff</Heading>
              <SegmentedControl
                size="sm"
                label="检视模式"
                value={detailTab}
                onChange={(v) => setDetailTab(v as DetailTab)}
              >
                <SegmentedControlItem value="json" label="JSON" />
                <SegmentedControlItem value="diff" label="相邻帧 Diff" />
                <SegmentedControlItem value="parsed" label="字段翻译" />
              </SegmentedControl>
            </HStack>
            <Divider />

            {!selectedPacket ? (
              <VStack height="calc(100vh - 332px)" minHeight={260} align="center" justify="center">
                <Text type="supporting" color="secondary">
                  点击左侧任意一条报文查看完整载荷、相邻帧差异对比与字段翻译。
                </Text>
              </VStack>
            ) : (
              <VStack gap={2}>
                <Card variant="muted" padding={2} elevation="none">
                  <VStack gap={1}>
                    <HStack justify="between" align="center" wrap="wrap" gap={2}>
                      <Text type="code" weight="semibold">
                        {selectedPacket.topic}
                      </Text>
                      <Text type="supporting" color="secondary" hasTabularNumbers>
                        #{selectedPacket.id} · {formatBytes(selectedPacket.byteSize)} ·{" "}
                        {formatClock(selectedPacket.timestamp)}
                      </Text>
                    </HStack>
                    <HStack align="center" gap={2} wrap="wrap">
                      {selectedPacket.method && (
                        <Badge variant="info" label={`method: ${selectedPacket.method}`} />
                      )}
                      {selectedPacket.tid && (
                        <Text type="code" color="secondary">
                          tid: {selectedPacket.tid}
                        </Text>
                      )}
                      {selectedPacket.result != null && (
                        <Badge
                          variant={selectedPacket.result === 0 ? "success" : "error"}
                          label={`${selectedPacket.result} · ${lookupErrorCode(selectedPacket.result)}`}
                        />
                      )}
                    </HStack>
                  </VStack>
                </Card>

                {detailTab === "json" && (
                  <CodeBlock
                    code={formattedJsonCode}
                    language="json"
                    title="原始报文载荷"
                    width="100%"
                    maxHeight="calc(100vh - 418px)"
                    hasCopyButton
                  />
                )}

                {detailTab === "diff" &&
                  (prevComparable ? (
                    diffRows.length > 0 ? (
                      <Card padding={3} elevation="none">
                        <VStack gap={2} height="calc(100vh - 438px)" minHeight={180} isScrollable>
                          <HStack align="center" gap={1.5}>
                            <Icon icon={GitCompare} size="xsm" color="accent" />
                            <Text type="supporting" color="secondary">
                              对比上一帧（#{prevComparable.id} ·{" "}
                              {formatClock(prevComparable.timestamp)}）共 {diffRows.length}{" "}
                              处字段变更
                            </Text>
                          </HStack>
                          <Divider />
                          {diffRows.map((row) => (
                            <HStack key={row.path} justify="between" align="center" gap={2}>
                              <HStack align="center" gap={1.5}>
                                <Badge
                                  variant={
                                    row.kind === "added"
                                      ? "success"
                                      : row.kind === "removed"
                                        ? "error"
                                        : "warning"
                                  }
                                  label={
                                    row.kind === "added" ? "+" : row.kind === "removed" ? "-" : "~"
                                  }
                                />
                                <Text type="code" weight="medium">
                                  {row.path}
                                </Text>
                              </HStack>
                              <Text type="code" color="secondary" hasTabularNumbers>
                                {row.kind === "changed"
                                  ? `${row.before ?? ""} → ${row.after ?? ""}`
                                  : row.kind === "added"
                                    ? (row.after ?? "")
                                    : (row.before ?? "")}
                              </Text>
                            </HStack>
                          ))}
                        </VStack>
                      </Card>
                    ) : (
                      <VStack
                        height="calc(100vh - 418px)"
                        minHeight={180}
                        align="center"
                        justify="center"
                      >
                        <Text type="supporting" color="secondary">
                          与同设备同频道上一帧（#{prevComparable.id}）字段完全一致，无变化。
                        </Text>
                      </VStack>
                    )
                  ) : (
                    <VStack
                      height="calc(100vh - 418px)"
                      minHeight={180}
                      align="center"
                      justify="center"
                    >
                      <Text type="supporting" color="secondary">
                        该设备当前频道暂无更早的历史帧可供对比。
                      </Text>
                    </VStack>
                  ))}

                {detailTab === "parsed" && (
                  <Card padding={3} elevation="none">
                    <VStack gap={1.5} height="calc(100vh - 438px)" minHeight={180} isScrollable>
                      {parsedRows.length > 0 ? (
                        parsedRows.map((row) => (
                          <HStack key={row.key} justify="between" align="center" gap={3}>
                            <VStack gap={0}>
                              <Text type="supporting" weight="medium">
                                {row.label}
                              </Text>
                              <Text type="code" color="secondary">
                                {row.key}
                              </Text>
                            </VStack>
                            <Text type="code" weight="semibold" hasTabularNumbers>
                              {row.value}
                            </Text>
                          </HStack>
                        ))
                      ) : (
                        <Text type="supporting" color="secondary">
                          该报文不含可翻译的 JSON 字段。
                        </Text>
                      )}
                    </VStack>
                  </Card>
                )}
              </VStack>
            )}
          </VStack>
        </Card>
      </Grid>
    </VStack>
  );
};
