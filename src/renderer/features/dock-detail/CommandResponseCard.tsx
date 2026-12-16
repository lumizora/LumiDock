import { Badge } from "@astryxdesign/core/Badge";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { CodeBlock } from "@astryxdesign/core/CodeBlock";
import { Divider } from "@astryxdesign/core/Divider";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Heading } from "@astryxdesign/core/Heading";
import { Icon } from "@astryxdesign/core/Icon";
import { Item } from "@astryxdesign/core/Item";
import { ProgressBar } from "@astryxdesign/core/ProgressBar";
import { Selector } from "@astryxdesign/core/Selector";
import { HStack, VStack } from "@astryxdesign/core/Stack";
import { StatusDot } from "@astryxdesign/core/StatusDot";
import { Text } from "@astryxdesign/core/Text";
import { lookupErrorCode, lookupErrorSolution, type PacketFull } from "@shared/protocol";
import { ArrowDownLeft, ArrowUpRight, CheckCircle2, Clock, Terminal } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import type { SentCommandRecord } from "./CommandWorkbenchCard";

interface CommandResponseCardProps {
  cloudId: string;
  dockSn: string;
  latestId: number;
  sentHistory: SentCommandRecord[];
  activeSentTid: string | null;
  onSelectSentTid: (tid: string) => void;
  onOpenInInspector: () => void;
}

interface ParsedStepInfo {
  result: number | null;
  outputStatus: string | null;
  stepKey: string | null;
  currentStep: number | null;
  totalSteps: number | null;
  percent: number | null;
}

const OUTPUT_STATUS_LABELS: Record<string, string> = {
  ok: "执行成功",
  in_progress: "执行中",
  sent: "已受理",
  paused: "已暂停",
  failed: "执行失败",
  rejected: "已拒绝",
  canceled: "已取消",
  timeout: "执行超时",
};

const FAILED_OUTPUT_STATUSES = new Set(["failed", "rejected", "canceled", "timeout"]);
const RUNNING_OUTPUT_STATUSES = new Set(["in_progress", "sent", "paused"]);

/** 官方远程调试异步步骤 key 中文映射（Dock 2/3/4）。 */
const STEP_KEY_LABELS: Record<string, string> = {
  get_bid: "获取业务 ID",
  check_ac_input_state: "检查市电供电",
  upgrading_prevent_reboot: "检查升级状态",
  check_work_mode: "检查远程调试模式",
  check_task_state: "检查任务互斥状态",
  check_exchange_task: "检查换电任务状态",
  check_scram_state: "检查急停开关",
  check_cover: "检查舱盖状态",
  check_cover_state: "检查舱盖状态",
  check_charge_state: "检查充电状态",
  open_cover: "打开舱盖",
  close_cover: "关闭舱盖",
  close_putter: "收起推杆",
  turn_on_drone: "开启飞行器",
  close_drone: "关闭飞行器",
  drone_paddle_forward: "飞行器正慢转桨",
  drone_paddle_reverse: "飞行器反慢转桨",
  drone_paddle_stop: "飞行器停桨",
  start_charge: "开启充电",
  stop_charge: "停止充电",
  start_airconditioner_refrigerate: "开启空调制冷",
  write_reboot_param_file: "写入重启标志位",
  relay_reboot_start: "开始重启中继",
  check_reboot_state: "检查重启状态",
  over_success: "执行完成",
};

function parsePercentValue(raw: unknown): number | null {
  if (typeof raw === "number" && Number.isFinite(raw)) {
    return Math.min(100, Math.max(0, Math.round(raw)));
  }
  if (typeof raw === "string" && raw.trim().length > 0) {
    const parsed = Number(raw);
    if (Number.isFinite(parsed)) {
      return Math.min(100, Math.max(0, Math.round(parsed)));
    }
  }
  return null;
}

function formatStepKey(stepKey: string | null): string | null {
  if (!stepKey) return null;
  return STEP_KEY_LABELS[stepKey] ?? stepKey;
}

