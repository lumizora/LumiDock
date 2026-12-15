import { DJI_ERROR_CODES, DJI_ERROR_SOLUTIONS } from "./generated-error-codes";
import type { PacketEntry } from "./types";

/** 查询 DJI Cloud API 返回码官方中文释义。 */
export function lookupErrorCode(code: number): string {
  if (code === 0) return "成功";
  const exact = DJI_ERROR_CODES[code];
  if (exact) return exact;
  const firstDigit = String(code)[0];
  if (firstDigit === "3" || firstDigit === "5") {
    return `设备端错误码 (${code})`;
  }
  if (firstDigit === "4" || firstDigit === "6") {
    return `DJI Pilot 2 错误码 (${code})`;
  }
  return `未知错误码 (${code})`;
}

/** 查询 DJI Cloud API 错误码对应的现场排查建议（若存在）。 */
export function lookupErrorSolution(code: number): string | null {
  if (code === 0) return null;
  return DJI_ERROR_SOLUTIONS[code] ?? null;
}

export type TransactionDirection = "cloud-to-device" | "device-to-cloud" | "event-only";
export type TransactionStatus = "ok" | "error" | "pending" | "event";

export interface RpcTransaction {
  key: string;
  tid: string;
  bid: string | null;
  method: string;
  sn: string;
  gateway: string | null;
  direction: TransactionDirection;
  status: TransactionStatus;
  result: number | null;
  errorText: string | null;
  startedAt: number;
  replyAt: number | null;
  lastUpdatedAt: number;
  rttMs: number | null;
  progressPercent: number | null;
  packets: PacketEntry[];
}

export const TRANSACTION_CHANNELS = new Set([
  "services",
  "services_reply",
  "requests",
  "requests_reply",
  "events",
  "events_reply",
  "status",
  "status_reply",
  "state_reply",
]);

/**
 * 将平铺的 MQTT 报文流按 tid 自动折叠为双向 RPC 事务链：
 * - 云→端：`services` → `services_reply` → 异步 `events`
 * - 端→云：`requests` → `requests_reply` / `status` → `status_reply` / `events(need_reply)` → `events_reply`
 */
export function buildRpcTransactions(packets: readonly PacketEntry[]): RpcTransaction[] {
  const groups = new Map<string, PacketEntry[]>();

  for (const pkt of packets) {
    if (!TRANSACTION_CHANNELS.has(pkt.parsedTopic.channel)) continue;
    const key = pkt.tid ? `tid:${pkt.tid}` : `pkt:${pkt.id}`;
    const list = groups.get(key);
    if (list) list.push(pkt);
    else groups.set(key, [pkt]);
  }

  const transactions: RpcTransaction[] = [];

  for (const [key, list] of groups.entries()) {
    // 按时间升序排列事务内部步骤
    const ordered = [...list].sort((a, b) => a.timestamp - b.timestamp || a.id - b.id);
    const first = ordered[0]!;
    const last = ordered[ordered.length - 1]!;

    const requestPkt = ordered.find(
      (p) =>
        p.parsedTopic.channel === "services" ||
        p.parsedTopic.channel === "requests" ||
        p.parsedTopic.channel === "status" ||
        (p.parsedTopic.channel === "events" && p.needReply),
    );
    const replyPkt = ordered.find(
      (p) =>
        p.parsedTopic.channel === "services_reply" ||
        p.parsedTopic.channel === "requests_reply" ||
        p.parsedTopic.channel === "status_reply" ||
        p.parsedTopic.channel === "events_reply" ||
        p.parsedTopic.channel === "state_reply",
    );

    let direction: TransactionDirection = "event-only";
    if (
      ordered.some(
        (p) => p.parsedTopic.channel === "services" || p.parsedTopic.channel === "services_reply",
      )
    ) {
      direction = "cloud-to-device";
    } else if (
      ordered.some(
        (p) =>
          p.parsedTopic.channel === "requests" ||
          p.parsedTopic.channel === "requests_reply" ||
          p.parsedTopic.channel === "status" ||
          p.parsedTopic.channel === "status_reply" ||
          p.parsedTopic.channel === "events_reply" ||
          p.needReply,
      )
    ) {
      direction = "device-to-cloud";
    }

    const resultPkt = [...ordered].reverse().find((p) => p.result != null);
    const result = resultPkt?.result ?? null;
    const errorText = result != null ? lookupErrorCode(result) : null;

    let status: TransactionStatus = "event";
    if (result != null) {
      status = result === 0 ? "ok" : "error";
    } else if (requestPkt && !replyPkt) {
      status = "pending";
    } else if (replyPkt) {
      status = "ok";
    }

    const startedAt = requestPkt?.timestamp ?? first.timestamp;
    const replyAt = replyPkt?.timestamp ?? null;
    const rttMs =
      requestPkt && replyPkt && replyPkt.timestamp >= requestPkt.timestamp
        ? replyPkt.timestamp - requestPkt.timestamp
        : null;

    let progressPercent: number | null = null;
    for (let i = ordered.length - 1; i >= 0; i--) {
      const p = ordered[i]!.progressPercent;
      if (p != null) {
        progressPercent = p;
        break;
      }
    }

    const method = ordered.find((p) => p.method)?.method ?? first.parsedTopic.channel;
    const sn = ordered.find((p) => p.parsedTopic.sn)?.parsedTopic.sn ?? "unknown";
    const gateway = ordered.find((p) => p.gateway)?.gateway ?? null;
    const bid = ordered.find((p) => p.bid)?.bid ?? null;

    transactions.push({
      key,
      tid: first.tid ?? String(first.id),
      bid,
      method,
      sn,
      gateway,
      direction,
      status,
      result,
      errorText,
      startedAt,
      replyAt,
      lastUpdatedAt: last.timestamp,
      rttMs,
      progressPercent,
      packets: ordered,
    });
  }

  return transactions.sort((a, b) => b.lastUpdatedAt - a.lastUpdatedAt);
}

