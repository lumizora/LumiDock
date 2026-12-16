import fs from "node:fs";
import { DatabaseSync } from "node:sqlite";
import type { MqttMessageEvent } from "../../shared/ipc";
import {
  lookupErrorCode,
  serializeJsonlLine,
  TRANSACTION_CHANNELS,
} from "../../shared/protocol/inspector";
import { extractPacketMeta, parseTopic } from "../../shared/protocol/parser";
import type {
  PacketChannel,
  PacketCloudStats,
  PacketDetailResult,
  PacketDirection,
  PacketFull,
  PacketSummary,
  PacketWindowQuery,
  PacketWindowResult,
  RpcTransactionSummary,
  TransactionWindowQuery,
  TransactionWindowResult,
} from "../../shared/protocol/types";

const MAX_ROWS_PER_CLOUD = 150_000;
const BATCH_FLUSH_MS = 350;
const BATCH_MAX_PENDING = 500;

interface PendingInsert {
  cloudId: string;
  ts: number;
  topic: string;
  sn: string | null;
  channel: PacketChannel;
  direction: PacketDirection;
  method: string | null;
  tid: string | null;
  bid: string | null;
  gateway: string | null;
  result: number | null;
  needReply: number;
  progressPercent: number | null;
  byteSize: number;
  isRpc: number;
  payload: string;
}

interface PacketRowRaw {
  id: number;
  cloud_id: string;
  ts: number;
  topic: string;
  sn: string | null;
  channel: string;
  direction: string;
  method: string | null;
  tid: string | null;
  bid: string | null;
  gateway: string | null;
  result: number | null;
  need_reply: number;
  progress_percent: number | null;
  byte_size: number;
  is_rpc: number;
  payload?: string;
}

function toSummary(row: PacketRowRaw): PacketSummary {
  return {
    id: row.id,
    cloudId: row.cloud_id,
    timestamp: row.ts,
    topic: row.topic,
    sn: row.sn,
    channel: row.channel as PacketChannel,
    direction: row.direction as PacketDirection,
    method: row.method,
    tid: row.tid,
    bid: row.bid,
    gateway: row.gateway,
    result: row.result,
    needReply: row.need_reply === 1,
    progressPercent: row.progress_percent,
    byteSize: row.byte_size,
  };
}

function toFull(row: PacketRowRaw): PacketFull {
  return {
    ...toSummary(row),
    payload: row.payload ?? "",
  };
}

/**
 * 基于 Electron 42 / Node 24 原生 `node:sqlite`（WAL 模式）的百万级主进程抓包存储引擎。
 *
 * - 写入走 150ms 批量事务（`BEGIN IMMEDIATE ... COMMIT`），单核吞吐 > 50,000 条/秒
 * - 列表查询只读轻量摘要列（不触碰 payload 正文）
 * - 点击某行时通过复合索引 (cloud_id, sn, channel, id) 亚毫秒拉取正文及上一帧对照报文
 */
export class PacketDatabase {
  private readonly db: DatabaseSync;
  private pending: PendingInsert[] = [];
  private flushTimer: ReturnType<typeof setTimeout> | null = null;
  private isPaused = false;
  private onStatsChanged?: (stats: PacketCloudStats) => void;
  private insertCountSincePrune = 0;
  private readonly statsCache = new Map<string, PacketCloudStats>();

  private readonly insertStmt;
  private readonly countMaxStmt;
  private readonly countRpcStmt;
  private readonly pruneDeleteStmt;
  private readonly detailStmt;
  private readonly prevComparableStmt;
  private readonly deleteCloudStmt;