function formatTime(ts: number): string {
  const d = new Date(ts);
  return `${d.toTimeString().split(" ")[0]}.${String(d.getMilliseconds()).padStart(3, "0")}`;
}

function formatDuration(ms: number): string {
  if (ms < 1000) return `${Math.max(0, Math.round(ms))} ms`;
  return `${(ms / 1000).toFixed(1)} s`;
}

function prettyJson(raw: string): string {
  try {
    return JSON.stringify(JSON.parse(raw), null, 2);
  } catch {
    return raw;
  }
}

function parseStepInfo(packet: PacketFull): ParsedStepInfo {
  try {
    const parsed = JSON.parse(packet.payload) as Record<string, unknown>;
    const data =
      parsed.data && typeof parsed.data === "object" && !Array.isArray(parsed.data)
        ? (parsed.data as Record<string, unknown>)
        : null;
    const output =
      data?.output && typeof data.output === "object" && !Array.isArray(data.output)
        ? (data.output as Record<string, unknown>)
        : null;
    const outputProgress =
      output?.progress && typeof output.progress === "object" && !Array.isArray(output.progress)
        ? (output.progress as Record<string, unknown>)
        : null;
    const dataProgress =
      data?.progress && typeof data.progress === "object" && !Array.isArray(data.progress)
        ? (data.progress as Record<string, unknown>)
        : null;
    const progress = outputProgress ?? dataProgress;

    const rawResult = data?.result ?? parsed.result ?? packet.result;
    const result = typeof rawResult === "number" && Number.isFinite(rawResult) ? rawResult : null;
    const outputStatus =
      typeof output?.status === "string" && output.status.length > 0 ? output.status : null;
    const stepKey =
      typeof progress?.step_key === "string" && progress.step_key.length > 0
        ? progress.step_key
        : null;
    const currentStep =
      typeof progress?.current_step === "number" && Number.isFinite(progress.current_step)
        ? progress.current_step
        : null;
    const totalSteps =
      typeof progress?.total_steps === "number" &&
      Number.isFinite(progress.total_steps) &&
      progress.total_steps > 0
        ? progress.total_steps
        : null;
    const derivedPercent =
      currentStep != null && totalSteps != null
        ? parsePercentValue((currentStep / totalSteps) * 100)
        : null;
    const percent =
      parsePercentValue(progress?.percent) ??
      parsePercentValue(output?.percent) ??
      derivedPercent ??
      parsePercentValue(packet.progressPercent);

    return { result, outputStatus, stepKey, currentStep, totalSteps, percent };
  } catch {
    return {
      result: packet.result,
      outputStatus: null,
      stepKey: null,
      currentStep: null,
      totalSteps: null,
      percent: packet.progressPercent,
    };
  }
}

function summarizeStep(packet: PacketFull, info: ParsedStepInfo): string {
  if (packet.channel === "services") {
    return `下发指令 (${packet.method ?? ""})`;
  }
  if (packet.channel === "events_reply") {
    return info.result != null && info.result !== 0
      ? `云端事件确认异常 · 错误 ${info.result}`
      : "云端确认收到事件";
  }
  const parts: string[] = [];
  if (info.outputStatus) {
    parts.push(OUTPUT_STATUS_LABELS[info.outputStatus] ?? info.outputStatus);
  } else if (packet.channel === "services_reply") {
    parts.push("设备已应答");
  } else {
    parts.push("事件上报");
  }
  if (info.percent != null) parts.push(`${info.percent}%`);
  const stepLabel = formatStepKey(info.stepKey);
  if (stepLabel) {
    parts.push(
      info.currentStep != null && info.totalSteps != null
        ? `${stepLabel} (${info.currentStep}/${info.totalSteps})`
        : stepLabel,
    );
  }
  if (info.result != null && info.result !== 0) {
    parts.push(`错误 ${info.result}`);
  }
  return parts.join(" · ");
}