export interface JsonDiffRow {
  path: string;
  kind: "added" | "removed" | "changed";
  before?: string;
  after?: string;
}

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return v != null && typeof v === "object" && !Array.isArray(v);
}

function formatDiffVal(v: unknown): string {
  if (typeof v === "string") return v;
  if (typeof v === "number" || typeof v === "boolean" || v === null) return String(v);
  return JSON.stringify(v);
}

/** 递归对比相邻两帧 JSON 对象的字段变更（用于 OSD / State Diff 高亮）。 */
export function computeJsonDiff(
  before: unknown,
  after: unknown,
  prefix = "",
  maxRows = 200,
): JsonDiffRow[] {
  const rows: JsonDiffRow[] = [];

  const walk = (prev: unknown, next: unknown, currentPath: string) => {
    if (rows.length >= maxRows) return;
    if (Object.is(prev, next)) return;

    if (isPlainObject(prev) && isPlainObject(next)) {
      const keys = new Set([...Object.keys(prev), ...Object.keys(next)]);
      for (const k of keys) {
        if (rows.length >= maxRows) break;
        const p = currentPath ? `${currentPath}.${k}` : k;
        const hasPrev = k in prev;
        const hasNext = k in next;
        if (!hasPrev && hasNext) {
          rows.push({ path: p, kind: "added", after: formatDiffVal(next[k]) });
        } else if (hasPrev && !hasNext) {
          rows.push({ path: p, kind: "removed", before: formatDiffVal(prev[k]) });
        } else {
          walk(prev[k], next[k], p);
        }
      }
      return;
    }

    const prevStr = formatDiffVal(prev);
    const nextStr = formatDiffVal(next);
    if (prevStr !== nextStr) {
      rows.push({
        path: currentPath || "(root)",
        kind: "changed",
        before: prevStr,
        after: nextStr,
      });
    }
  };

  walk(before, after, prefix);
  return rows;
}

/** 在最新优先的报文列表中，查找与目标报文同设备、同频道的上一帧报文。 */
export function findPreviousComparablePacket(
  packets: readonly PacketEntry[],
  target: PacketEntry,
): PacketEntry | null {
  const idx = packets.findIndex((p) => p.id === target.id);
  if (idx < 0) return null;
  for (let i = idx + 1; i < packets.length; i++) {
    const candidate = packets[i]!;
    if (
      candidate.parsedTopic.sn === target.parsedTopic.sn &&
      candidate.parsedTopic.channel === target.parsedTopic.channel
    ) {
      return candidate;
    }
  }
  return null;
}

export interface JsonlRecord {
  topic: string;
  payload: string;
  timestamp: number;
  cloudId?: string;
}

export function serializeJsonlLine(record: JsonlRecord): string {
  return JSON.stringify({
    timestamp: record.timestamp,
    topic: record.topic,
    payload: record.payload,
    ...(record.cloudId ? { cloudId: record.cloudId } : {}),
  });
}

export interface ParsedJsonlSession {
  records: JsonlRecord[];
  skippedLines: number;
  durationMs: number;
}

/** 解析 `.jsonl` 抓包会话文件，自动按时间戳升序排列供离线倍速回放。 */
export function parseJsonlSession(content: string): ParsedJsonlSession {
  const records: JsonlRecord[] = [];
  let skippedLines = 0;

  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;
    try {
      const parsed = JSON.parse(line) as Record<string, unknown>;
      if (
        typeof parsed.topic === "string" &&
        parsed.topic.length > 0 &&
        typeof parsed.payload === "string" &&
        typeof parsed.timestamp === "number" &&
        Number.isFinite(parsed.timestamp)
      ) {
        records.push({
          topic: parsed.topic,
          payload: parsed.payload,
          timestamp: parsed.timestamp,
          cloudId: typeof parsed.cloudId === "string" ? parsed.cloudId : undefined,
        });
      } else {
        skippedLines++;
      }
    } catch {
      skippedLines++;
    }
  }

  records.sort((a, b) => a.timestamp - b.timestamp);
  const durationMs =
    records.length >= 2 ? records[records.length - 1]!.timestamp - records[0]!.timestamp : 0;

  return { records, skippedLines, durationMs };
}
