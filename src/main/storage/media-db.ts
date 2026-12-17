import { DatabaseSync } from "node:sqlite";
import type { MqttMessageEvent } from "../../shared/ipc";
import {
  type MediaFileKind,
  type MediaFileRecord,
  type MediaListQuery,
  type MediaListResult,
  type MediaStorageConfig,
  parseFileUploadCallback,
  parseStorageConfigReply,
} from "../../shared/protocol/media";
import { parseTopic } from "../../shared/protocol/parser";

interface StorageConfigRow {
  cloud_id: string;
  gateway_sn: string;
  provider: string;
  endpoint: string;
  bucket: string;
  region: string | null;
  object_key_prefix: string | null;
  updated_at: number;
}

interface MediaFileRow {
  id: number;
  cloud_id: string;
  gateway_sn: string;
  object_key: string;
  path: string | null;
  name: string;
  kind: string;
  flight_id: string | null;
  drone_model_key: string | null;
  payload_model_key: string | null;
  is_original: number;
  create_time: string | null;
  shoot_lat: number | null;
  shoot_lng: number | null;
  abs_alt: number | null;
  rel_alt: number | null;
  gimbal_yaw: number | null;
  provider: string | null;
  endpoint: string | null;
  bucket: string | null;
  received_at: number;
}

function toStorageConfig(row: StorageConfigRow): MediaStorageConfig {
  return {
    cloudId: row.cloud_id,
    gatewaySn: row.gateway_sn,
    provider: row.provider,
    endpoint: row.endpoint,
    bucket: row.bucket,
    region: row.region,
    objectKeyPrefix: row.object_key_prefix,
    updatedAt: row.updated_at,
  };
}

function toMediaRecord(row: MediaFileRow): MediaFileRecord {
  return {
    id: row.id,
    cloudId: row.cloud_id,
    gatewaySn: row.gateway_sn,
    objectKey: row.object_key,
    path: row.path,
    name: row.name,
    kind: (row.kind === "photo" || row.kind === "video" ? row.kind : "other") as MediaFileKind,
    flightId: row.flight_id,
    droneModelKey: row.drone_model_key,
    payloadModelKey: row.payload_model_key,
    isOriginal: row.is_original === 1,
    createTime: row.create_time,
    shootLat: row.shoot_lat,
    shootLng: row.shoot_lng,
    absoluteAltitude: row.abs_alt,
    relativeAltitude: row.rel_alt,
    gimbalYawDeg: row.gimbal_yaw,
    provider: row.provider,
    endpoint: row.endpoint,
    bucket: row.bucket,
    receivedAt: row.received_at,
  };
}

/**
 * 独立于抓包环形缓存的航拍媒体库持久化引擎（Node 原生 SQLite WAL）：
 * - 自动旁路捕获 `storage_config_get` 响应中的 MinIO/OSS 公开存储路径（绝不落盘临时密钥）
 * - 自动去重记录每条 `file_upload_callback` 上传完成的原图/原视频与拍摄坐标元数据
 * - 即使清空抓包或应用重启，已记录的航拍媒体与对象存储位置均持久保留
 */
export class MediaDatabase {
  private readonly db: DatabaseSync;

  private readonly upsertStorageStmt;
  private readonly findGatewayStorageStmt;
  private readonly findLatestCloudStorageStmt;
  private readonly listCloudStoragesStmt;
  private readonly backfillMediaStorageStmt;
  private readonly upsertMediaStmt;
  private readonly countCloudMediaStmt;
  private readonly deleteByIdStmt;
  private readonly clearCloudMediaStmt;
  private readonly clearCloudStorageStmt;