export const CommandResponseCard = ({
  cloudId,
  latestId,
  sentHistory,
  activeSentTid,
  onSelectSentTid,
  onOpenInInspector,
}: CommandResponseCardProps) => {
  const activeSent = useMemo(
    () => sentHistory.find((item) => item.tid === activeSentTid) ?? sentHistory[0] ?? null,
    [activeSentTid, sentHistory],
  );

  const [steps, setSteps] = useState<PacketFull[]>([]);
  const [expandedStepId, setExpandedStepId] = useState<number | null>(null);
  const [nowTs, setNowTs] = useState(() => Date.now());

  // 切换查看另一条历史指令时收起展开的 JSON
  useEffect(() => {
    void activeSent?.tid;
    setExpandedStepId(null);
  }, [activeSent?.tid]);

  // 按 tid OR bid 完整追踪整条生命周期（services → services_reply → 所有后续异步 events）
  useEffect(() => {
    void latestId;
    if (!activeSent) {
      setSteps([]);
      return;
    }
    let cancelled = false;
    const fetchSteps = () => {
      void window.commands
        .packetsGetCommandSteps(cloudId, activeSent.tid, activeSent.bid)
        .then((loaded) => {
          if (!cancelled) setSteps(loaded);
        });
    };
    fetchSteps();
    const retryTimer = setTimeout(fetchSteps, 350);
    return () => {
      cancelled = true;
      clearTimeout(retryTimer);
    };
  }, [activeSent, cloudId, latestId]);

  const parsedSteps = useMemo(() => {
    const seenServices = new Set<string>();
    const deduped: PacketFull[] = [];
    for (const pkt of steps) {
      if (pkt.channel === "services") {
        const key = `${pkt.tid ?? ""}\0${pkt.payload}`;
        if (seenServices.has(key)) continue;
        seenServices.add(key);
      }
      deduped.push(pkt);
    }
    return deduped.map((pkt) => ({ pkt, info: parseStepInfo(pkt) }));
  }, [steps]);

  const lifecycle = useMemo(() => {
    if (!activeSent) {
      return {
        phase: "idle" as const,
        resultCode: null as number | null,
        outputStatus: null as string | null,
        percent: null as number | null,
        stepKey: null as string | null,
        currentStep: null as number | null,
        totalSteps: null as number | null,
        baseTs: 0,
        endTs: null as number | null,
        firstReplyRttMs: null as number | null,
      };
    }

    const reqEntry = parsedSteps.find((s) => s.pkt.channel === "services");
    const replyEntry = parsedSteps.find((s) => s.pkt.channel === "services_reply");
    // 仅设备侧上行的 services_reply / events 参与状态机，排除云端下行确认 events_reply
    const responseEntries = parsedSteps.filter(
      (s) => s.pkt.channel === "services_reply" || s.pkt.channel === "events",
    );
    const baseTs = reqEntry?.pkt.timestamp ?? activeSent.sentAt;
    const firstReplyRttMs =
      replyEntry && replyEntry.pkt.timestamp >= baseTs ? replyEntry.pkt.timestamp - baseTs : null;

    let resultCode: number | null = null;
    let outputStatus: string | null = null;
    let percent: number | null = null;
    let stepKey: string | null = null;
    let currentStep: number | null = null;
    let totalSteps: number | null = null;

    for (const entry of responseEntries) {
      if (entry.info.result != null) resultCode = entry.info.result;
      if (entry.info.outputStatus != null) outputStatus = entry.info.outputStatus;
      if (entry.info.percent != null) percent = entry.info.percent;
      if (entry.info.stepKey != null) stepKey = entry.info.stepKey;
      if (entry.info.currentStep != null) currentStep = entry.info.currentStep;
      if (entry.info.totalSteps != null) totalSteps = entry.info.totalSteps;
    }

    const lastResp = responseEntries[responseEntries.length - 1];

    if (responseEntries.length === 0) {
      return {
        phase: "pending" as const,
        resultCode,
        outputStatus,
        percent,
        stepKey,
        currentStep,
        totalSteps,
        baseTs,
        endTs: null,
        firstReplyRttMs,
      };
    }

    if (
      (resultCode != null && resultCode !== 0) ||
      (outputStatus != null && FAILED_OUTPUT_STATUSES.has(outputStatus))
    ) {
      return {
        phase: "error" as const,
        resultCode,
        outputStatus,
        percent,
        stepKey,
        currentStep,
        totalSteps,
        baseTs,
        endTs: lastResp?.pkt.timestamp ?? null,
        firstReplyRttMs,
      };
    }

    if (outputStatus === "ok") {
      return {
        phase: "ok" as const,
        resultCode,
        outputStatus,
        percent: percent ?? 100,
        stepKey,
        currentStep,
        totalSteps,
        baseTs,
        endTs: lastResp?.pkt.timestamp ?? null,
        firstReplyRttMs,
      };
    }

    if (outputStatus != null && RUNNING_OUTPUT_STATUSES.has(outputStatus)) {
      return {
        phase: "running" as const,
        resultCode,
        outputStatus,
        percent,
        stepKey,
        currentStep,
        totalSteps,
        baseTs,
        endTs: null,
        firstReplyRttMs,
      };
    }

    // 异步指令尚未收到终态 status（如 ok / failed）时，保持执行中等待后续 events
    if (activeSent.isAsync && outputStatus == null) {
      return {
        phase: "running" as const,
        resultCode,
        outputStatus: "in_progress",
        percent,
        stepKey,
        currentStep,
        totalSteps,
        baseTs,
        endTs: null,
        firstReplyRttMs,
      };
    }

    return {
      phase: "ok" as const,
      resultCode,
      outputStatus,
      percent,
      stepKey,
      currentStep,
      totalSteps,
      baseTs,
      endTs: lastResp?.pkt.timestamp ?? null,
      firstReplyRttMs,
    };
  }, [activeSent, parsedSteps]);

  // 进行中状态每秒刷新一次实时耗时
  const isInFlight = lifecycle.phase === "pending" || lifecycle.phase === "running";
  useEffect(() => {
    if (!isInFlight) return;
    setNowTs(Date.now());
    const id = setInterval(() => setNowTs(Date.now()), 500);
    return () => clearInterval(id);
  }, [isInFlight]);

  const elapsedMs = useMemo(() => {
    if (!activeSent) return 0;
    const end = lifecycle.endTs ?? nowTs;
    return Math.max(0, end - lifecycle.baseTs);
  }, [activeSent, lifecycle.baseTs, lifecycle.endTs, nowTs]);

  const expandedStep = useMemo(
    () => parsedSteps.find((s) => s.pkt.id === expandedStepId)?.pkt ?? null,
    [expandedStepId, parsedSteps],
  );

  const historyOptions = useMemo(
    () =>
      sentHistory.map((item) => ({
        value: item.tid,
        label: `${formatTime(item.sentAt)} · ${item.label} (${item.method})`,
        description: `${item.isAsync ? "异步过程" : "即时"} · bid: ${item.bid}`,
      })),
    [sentHistory],
  );

  return (
    <Card padding={4} elevation="none">
      <VStack gap={3} height="100%" justify="between">
        <VStack gap={2}>
          <HStack justify="between" align="center" wrap="wrap" gap={2}>
            <HStack align="center" gap={2}>
              <Icon icon={CheckCircle2} size="sm" color="success" />
              <Heading level={5}>执行过程</Heading>
              {sentHistory.length > 0 && (
                <Badge variant="neutral" label={`本次已发 ${sentHistory.length} 条`} />
              )}
            </HStack>

            <Button
              label="协议实验室"
              variant="ghost"
              size="sm"
              icon={<Icon icon={ArrowUpRight} size="xsm" />}
              onClick={onOpenInInspector}
            />
          </HStack>
          <Divider />

          {!activeSent ? (
            <VStack minHeight={220} align="center" justify="center">
              <EmptyState
                isCompact
                icon={<Icon icon={Terminal} size="lg" color="secondary" />}
                title="等待指令下发"
                description="从左侧发送指令后，此处实时呈现下发 → 受理 → 过程进度 → 终态的完整时间轴。"
              />
            </VStack>
          ) : (
            <VStack gap={2}>
              {sentHistory.length > 1 && (
                <Selector
                  label="切换本次已发指令"
                  isLabelHidden
                  size="sm"
                  variant="secondary"
                  width="100%"
                  options={historyOptions}
                  value={activeSent.tid}
                  onChange={(val) => {
                    if (val) onSelectSentTid(val);
                  }}
                />
              )}

              {/* 总状态机摘要卡（使用表面底色，避免 ProgressBar muted 轨道与 muted 卡片融色不可见） */}
              <Card padding={3} elevation="none">
                <VStack gap={2}>
                  <HStack justify="between" align="center" wrap="wrap" gap={2}>
                    <HStack align="center" gap={2}>
                      {lifecycle.phase === "pending" && (
                        <>
                          <StatusDot variant="warning" label="等待受理" isPulsing />
                          <Text weight="semibold">等待设备受理…</Text>
                        </>
                      )}
                      {lifecycle.phase === "running" && (
                        <>
                          <StatusDot variant="accent" label="执行中" isPulsing />
                          <Badge
                            variant="info"
                            label={
                              lifecycle.outputStatus
                                ? (OUTPUT_STATUS_LABELS[lifecycle.outputStatus] ?? "执行中")
                                : "执行中"
                            }
                          />
                        </>
                      )}
                      {lifecycle.phase === "ok" && (
                        <Badge
                          variant="success"
                          label={lifecycle.resultCode === 0 ? "0 · 执行完成" : "执行完成"}
                        />
                      )}
                      {lifecycle.phase === "error" && (
                        <Badge
                          variant="error"
                          label={
                            lifecycle.resultCode != null && lifecycle.resultCode !== 0
                              ? `错误码 ${lifecycle.resultCode}`
                              : (OUTPUT_STATUS_LABELS[lifecycle.outputStatus ?? ""] ?? "执行失败")
                          }
                        />
                      )}
                      <Text type="code" weight="semibold">
                        {activeSent.method}
                      </Text>
                    </HStack>

                    <HStack align="center" gap={1.5}>
                      <Icon icon={Clock} size="xsm" color="secondary" />
                      <Text type="code" color="secondary" hasTabularNumbers>
                        {isInFlight
                          ? `已耗时 ${formatDuration(elapsedMs)}`
                          : `总耗时 ${formatDuration(elapsedMs)}`}
                      </Text>
                      {lifecycle.firstReplyRttMs != null && !isInFlight && activeSent.isAsync && (
                        <Text type="supporting" color="secondary" hasTabularNumbers>
                          (受理 {lifecycle.firstReplyRttMs} ms)
                        </Text>
                      )}
                    </HStack>
                  </HStack>

                  {lifecycle.phase === "error" &&
                    lifecycle.resultCode != null &&
                    lifecycle.resultCode !== 0 && (
                      <VStack gap={0.5}>
                        <Text type="supporting" color="primary" weight="medium">
                          {lookupErrorCode(lifecycle.resultCode)}
                        </Text>
                        {lookupErrorSolution(lifecycle.resultCode) && (
                          <Text type="supporting" color="secondary">
                            排查建议：{lookupErrorSolution(lifecycle.resultCode)}
                          </Text>
                        )}
                      </VStack>
                    )}

                  {(activeSent.isAsync || lifecycle.percent != null) && (
                    <ProgressBar
                      label={
                        lifecycle.phase === "pending"
                          ? "等待设备受理…"
                          : lifecycle.phase === "running" && lifecycle.percent == null
                            ? "执行中（当前指令仅上报状态，不含百分比）"
                            : lifecycle.phase === "error"
                              ? lifecycle.stepKey
                                ? `执行中断 · ${formatStepKey(lifecycle.stepKey)}`
                                : "执行中断"
                              : lifecycle.stepKey
                                ? `执行进度 · ${formatStepKey(lifecycle.stepKey)}${
                                    lifecycle.currentStep != null && lifecycle.totalSteps != null
                                      ? ` (${lifecycle.currentStep}/${lifecycle.totalSteps})`
                                      : ""
                                  }`
                                : lifecycle.phase === "ok"
                                  ? "执行完成"
                                  : "执行进度"
                      }
                      value={lifecycle.percent ?? (lifecycle.phase === "ok" ? 100 : 0)}
                      max={100}
                      hasValueLabel={lifecycle.percent != null || lifecycle.phase === "ok"}
                      formatValueLabel={(val, max) => `${Math.round((val / max) * 100)}%`}
                      isIndeterminate={
                        lifecycle.phase === "pending" ||
                        (lifecycle.phase === "running" && lifecycle.percent == null)
                      }
                      variant={
                        lifecycle.phase === "error"
                          ? "error"
                          : lifecycle.phase === "ok"
                            ? "success"
                            : lifecycle.phase === "pending"
                              ? "neutral"
                              : "accent"
                      }
                    />
                  )}
                </VStack>
              </Card>

              {/* 全过程事件时间轴（点击任意一步可展开该帧原始 JSON） */}
              <Card padding={2} elevation="none">
                <VStack gap={1} height={expandedStep ? 96 : 156} isScrollable>
                  {parsedSteps.length === 0 ? (
                    <HStack justify="between" align="center" padding={2}>
                      <Text type="supporting" color="secondary">
                        #1 · 已下发 {activeSent.method}，等待记录同步…
                      </Text>
                      <Text type="code" color="secondary" hasTabularNumbers>
                        {formatTime(activeSent.sentAt)}
                      </Text>
                    </HStack>
                  ) : (
                    parsedSteps.map(({ pkt, info }, idx) => {
                      const isExpanded = expandedStepId === pkt.id;
                      const delta = Math.max(0, pkt.timestamp - lifecycle.baseTs);
                      const isDown = pkt.direction === "down";
                      const badgeVariant =
                        pkt.channel === "services" || pkt.channel === "events_reply"
                          ? "neutral"
                          : info.result != null && info.result !== 0
                            ? "error"
                            : info.outputStatus === "ok"
                              ? "success"
                              : "info";

                      return (
                        <Item
                          key={pkt.id}
                          density="compact"
                          layout="inline"
                          isSelected={isExpanded}
                          onClick={() =>
                            setExpandedStepId((prev) => (prev === pkt.id ? null : pkt.id))
                          }
                          startContent={
                            <HStack align="center" gap={1}>
                              <Text type="code" color="secondary" hasTabularNumbers>
                                #{idx + 1}
                              </Text>
                              <Icon
                                icon={isDown ? ArrowDownLeft : ArrowUpRight}
                                size="xsm"
                                color={isDown ? "accent" : "success"}
                              />
                              <Badge variant={badgeVariant} label={pkt.channel} />
                            </HStack>
                          }
                          label={
                            <Text
                              type="supporting"
                              weight="medium"
                              maxLines={1}
                              hasTruncateTooltip={false}
                            >
                              {summarizeStep(pkt, info)}
                            </Text>
                          }
                          endContent={
                            <Text type="code" color="secondary" hasTabularNumbers>
                              +{formatDuration(delta)}
                            </Text>
                          }
                        />
                      );
                    })
                  )}
                </VStack>
              </Card>

              {expandedStep && (
                <CodeBlock
                  code={prettyJson(expandedStep.payload)}
                  language="json"
                  title={`${expandedStep.channel} · ${formatTime(expandedStep.timestamp)}`}
                  width="100%"
                  maxHeight={125}
                  hasCopyButton
                />
              )}
            </VStack>
          )}
        </VStack>

        <HStack justify="between" align="center" wrap="wrap" gap={2}>
          <Text type="code" color="secondary">
            {activeSent
              ? `tid: ${activeSent.tid} · bid: ${activeSent.bid}`
              : "点击时间轴步骤可查看每帧原始 JSON"}
          </Text>
          {parsedSteps.length > 0 && (
            <Badge variant="neutral" label={`共 ${parsedSteps.length} 步`} />
          )}
        </HStack>
      </VStack>
    </Card>
  );
};
