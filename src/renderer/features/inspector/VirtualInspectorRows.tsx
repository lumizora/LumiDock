import type { PacketChannel, PacketSummary, RpcTransactionSummary } from "@shared/protocol";
import { memo } from "react";

function formatClock(ts: number): string {
  const d = new Date(ts);
  return `${d.toTimeString().split(" ")[0]}.${String(d.getMilliseconds()).padStart(3, "0")}`;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes}B`;
  return `${(bytes / 1024).toFixed(1)}KB`;
}

function channelPillClass(channel: PacketChannel): string {
  switch (channel) {
    case "services":
    case "services_reply":
      return "bg-info-muted text-on-info-muted";
    case "requests":
    case "requests_reply":
      return "bg-purple-subtle text-purple-vivid";
    case "events":
    case "events_reply":
      return "bg-warning-muted text-on-warning-muted";
    case "status":
    case "status_reply":
      return "bg-success-muted text-on-success-muted";
    default:
      return "bg-neutral text-primary";
  }
}

function txStatusPill(tx: RpcTransactionSummary): { className: string; label: string } {
  if (tx.status === "ok") {
    return { className: "bg-success-muted text-on-success-muted", label: "0 · 成功" };
  }
  if (tx.status === "error") {
    return { className: "bg-error-muted text-on-error-muted", label: `ERR ${tx.result}` };
  }
  if (tx.status === "pending") {
    return { className: "bg-warning-muted text-on-warning-muted", label: "等待回包" };
  }
  return { className: "bg-info-muted text-on-info-muted", label: "事件通知" };
}

export interface PacketRowSlotProps {
  rowIndex: number;
  packet: PacketSummary | undefined;
  isSelected: boolean;
  onSelect: (id: number) => void;
}

/**
 * 抓包流专用零观察器固定槽位行组件。
 *
 * 刻意绕开通用重型 `<Item>` 与 `<Text maxLines>`（后者会向全局单例 MutationObserver 持续注册且永不 disconnect）：
 * - 全行仅 1 个原生 `<button>` + 若干语义行内元素，0 个 React Hook、0 个 DOM Observer；
 * - 调用方以固定槽位索引 `key={slotIdx}` 复用，实时流滚过百万条报文也保持 0 次 DOM 挂载/卸载。
 */
export const PacketRowSlot = memo(
  ({ rowIndex, packet, isSelected, onSelect }: PacketRowSlotProps) => {
    if (!packet) {
      return (
        <output className="w-full h-9 shrink-0 flex items-center px-2 text-xs text-secondary select-none">
          加载 #{rowIndex + 1}…
        </output>
      );
    }

    const isDown = packet.direction === "down";

    return (
      <button
        type="button"
        aria-pressed={isSelected}
        onClick={() => onSelect(packet.id)}
        className={`w-full h-9 shrink-0 flex items-center gap-2 px-2 rounded-sm text-left text-xs cursor-pointer transition-colors ${
          isSelected ? "bg-accent-muted text-primary" : "bg-transparent hover:bg-overlay-hover"
        }`}
      >
        <strong
          className={`shrink-0 font-mono text-xs font-bold leading-none ${
            isDown ? "text-accent" : "text-success"
          }`}
        >
          {isDown ? "↓" : "↑"}
        </strong>

        <code
          className={`shrink-0 rounded-full px-2 py-0.5 font-mono text-xs font-medium leading-none ${channelPillClass(
            packet.channel,
          )}`}
        >
          {packet.channel}
        </code>

        <code className="shrink-0 max-w-36 truncate font-mono text-xs font-semibold text-primary">
          {packet.sn ?? "--"}
        </code>

        <code className="min-w-0 flex-1 truncate font-mono text-xs text-secondary">
          {packet.method ?? ""}
        </code>

        {packet.result != null && (
          <code
            className={`shrink-0 rounded-full px-1.5 py-0.5 font-mono text-xs font-medium leading-none ${
              packet.result === 0
                ? "bg-success-muted text-on-success-muted"
                : "bg-error-muted text-on-error-muted"
            }`}
          >
            {packet.result === 0 ? "OK" : String(packet.result)}
          </code>
        )}

        <code className="shrink-0 font-mono text-xs text-secondary tabular-nums">
          {formatBytes(packet.byteSize)}
        </code>

        <time className="shrink-0 font-mono text-xs text-secondary tabular-nums">
          {formatClock(packet.timestamp)}
        </time>
      </button>
    );
  },
);

export interface TransactionRowSlotProps {
  rowIndex: number;
  tx: RpcTransactionSummary | undefined;
  isSelected: boolean;
  onSelect: (tx: RpcTransactionSummary) => void;
}

/**
 * 双向 RPC 事务链专用零观察器固定槽位行组件（48px 等高，与 PacketRowSlot 同样零挂载/卸载抖动）。
 */
export const TransactionRowSlot = memo(
  ({ rowIndex, tx, isSelected, onSelect }: TransactionRowSlotProps) => {
    if (!tx) {
      return (
        <output className="w-full h-12 shrink-0 flex items-center px-2 text-xs text-secondary select-none">
          加载事务 #{rowIndex + 1}…
        </output>
      );
    }

    const status = txStatusPill(tx);
    const dirLabel =
      tx.direction === "cloud-to-device"
        ? "云 → 端"
        : tx.direction === "device-to-cloud"
          ? "端 → 云"
          : "事件";

    return (
      <button
        type="button"
        aria-pressed={isSelected}
        onClick={() => onSelect(tx)}
        className={`w-full h-12 shrink-0 flex items-center gap-2.5 px-2.5 rounded-sm text-left text-xs cursor-pointer transition-colors ${
          isSelected ? "bg-accent-muted text-primary" : "bg-transparent hover:bg-overlay-hover"
        }`}
      >
        <code className="shrink-0 rounded-full px-2 py-0.5 font-mono text-xs font-medium leading-none bg-neutral text-primary">
          {dirLabel}
        </code>

        <section className="min-w-0 flex-1 flex flex-col gap-0.5">
          <code className="truncate font-mono text-xs font-semibold text-primary">{tx.method}</code>
          <small className="truncate font-mono text-xs text-secondary">
            {tx.sn} · {tx.packetCount} 帧
            {tx.progressPercent != null ? ` · ${tx.progressPercent}%` : ""}
          </small>
        </section>

        {tx.rttMs != null && (
          <code className="shrink-0 font-mono text-xs text-secondary tabular-nums">
            {tx.rttMs} ms
          </code>
        )}

        <code
          className={`shrink-0 rounded-full px-2 py-0.5 font-mono text-xs font-medium leading-none ${status.className}`}
        >
          {status.label}
        </code>
      </button>
    );
  },
);