  constructor(dbPath: string) {
    this.db = new DatabaseSync(dbPath);
    this.db.exec(`
      PRAGMA journal_mode = WAL;
      PRAGMA synchronous = NORMAL;

      CREATE TABLE IF NOT EXISTS media_storage_configs (
        cloud_id TEXT NOT NULL,
        gateway_sn TEXT NOT NULL,
        provider TEXT NOT NULL,
        endpoint TEXT NOT NULL,
        bucket TEXT NOT NULL,
        region TEXT,
        object_key_prefix TEXT,
        updated_at INTEGER NOT NULL,
        PRIMARY KEY (cloud_id, gateway_sn)
      );

      CREATE TABLE IF NOT EXISTS media_files (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        cloud_id TEXT NOT NULL,
        gateway_sn TEXT NOT NULL,
        object_key TEXT NOT NULL,
        path TEXT,
        name TEXT NOT NULL,
        kind TEXT NOT NULL,
        flight_id TEXT,
        drone_model_key TEXT,
        payload_model_key TEXT,
        is_original INTEGER NOT NULL DEFAULT 1,
        create_time TEXT,
        shoot_lat REAL,
        shoot_lng REAL,
        abs_alt REAL,
        rel_alt REAL,
        gimbal_yaw REAL,
        provider TEXT,
        endpoint TEXT,
        bucket TEXT,
        received_at INTEGER NOT NULL,
        UNIQUE(cloud_id, gateway_sn, object_key)
      );

      CREATE INDEX IF NOT EXISTS idx_media_files_cloud_ts
        ON media_files(cloud_id, received_at DESC, id DESC);
      CREATE INDEX IF NOT EXISTS idx_media_files_cloud_gw
        ON media_files(cloud_id, gateway_sn, received_at DESC);
    `);

    this.upsertStorageStmt = this.db.prepare(`
      INSERT INTO media_storage_configs (
        cloud_id, gateway_sn, provider, endpoint, bucket, region, object_key_prefix, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(cloud_id, gateway_sn) DO UPDATE SET
        provider = excluded.provider,
        endpoint = excluded.endpoint,
        bucket = excluded.bucket,
        region = excluded.region,
        object_key_prefix = excluded.object_key_prefix,
        updated_at = excluded.updated_at
    `);

    this.findGatewayStorageStmt = this.db.prepare(`
      SELECT * FROM media_storage_configs
      WHERE cloud_id = ? AND gateway_sn = ?
      LIMIT 1
    `);

    this.findLatestCloudStorageStmt = this.db.prepare(`
      SELECT * FROM media_storage_configs
      WHERE cloud_id = ?
      ORDER BY updated_at DESC
      LIMIT 1
    `);

    this.listCloudStoragesStmt = this.db.prepare(`
      SELECT * FROM media_storage_configs
      WHERE cloud_id = ?
      ORDER BY updated_at DESC
    `);

    this.backfillMediaStorageStmt = this.db.prepare(`
      UPDATE media_files
      SET provider = COALESCE(provider, ?),
          endpoint = COALESCE(endpoint, ?),
          bucket = COALESCE(bucket, ?)
      WHERE cloud_id = ? AND gateway_sn = ? AND (endpoint IS NULL OR bucket IS NULL)
    `);

    this.upsertMediaStmt = this.db.prepare(`
      INSERT INTO media_files (
        cloud_id, gateway_sn, object_key, path, name, kind,
        flight_id, drone_model_key, payload_model_key, is_original,
        create_time, shoot_lat, shoot_lng, abs_alt, rel_alt, gimbal_yaw,
        provider, endpoint, bucket, received_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(cloud_id, gateway_sn, object_key) DO UPDATE SET
        path = COALESCE(excluded.path, media_files.path),
        name = excluded.name,
        kind = excluded.kind,
        flight_id = COALESCE(excluded.flight_id, media_files.flight_id),
        drone_model_key = COALESCE(excluded.drone_model_key, media_files.drone_model_key),
        payload_model_key = COALESCE(excluded.payload_model_key, media_files.payload_model_key),
        is_original = excluded.is_original,
        create_time = COALESCE(excluded.create_time, media_files.create_time),
        shoot_lat = COALESCE(excluded.shoot_lat, media_files.shoot_lat),
        shoot_lng = COALESCE(excluded.shoot_lng, media_files.shoot_lng),
        abs_alt = COALESCE(excluded.abs_alt, media_files.abs_alt),
        rel_alt = COALESCE(excluded.rel_alt, media_files.rel_alt),
        gimbal_yaw = COALESCE(excluded.gimbal_yaw, media_files.gimbal_yaw),
        provider = COALESCE(excluded.provider, media_files.provider),
        endpoint = COALESCE(excluded.endpoint, media_files.endpoint),
        bucket = COALESCE(excluded.bucket, media_files.bucket),
        received_at = excluded.received_at
    `);

    this.countCloudMediaStmt = this.db.prepare(`
      SELECT COUNT(*) AS cnt FROM media_files WHERE cloud_id = ?
    `);

    this.deleteByIdStmt = this.db.prepare(`
      DELETE FROM media_files WHERE id = ?
    `);

    this.clearCloudMediaStmt = this.db.prepare(`
      DELETE FROM media_files WHERE cloud_id = ?
    `);

    this.clearCloudStorageStmt = this.db.prepare(`
      DELETE FROM media_storage_configs WHERE cloud_id = ?
    `);
  }

