import { Badge } from "@astryxdesign/core/Badge";
import { Card } from "@astryxdesign/core/Card";
import { CodeBlock } from "@astryxdesign/core/CodeBlock";
import { Divider } from "@astryxdesign/core/Divider";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Grid } from "@astryxdesign/core/Grid";
import { Heading } from "@astryxdesign/core/Heading";
import { Icon } from "@astryxdesign/core/Icon";
import { Item } from "@astryxdesign/core/Item";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { HStack, VStack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import { TextInput } from "@astryxdesign/core/TextInput";
import { lookupErrorSolution, type PacketFull, type RpcTransactionSummary } from "@shared/protocol";
import { useVirtualizer } from "@tanstack/react-virtual";
import { ArrowLeftRight, Clock, Link2 } from "lucide-react";
import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";

interface TransactionChainPanelProps {
  cloudId: string;
  latestId: number;
  rpcCount: number;
}

type TxFilter = "all" | "cloud-to-device" | "device-to-cloud" | "errors";

const TX_ROW_HEIGHT = 48;
const TX_FETCH_SIZE = 80;

function formatClock(ts: number): string {
  const d = new Date(ts);
  return `${d.toTimeString().split(" ")[0]}.${String(d.getMilliseconds()).padStart(3, "0")}`;
}

function txStatusBadge(tx: RpcTransactionSummary): {
  variant: "success" | "error" | "warning" | "info" | "neutral";
  label: string;
} {
  if (tx.status === "ok") return { variant: "success", label: "0 · 成功" };
  if (tx.status === "error") return { variant: "error", label: `ERR ${tx.result}` };
  if (tx.status === "pending") return { variant: "warning", label: "等待回包" };
  return { variant: "info", label: "事件通知" };
}

function prettyJson(raw: string): string {
  try {
    const out = JSON.stringify(JSON.parse(raw), null, 2);
    return out.length > 32_000 ? `${out.slice(0, 32_000)}\n... (已截断)` : out;
  } catch {
    return raw;
  }
}

export const TransactionChainPanel = ({
  cloudId,
  latestId,
  rpcCount,
}: TransactionChainPanelProps) => {
  const [filter, setFilter] = useState<TxFilter>("all");
  const [search, setSearch] = useState("");
  const [matchedTotal, setMatchedTotal] = useState(0);
  const [windowOffset, setWindowOffset] = useState(0);
  const [windowItems, setWindowItems] = useState<RpcTransactionSummary[]>([]);

  const [selectedTx, setSelectedTx] = useState<RpcTransactionSummary | null>(null);
  const [steps, setSteps] = useState<PacketFull[]>([]);

  const deferredSearch = useDeferredValue(search);
  const scrollRef = useRef<HTMLElement>(null);
  const reqSeqRef = useRef(0);

  const virtualizer = useVirtualizer({
    count: matchedTotal,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => TX_ROW_HEIGHT,
    overscan: 8,
  });

  const virtualItems = virtualizer.getVirtualItems();
  const firstVisibleIdx = virtualItems.length > 0 ? virtualItems[0]!.index : 0;
  const paddingTop = virtualItems.length > 0 ? virtualItems[0]!.start : 0;
  const paddingBottom =
    virtualItems.length > 0
      ? Math.max(0, virtualizer.getTotalSize() - virtualItems[virtualItems.length - 1]!.end)
      : 0;

  const desiredOffset = useMemo(
    () => Math.max(0, Math.floor(firstVisibleIdx / 20) * 20 - 15),
    [firstVisibleIdx],
  );

  useEffect(() => {
    void cloudId;
    setSelectedTx(null);
    setSteps([]);
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, [cloudId]);

  useEffect(() => {
    void latestId;
    void rpcCount;
    const seq = ++reqSeqRef.current;
    void window.commands
      .packetsQueryTransactions({
        cloudId,
        offset: desiredOffset,
        limit: TX_FETCH_SIZE,
        order: "desc",
        filter,
        search: deferredSearch,
      })
      .then((res) => {
        if (seq !== reqSeqRef.current) return;
        setMatchedTotal(res.totalCount);
        setWindowOffset(res.offset);
        setWindowItems(res.items);
      });
  }, [cloudId, deferredSearch, desiredOffset, filter, latestId, rpcCount]);

  const handleSelectTx = (tx: RpcTransactionSummary) => {
    setSelectedTx(tx);
    void window.commands.packetsGetTransactionSteps(cloudId, tx.key).then((loaded) => {
      setSteps(loaded);
    });
  };

  return (
    <VStack gap={2}>
      <Card padding={2} elevation="none">
        <HStack justify="between" align="center" wrap="wrap" gap={2}>
          <HStack align="center" gap={2} wrap="wrap">
            <SegmentedControl
              size="sm"
              label="事务类型"
              value={filter}
              onChange={(v) => setFilter(v as TxFilter)}
            >
              <SegmentedControlItem value="all" label="全部事务" />
              <SegmentedControlItem value="cloud-to-device" label="云 → 端" />
              <SegmentedControlItem value="device-to-cloud" label="端 → 云" />
              <SegmentedControlItem value="errors" label="仅错误" />
            </SegmentedControl>

            <TextInput
              label="搜索事务"
              isLabelHidden
              type="search"
              startIcon="search"
              size="sm"
              width={260}
              hasClear
              placeholder="搜索 method / SN / tid / 错误描述..."
              value={search}
              onChange={setSearch}
            />
          </HStack>

          <Badge variant="info" label={`共 ${matchedTotal} 条事务`} />
        </HStack>
      </Card>

      <Grid columns={{ minWidth: 380, max: 2 }} gap={3} align="stretch">
        <Card padding={3} elevation="none">
          <VStack gap={2}>
            <Heading level={5}>双向 RPC 事务链</Heading>
            <Divider />

            <VStack ref={scrollRef} height="calc(100vh - 332px)" minHeight={260} isScrollable>
              {matchedTotal === 0 ? (
                <VStack height="100%" align="center" justify="center">
                  <EmptyState
                    isCompact
                    icon={<Icon icon={ArrowLeftRight} size="lg" color="secondary" />}
                    title="暂无 RPC 事务记录"
                    description="下发 services 指令、收到设备 requests 或载入回放样本后，将自动聚合为事务链并计算 RTT。"
                  />
                </VStack>
              ) : (
                <>
                  {paddingTop > 0 && (
                    <VStack height={paddingTop} minHeight={paddingTop} className="shrink-0" />
                  )}
                  {virtualItems.map((vRow) => {
                    const localIdx = vRow.index - windowOffset;
                    const tx =
                      localIdx >= 0 && localIdx < windowItems.length
                        ? windowItems[localIdx]
                        : undefined;
                    if (!tx) {
                      return (
                        <VStack
                          key={`tx-placeholder-${vRow.index}`}
                          height={TX_ROW_HEIGHT}
                          minHeight={TX_ROW_HEIGHT}
                          justify="center"
                          paddingInline={2}
                          className="shrink-0"
                        >
                          <Text type="supporting" color="secondary">
                            加载事务 #{vRow.index + 1}…
                          </Text>
                        </VStack>
                      );
                    }

                    const statusInfo = txStatusBadge(tx);
                    const isSelected = selectedTx?.key === tx.key;
                    const dirLabel =
                      tx.direction === "cloud-to-device"
                        ? "云 → 端"
                        : tx.direction === "device-to-cloud"
                          ? "端 → 云"
                          : "事件";

                    return (
                      <VStack
                        key={tx.key}
                        height={TX_ROW_HEIGHT}
                        minHeight={TX_ROW_HEIGHT}
                        justify="center"
                        className="shrink-0"
                      >
                        <Item
                          density="compact"
                          isSelected={isSelected}
                          onClick={() => handleSelectTx(tx)}
                          startContent={<Badge variant="neutral" label={dirLabel} />}
                          label={
                            <Text type="code" weight="semibold" maxLines={1}>
                              {tx.method}
                            </Text>
                          }
                          description={
                            <Text type="supporting" color="secondary" maxLines={1}>
                              {tx.sn} · {tx.packetCount} 帧
                              {tx.progressPercent != null ? ` · ${tx.progressPercent}%` : ""}
                            </Text>
                          }
                          endContent={
                            <HStack align="center" gap={1.5}>
                              {tx.rttMs != null && (
                                <HStack align="center" gap={0.5}>
                                  <Icon icon={Clock} size="xsm" color="secondary" />
                                  <Text type="code" color="secondary" hasTabularNumbers>
                                    {tx.rttMs} ms
                                  </Text>
                                </HStack>
                              )}
                              <Badge variant={statusInfo.variant} label={statusInfo.label} />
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

        {/* 右侧：按需加载的事务时序详情 */}
        <Card padding={3} elevation="none">
          <VStack gap={2}>
            <Heading level={5}>事务时序明细</Heading>
            <Divider />

            {!selectedTx ? (
              <VStack height="calc(100vh - 332px)" minHeight={260} align="center" justify="center">
                <Text type="supporting" color="secondary">
                  点击左侧任意一条事务链，查看该次交互的完整请求、响应与事件时序。
                </Text>
              </VStack>
            ) : (
              <VStack gap={3} height="calc(100vh - 332px)" minHeight={260} isScrollable>
                <Card variant="muted" padding={3} elevation="none">
                  <VStack gap={1}>
                    <HStack justify="between" align="center" wrap="wrap" gap={2}>
                      <HStack align="center" gap={1.5}>
                        <Icon icon={Link2} size="xsm" color="accent" />
                        <Text type="code" weight="semibold">
                          {selectedTx.method}
                        </Text>
                      </HStack>
                      <HStack align="center" gap={1.5}>
                        {selectedTx.rttMs != null && (
                          <Badge variant="info" label={`RTT ${selectedTx.rttMs} ms`} />
                        )}
                        <Badge
                          variant={txStatusBadge(selectedTx).variant}
                          label={txStatusBadge(selectedTx).label}
                        />
                      </HStack>
                    </HStack>
                    <Text type="code" color="secondary">
                      tid: {selectedTx.tid}
                      {selectedTx.bid ? ` · bid: ${selectedTx.bid}` : ""}
                    </Text>
                    {selectedTx.errorText && selectedTx.result != null && (
                      <VStack gap={0.5}>
                        <Text type="supporting" color="primary" weight="medium">
                          返回码说明：{selectedTx.errorText}
                        </Text>
                        {lookupErrorSolution(selectedTx.result) && (
                          <Text type="supporting" color="secondary">
                            排查建议：{lookupErrorSolution(selectedTx.result)}
                          </Text>
                        )}
                      </VStack>
                    )}
                  </VStack>
                </Card>

                {steps.map((step, idx) => (
                  <Card key={step.id} padding={3} elevation="none">
                    <VStack gap={2}>
                      <HStack justify="between" align="center" wrap="wrap" gap={2}>
                        <HStack align="center" gap={1.5}>
                          <Badge variant="neutral" label={`#${idx + 1}`} />
                          <Badge variant="info" label={step.channel} />
                          <Text type="code" color="secondary">
                            {step.topic}
                          </Text>
                        </HStack>
                        <Text type="code" color="secondary" hasTabularNumbers>
                          +{step.timestamp - selectedTx.startedAt} ms ({formatClock(step.timestamp)}
                          )
                        </Text>
                      </HStack>
                      <CodeBlock
                        code={prettyJson(step.payload)}
                        language="json"
                        width="100%"
                        maxHeight={180}
                        hasCopyButton
                      />
                    </VStack>
                  </Card>
                ))}
              </VStack>
            )}
          </VStack>
        </Card>
      </Grid>
    </VStack>
  );
};