  constructor(dbPath: string, onStatsChanged?: (stats: PacketCloudStats) => void) {
    this.onStatsChanged = onStatsChanged;
    this.db = new DatabaseSync(dbPath);
    this.db.exec(`
      PRAGMA journal_mode = WAL;
      PRAGMA synchronous = NORMAL;
      PRAGMA temp_store = MEMORY;
      PRAGMA cache_size = -8000;
      PRAGMA journal_size_limit = 16777216;

      CREATE TABLE IF NOT EXISTS packets (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        cloud_id TEXT NOT NULL,
        ts INTEGER NOT NULL,
        topic TEXT NOT NULL,
        sn TEXT,
        channel TEXT NOT NULL,
        direction TEXT NOT NULL,
        method TEXT,
        tid TEXT,
        bid TEXT,
        gateway TEXT,
        result INTEGER,
        need_reply INTEGER NOT NULL DEFAULT 0,
        progress_percent REAL,
        byte_size INTEGER NOT NULL,
        is_rpc INTEGER NOT NULL DEFAULT 0,
        payload TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_packets_cloud_id ON packets(cloud_id, id);
      CREATE INDEX IF NOT EXISTS idx_packets_cloud_channel ON packets(cloud_id, channel, id);
      CREATE INDEX IF NOT EXISTS idx_packets_cloud_sn_ch ON packets(cloud_id, sn, channel, id);
      CREATE INDEX IF NOT EXISTS idx_packets_cloud_rpc ON packets(cloud_id, is_rpc, id);
      CREATE INDEX IF NOT EXISTS idx_packets_cloud_tid ON packets(cloud_id, tid);
      CREATE INDEX IF NOT EXISTS idx_packets_cloud_bid ON packets(cloud_id, bid);
    `);

    this.insertStmt = this.db.prepare(`
      INSERT INTO packets (
        cloud_id, ts, topic, sn, channel, direction, method, tid, bid,
        gateway, result, need_reply, progress_percent, byte_size, is_rpc, payload
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    this.countMaxStmt = this.db.prepare(`
      SELECT COUNT(*) AS totalCount, COALESCE(MAX(id), 0) AS latestId
      FROM packets WHERE cloud_id = ?
    `);
    this.countRpcStmt = this.db.prepare(`
      SELECT COUNT(*) AS rpcCount
      FROM packets WHERE cloud_id = ? AND is_rpc = 1
    `);
    this.pruneDeleteStmt = this.db.prepare(`
      DELETE FROM packets WHERE id IN (
        SELECT id FROM packets WHERE cloud_id = ? ORDER BY id ASC LIMIT ?
      )
    `);
    this.detailStmt = this.db.prepare(`
      SELECT
        id, cloud_id, ts, topic, sn, channel, direction, method, tid, bid,
        gateway, result, need_reply, progress_percent, byte_size, is_rpc, payload
      FROM packets WHERE id = ?
    `);
    this.prevComparableStmt = this.db.prepare(`
      SELECT
        id, cloud_id, ts, topic, sn, channel, direction, method, tid, bid,
        gateway, result, need_reply, progress_percent, byte_size, is_rpc, payload
      FROM packets
      WHERE cloud_id = ? AND sn = ? AND channel = ? AND id < ?
      ORDER BY id DESC
      LIMIT 1
    `);
    this.deleteCloudStmt = this.db.prepare("DELETE FROM packets WHERE cloud_id = ?");
  }

  setPaused(paused: boolean): void {
    this.isPaused = paused;
  }

  getPaused(): boolean {
    return this.isPaused;
  }

  enqueue(event: MqttMessageEvent): void {
    if (this.isPaused) return;
    this.pending.push(this.prepareRow(event));
    if (this.pending.length >= BATCH_MAX_PENDING) {
      this.flush();
      return;
    }
    if (!this.flushTimer) {
      this.flushTimer = setTimeout(() => this.flush(), BATCH_FLUSH_MS);
    }
  }

  ingestImmediate(events: MqttMessageEvent[]): PacketCloudStats | null {
    if (events.length === 0) return null;
    for (const event of events) {
      this.pending.push(this.prepareRow(event));
    }
    this.flush();
    const lastCloud = events[events.length - 1]?.cloudId;
    return lastCloud ? this.getCloudStats(lastCloud) : null;
  }

  private prepareRow(event: MqttMessageEvent): PendingInsert {
    let parsedJson: Record<string, unknown> | null = null;
    try {
      const val = JSON.parse(event.payload);
      if (val && typeof val === "object" && !Array.isArray(val)) {
        parsedJson = val as Record<string, unknown>;
      }
    } catch {
      // 保留原始非 JSON 载荷
    }
    const parsedTopic = parseTopic(event.topic);
    const meta = extractPacketMeta(parsedJson);
    const isRpc = TRANSACTION_CHANNELS.has(parsedTopic.channel) ? 1 : 0;

    return {
      cloudId: event.cloudId,
      ts: event.timestamp,
      topic: event.topic,
      sn: parsedTopic.sn,
      channel: parsedTopic.channel,
      direction: parsedTopic.direction,
      method: meta.method,
      tid: meta.tid,
      bid: meta.bid,
      gateway: meta.gateway,
      result: meta.result,
      needReply: meta.needReply ? 1 : 0,
      progressPercent: meta.progressPercent,
      byteSize: Buffer.byteLength(event.payload, "utf-8"),
      isRpc,
      payload: event.payload,
    };
  }

  flush(): void {
    if (this.flushTimer) {
      clearTimeout(this.flushTimer);
      this.flushTimer = null;
    }
    if (this.pending.length === 0) return;

    const batch = this.pending;
    this.pending = [];
    const batchDeltas = new Map<string, { total: number; rpc: number; latestId: number }>();

    this.db.exec("BEGIN IMMEDIATE");
    try {
      for (const row of batch) {
        const res = this.insertStmt.run(
          row.cloudId,
          row.ts,
          row.topic,
          row.sn,
          row.channel,
          row.direction,
          row.method,
          row.tid,
          row.bid,
          row.gateway,
          row.result,
          row.needReply,
          row.progressPercent,
          row.byteSize,
          row.isRpc,
          row.payload,
        );
        const insertedId = Number(res.lastInsertRowid ?? 0);
        const delta = batchDeltas.get(row.cloudId);
        if (delta) {
          delta.total += 1;
          delta.rpc += row.isRpc;
          if (insertedId > delta.latestId) delta.latestId = insertedId;
        } else {
          batchDeltas.set(row.cloudId, {
            total: 1,
            rpc: row.isRpc,
            latestId: insertedId,
          });
        }
      }
      this.db.exec("COMMIT");
    } catch (err) {
      this.db.exec("ROLLBACK");
      console.error("[packet-db] batch insert failed:", err);
      return;
    }

    // O(1) 增量更新统计缓存，彻底避免每次 flush 全表扫描 SUM(is_rpc)
    for (const [cloudId, delta] of batchDeltas) {
      const cached = this.statsCache.get(cloudId);
      if (cached) {
        cached.totalCount += delta.total;
        cached.rpcCount += delta.rpc;
        if (delta.latestId > cached.latestId) cached.latestId = delta.latestId;
      }
    }

    this.insertCountSincePrune += batch.length;
    if (this.insertCountSincePrune >= 5000) {
      this.insertCountSincePrune = 0;
      for (const cloudId of batchDeltas.keys()) {
        this.pruneIfNeeded(cloudId);
      }
    }

    if (this.onStatsChanged) {
      for (const cloudId of batchDeltas.keys()) {
        this.onStatsChanged(this.getCloudStats(cloudId));
      }
    }
  }

  private pruneIfNeeded(cloudId: string): void {
    const stats = this.getCloudStats(cloudId);
    if (stats.totalCount <= MAX_ROWS_PER_CLOUD) return;
    const excess = stats.totalCount - MAX_ROWS_PER_CLOUD;
    this.pruneDeleteStmt.run(cloudId, excess);
    this.statsCache.delete(cloudId);
  }

  getCloudStats(cloudId: string): PacketCloudStats {
    const cached = this.statsCache.get(cloudId);
    if (cached) {
      return { ...cached };
    }
    // 使用覆盖索引 (cloud_id, id) 与 (cloud_id, is_rpc, id) 分别统计，避免触碰 payload 数据页
    const baseRow = this.countMaxStmt.get(cloudId) as
      | { totalCount: number; latestId: number }
      | undefined;
    const rpcRow = this.countRpcStmt.get(cloudId) as { rpcCount: number } | undefined;
    const fresh: PacketCloudStats = {
      cloudId,
      totalCount: Number(baseRow?.totalCount ?? 0),
      rpcCount: Number(rpcRow?.rpcCount ?? 0),
      latestId: Number(baseRow?.latestId ?? 0),
    };
    this.statsCache.set(cloudId, fresh);
    return { ...fresh };
  }

  queryPacketsWindow(query: PacketWindowQuery): PacketWindowResult {
    const conditions: string[] = ["cloud_id = ?"];
    const args: Array<string | number> = [query.cloudId];

    if (query.channel && query.channel !== "all") {
      conditions.push("channel = ?");
      args.push(query.channel);
    }
    if (query.channels && query.channels.length > 0) {
      const placeholders = query.channels.map(() => "?").join(",");
      conditions.push(`channel IN (${placeholders})`);
      args.push(...query.channels);
    }
    if (query.direction && query.direction !== "all") {
      conditions.push("direction = ?");
      args.push(query.direction);
    }
    if (query.snList && query.snList.length > 0) {
      const placeholders = query.snList.map(() => "?").join(",");
      conditions.push(`LOWER(sn) IN (${placeholders})`);
      args.push(...query.snList.map((s) => s.toLowerCase()));
    }
    if (query.tid) {
      conditions.push("tid = ?");
      args.push(query.tid);
    }
    if (query.search && query.search.trim().length > 0) {
      const pattern = `%${query.search.trim()}%`;
      if (query.searchBody) {
        conditions.push(
          "(topic LIKE ? OR method LIKE ? OR tid LIKE ? OR bid LIKE ? OR payload LIKE ?)",
        );
        args.push(pattern, pattern, pattern, pattern, pattern);
      } else {
        conditions.push("(topic LIKE ? OR method LIKE ? OR tid LIKE ? OR bid LIKE ?)");
        args.push(pattern, pattern, pattern, pattern);
      }
    }

    const where = conditions.join(" AND ");
    const countRow = this.db
      .prepare(`SELECT COUNT(*) AS cnt FROM packets WHERE ${where}`)
      .get(...args) as { cnt: number } | undefined;
    const totalCount = Number(countRow?.cnt ?? 0);

    const orderDir = query.order === "desc" ? "DESC" : "ASC";
    const limit = Math.max(1, Math.min(200, query.limit));
    const offset = query.tail ? Math.max(0, totalCount - limit) : Math.max(0, query.offset);

    const rows = this.db
      .prepare(
        `SELECT
          id, cloud_id, ts, topic, sn, channel, direction, method, tid, bid,
          gateway, result, need_reply, progress_percent, byte_size, is_rpc
        FROM packets
        WHERE ${where}
        ORDER BY id ${orderDir}
        LIMIT ? OFFSET ?`,
      )
      .all(...args, limit, offset) as unknown as PacketRowRaw[];

    return {
      totalCount,
      offset,
      items: rows.map(toSummary),
    };
  }

  getPacketDetail(id: number): PacketDetailResult {
    const row = this.detailStmt.get(id) as unknown as PacketRowRaw | undefined;

    if (!row) {
      return { packet: null, prevComparable: null };
    }

    let prevComparable: PacketFull | null = null;
    if (row.sn) {
      const prevRow = this.prevComparableStmt.get(
        row.cloud_id,
        row.sn,
        row.channel,
        row.id,
      ) as unknown as PacketRowRaw | undefined;
      if (prevRow) {
        prevComparable = toFull(prevRow);
      }
    }

    return {
      packet: toFull(row),
      prevComparable,
    };
  }

  queryTransactionsWindow(query: TransactionWindowQuery): TransactionWindowResult {
    // 仅扫描 is_rpc = 1 的轻量摘要列，彻底免疫百万条 OSD 遥测
    const rows = this.db
      .prepare(
        `SELECT
          id, cloud_id, ts, topic, sn, channel, direction, method, tid, bid,
          gateway, result, need_reply, progress_percent, byte_size, is_rpc
        FROM packets
        WHERE cloud_id = ? AND is_rpc = 1
        ORDER BY id ASC`,
      )
      .all(query.cloudId) as unknown as PacketRowRaw[];

    const groups = new Map<string, PacketRowRaw[]>();
    for (const row of rows) {
      const key = row.tid ? `tid:${row.tid}` : `pkt:${row.id}`;
      const list = groups.get(key);
      if (list) list.push(row);
      else groups.set(key, [row]);
    }

    const allTx: RpcTransactionSummary[] = [];
    for (const [key, list] of groups.entries()) {
      const first = list[0]!;
      const last = list[list.length - 1]!;

      const reqRow = list.find(
        (r) =>
          r.channel === "services" ||
          r.channel === "requests" ||
          r.channel === "status" ||
          (r.channel === "events" && r.need_reply === 1),
      );
      const replyRow = list.find(
        (r) =>
          r.channel === "services_reply" ||
          r.channel === "requests_reply" ||
          r.channel === "status_reply" ||
          r.channel === "events_reply" ||
          r.channel === "state_reply",
      );

      let direction: RpcTransactionSummary["direction"] = "event-only";
      if (list.some((r) => r.channel === "services" || r.channel === "services_reply")) {
        direction = "cloud-to-device";
      } else if (
        list.some(
          (r) =>
            r.channel === "requests" ||
            r.channel === "requests_reply" ||
            r.channel === "status" ||
            r.channel === "status_reply" ||
            r.channel === "events_reply" ||
            r.need_reply === 1,
        )
      ) {
        direction = "device-to-cloud";
      }

      let result: number | null = null;
      let progressPercent: number | null = null;
      for (let i = list.length - 1; i >= 0; i--) {
        const r = list[i]!;
        if (result == null && r.result != null) result = r.result;
        if (progressPercent == null && r.progress_percent != null) {
          progressPercent = r.progress_percent;
        }
      }

      const errorText = result != null ? lookupErrorCode(result) : null;
      let status: RpcTransactionSummary["status"] = "event";
      if (result != null) status = result === 0 ? "ok" : "error";
      else if (reqRow && !replyRow) status = "pending";
      else if (replyRow) status = "ok";

      const startedAt = reqRow?.ts ?? first.ts;
      const rttMs = reqRow && replyRow && replyRow.ts >= reqRow.ts ? replyRow.ts - reqRow.ts : null;

      allTx.push({
        key,
        tid: first.tid ?? String(first.id),
        bid: list.find((r) => r.bid)?.bid ?? null,
        method: list.find((r) => r.method)?.method ?? first.channel,
        sn: list.find((r) => r.sn)?.sn ?? "unknown",
        gateway: list.find((r) => r.gateway)?.gateway ?? null,
        direction,
        status,
        result,
        errorText,
        startedAt,
        lastUpdatedAt: last.ts,
        rttMs,
        progressPercent,
        packetCount: list.length,
      });
    }

    const q = query.search?.trim().toLowerCase() ?? "";
    const filtered = allTx.filter((tx) => {
      if (query.filter === "cloud-to-device" && tx.direction !== "cloud-to-device") return false;
      if (query.filter === "device-to-cloud" && tx.direction !== "device-to-cloud") return false;
      if (query.filter === "errors" && tx.status !== "error") return false;
      if (!q) return true;
      return (
        tx.method.toLowerCase().includes(q) ||
        tx.sn.toLowerCase().includes(q) ||
        tx.tid.toLowerCase().includes(q) ||
        (tx.errorText?.toLowerCase().includes(q) ?? false)
      );
    });

    const ordered = query.order === "desc" ? filtered.reverse() : filtered;
    const offset = Math.max(0, query.offset);
    const limit = Math.max(1, Math.min(200, query.limit));

    return {
      totalCount: ordered.length,
      offset,
      items: ordered.slice(offset, offset + limit),
    };
  }

  getTransactionSteps(cloudId: string, txKey: string): PacketFull[] {
    if (txKey.startsWith("tid:")) {
      const tid = txKey.slice(4);
      const rows = this.db
        .prepare(
          `SELECT
            id, cloud_id, ts, topic, sn, channel, direction, method, tid, bid,
            gateway, result, need_reply, progress_percent, byte_size, is_rpc, payload
          FROM packets
          WHERE cloud_id = ? AND is_rpc = 1 AND tid = ?
          ORDER BY id ASC`,
        )
        .all(cloudId, tid) as unknown as PacketRowRaw[];
      return rows.map(toFull);
    }

    if (txKey.startsWith("pkt:")) {
      const id = Number(txKey.slice(4));
      if (!Number.isFinite(id)) return [];
      const res = this.getPacketDetail(id);
      return res.packet ? [res.packet] : [];
    }

    return [];
  }

  /**
   * 按 tid 或 bid 完整串联一条指令的整个生命周期：
   * services → services_reply → 所有后续异步 events（兼容大疆异步事件换新 tid 但保留 bid 的行为）。
   */
  getCommandExecutionSteps(cloudId: string, tid: string, bid: string): PacketFull[] {
    if (!tid && !bid) return [];
    const rows = this.db
      .prepare(
        `SELECT
          id, cloud_id, ts, topic, sn, channel, direction, method, tid, bid,
          gateway, result, need_reply, progress_percent, byte_size, is_rpc, payload
        FROM packets
        WHERE cloud_id = ? AND is_rpc = 1 AND (tid = ? OR (? != '' AND bid = ?))
        ORDER BY id ASC`,
      )
      .all(cloudId, tid, bid, bid) as unknown as PacketRowRaw[];
    return rows.map(toFull);
  }

  clearCloud(cloudId: string): PacketCloudStats {
    this.flush();
    this.deleteCloudStmt.run(cloudId);
    const empty: PacketCloudStats = {
      cloudId,
      totalCount: 0,
      rpcCount: 0,
      latestId: 0,
    };
    this.statsCache.set(cloudId, empty);
    this.onStatsChanged?.({ ...empty });
    return { ...empty };
  }

  async exportCloudToJsonl(cloudId: string, targetFilePath: string): Promise<number> {
    this.flush();
    const out = fs.createWriteStream(targetFilePath, { flags: "w", encoding: "utf-8" });
    let count = 0;
    const pageSize = 2000;
    let lastId = 0;

    try {
      const stmt = this.db.prepare(
        `SELECT id, cloud_id, ts, topic, payload
         FROM packets
         WHERE cloud_id = ? AND id > ?
         ORDER BY id ASC
         LIMIT ?`,
      );
      while (true) {
        const rows = stmt.all(cloudId, lastId, pageSize) as Array<{
          id: number;
          cloud_id: string;
          ts: number;
          topic: string;
          payload: string;
        }>;
        if (rows.length === 0) break;
        for (const row of rows) {
          lastId = row.id;
          count += 1;
          const line = `${serializeJsonlLine({
            timestamp: row.ts,
            topic: row.topic,
            payload: row.payload,
            cloudId: row.cloud_id,
          })}\n`;
          if (!out.write(line)) {
            await new Promise<void>((resolve) => out.once("drain", resolve));
          }
        }
      }
    } finally {
      await new Promise<void>((resolve) => out.end(() => resolve()));
    }

    return count;
  }

  close(): void {
    this.flush();
    this.db.close();
  }
}