  /**
   * 实时旁路解析 MQTT 报文（先做极速字符串预检，常规 OSD/DRC 报文 0 JSON 解析开销）。
   */
  public ingestMqttEvent(event: MqttMessageEvent): { cloudId: string; total: number } | null {
    const isStorageReply =
      event.topic.endsWith("/requests_reply") && event.payload.includes("storage_config_get");
    const isUploadCallback =
      event.topic.endsWith("/events") && event.payload.includes("file_upload_callback");

    if (!isStorageReply && !isUploadCallback) {
      return null;
    }

    let json: Record<string, unknown>;
    try {
      const parsed = JSON.parse(event.payload);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
      json = parsed as Record<string, unknown>;
    } catch {
      return null;
    }

    const topicSn = parseTopic(event.topic).sn ?? "";

    if (isStorageReply) {
      const cfg = parseStorageConfigReply(json, topicSn, event.timestamp);
      if (!cfg) return null;
      this.upsertStorageStmt.run(
        event.cloudId,
        cfg.gatewaySn,
        cfg.provider,
        cfg.endpoint,
        cfg.bucket,
        cfg.region,
        cfg.objectKeyPrefix,
        cfg.updatedAt,
      );
      this.backfillMediaStorageStmt.run(
        cfg.provider,
        cfg.endpoint,
        cfg.bucket,
        event.cloudId,
        cfg.gatewaySn,
      );
      const countRow = this.countCloudMediaStmt.get(event.cloudId) as { cnt?: number } | undefined;
      return { cloudId: event.cloudId, total: countRow?.cnt ?? 0 };
    }

    if (isUploadCallback) {
      const media = parseFileUploadCallback(json, topicSn, event.timestamp);
      if (!media) return null;

      const storageRow =
        (this.findGatewayStorageStmt.get(event.cloudId, media.gatewaySn) as
          | StorageConfigRow
          | undefined) ??
        (this.findLatestCloudStorageStmt.get(event.cloudId) as StorageConfigRow | undefined);

      this.upsertMediaStmt.run(
        event.cloudId,
        media.gatewaySn,
        media.objectKey,
        media.path,
        media.name,
        media.kind,
        media.flightId,
        media.droneModelKey,
        media.payloadModelKey,
        media.isOriginal ? 1 : 0,
        media.createTime,
        media.shootLat,
        media.shootLng,
        media.absoluteAltitude,
        media.relativeAltitude,
        media.gimbalYawDeg,
        storageRow?.provider ?? null,
        storageRow?.endpoint ?? null,
        storageRow?.bucket ?? null,
        media.receivedAt,
      );

      const countRow = this.countCloudMediaStmt.get(event.cloudId) as { cnt?: number } | undefined;
      return { cloudId: event.cloudId, total: countRow?.cnt ?? 0 };
    }

    return null;
  }

  public list(query: MediaListQuery): MediaListResult {
    const where: string[] = ["cloud_id = ?"];
    const params: Array<string | number> = [query.cloudId];

    if (query.gatewaySn && query.gatewaySn.trim().length > 0) {
      where.push("gateway_sn = ?");
      params.push(query.gatewaySn.trim());
    }

    if (query.kind && query.kind !== "all") {
      where.push("kind = ?");
      params.push(query.kind);
    }

    if (query.search && query.search.trim().length > 0) {
      const pattern = `%${query.search.trim()}%`;
      where.push("(name LIKE ? OR object_key LIKE ? OR path LIKE ? OR flight_id LIKE ?)");
      params.push(pattern, pattern, pattern, pattern);
    }

    const whereSql = where.join(" AND ");
    const limit = Math.max(1, Math.min(500, query.limit ?? 120));
    const offset = Math.max(0, query.offset ?? 0);

    const countStmt = this.db.prepare(`SELECT COUNT(*) AS cnt FROM media_files WHERE ${whereSql}`);
    const countRow = countStmt.get(...params) as { cnt?: number } | undefined;
    const total = countRow?.cnt ?? 0;

    const listStmt = this.db.prepare(`
      SELECT * FROM media_files
      WHERE ${whereSql}
      ORDER BY received_at DESC, id DESC
      LIMIT ? OFFSET ?
    `);
    const rows = listStmt.all(...params, limit, offset) as unknown as MediaFileRow[];
    const storageRows = this.listCloudStoragesStmt.all(
      query.cloudId,
    ) as unknown as StorageConfigRow[];

    return {
      items: rows.map(toMediaRecord),
      total,
      storageConfigs: storageRows.map(toStorageConfig),
    };
  }

  public deleteById(id: number): boolean {
    const res = this.deleteByIdStmt.run(id);
    return Number(res.changes ?? 0) > 0;
  }

  public clearCloud(cloudId: string): void {
    this.clearCloudMediaStmt.run(cloudId);
    this.clearCloudStorageStmt.run(cloudId);
  }

  public close(): void {
    this.db.close();
  }
}
