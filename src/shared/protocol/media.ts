export type MediaFileKind = "photo" | "video" | "other";

/** 从 `storage_config_get` 回执中自动识别并缓存的对象存储非敏感元信息（不存任何临时密钥）。 */
export interface MediaStorageConfig {
  cloudId: string;
  gatewaySn: string;
  provider: string;
  endpoint: string;
  bucket: string;
  region: string | null;
  objectKeyPrefix: string | null;
  updatedAt: number;
}

/** 持久化在主进程数据库中的单条机场媒体文件上传记录（源自 `file_upload_callback`）。 */
export interface MediaFileRecord {
  id: number;
  cloudId: string;
  gatewaySn: string;
  objectKey: string;
  path: string | null;
  name: string;
  kind: MediaFileKind;
  flightId: string | null;
  droneModelKey: string | null;
  payloadModelKey: string | null;
  isOriginal: boolean;
  createTime: string | null;
  shootLat: number | null;
  shootLng: number | null;
  absoluteAltitude: number | null;
  relativeAltitude: number | null;
  gimbalYawDeg: number | null;
  provider: string | null;
  endpoint: string | null;
  bucket: string | null;
  receivedAt: number;
}

export interface MediaListQuery {
  cloudId: string;
  gatewaySn?: string;
  kind?: MediaFileKind | "all";
  search?: string;
  limit?: number;
  offset?: number;
}

export interface MediaListResult {
  items: MediaFileRecord[];
  total: number;
  storageConfigs: MediaStorageConfig[];
}

export interface ParsedStorageConfigReply {
  gatewaySn: string;
  provider: string;
  endpoint: string;
  bucket: string;
  region: string | null;
  objectKeyPrefix: string | null;
  updatedAt: number;
}

export interface ParsedMediaUploadCallback {
  gatewaySn: string;
  objectKey: string;
  path: string | null;
  name: string;
  kind: MediaFileKind;
  flightId: string | null;
  droneModelKey: string | null;
  payloadModelKey: string | null;
  isOriginal: boolean;
  createTime: string | null;
  shootLat: number | null;
  shootLng: number | null;
  absoluteAltitude: number | null;
  relativeAltitude: number | null;
  gimbalYawDeg: number | null;
  receivedAt: number;
}

const PHOTO_EXTS = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".bmp",
  ".tif",
  ".tiff",
  ".dng",
  ".gif",
  ".heic",
]);

const VIDEO_EXTS = new Set([".mp4", ".mov", ".mkv", ".webm", ".avi", ".m4v", ".ts"]);

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return value != null && typeof value === "object" && !Array.isArray(value);
}

function asNonEmptyString(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function asFiniteNumber(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return null;
    const parsed = Number(trimmed);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

function asBooleanFlag(value: unknown, fallback = true): boolean {
  if (typeof value === "boolean") return value;
  if (typeof value === "number") return value !== 0;
  if (typeof value === "string") {
    if (value === "1" || value.toLowerCase() === "true") return true;
    if (value === "0" || value.toLowerCase() === "false") return false;
  }
  return fallback;
}

export function inferMediaFileKind(nameOrKey: string): MediaFileKind {
  const clean = nameOrKey.split("?")[0] ?? nameOrKey;
  const dot = clean.lastIndexOf(".");
  if (dot < 0) return "other";
  const ext = clean.slice(dot).toLowerCase();
  if (PHOTO_EXTS.has(ext)) return "photo";
  if (VIDEO_EXTS.has(ext)) return "video";
  return "other";
}

function extractBaseName(objectKey: string): string {
  const normalized = objectKey.replace(/\\/g, "/");
  const idx = normalized.lastIndexOf("/");
  return idx >= 0 ? normalized.slice(idx + 1) : normalized;
}

/**
 * 解析 `thing/product/{gateway_sn}/requests_reply` 中的 `storage_config_get` 响应。
 * 严格忽略临时上传密钥 `credentials`，仅提取公开访问所需的 `endpoint / bucket / provider`。
 */
export function parseStorageConfigReply(
  payload: Record<string, unknown>,
  fallbackGatewaySn: string,
  timestamp = Date.now(),
): ParsedStorageConfigReply | null {
  if (payload.method !== "storage_config_get") return null;
  const data = isPlainRecord(payload.data) ? payload.data : null;
  if (!data) return null;
  if (typeof data.result === "number" && data.result !== 0) return null;
  const output = isPlainRecord(data.output) ? data.output : null;
  if (!output) return null;

  const endpoint = asNonEmptyString(output.endpoint);
  const bucket = asNonEmptyString(output.bucket);
  if (!endpoint || !bucket) return null;

  const gatewaySn = asNonEmptyString(payload.gateway) ?? fallbackGatewaySn;
  if (!gatewaySn) return null;

  return {
    gatewaySn,
    provider: (asNonEmptyString(output.provider) ?? "minio").toLowerCase(),
    endpoint,
    bucket,
    region: asNonEmptyString(output.region),
    objectKeyPrefix: asNonEmptyString(output.object_key_prefix),
    updatedAt: timestamp,
  };
}

/**
 * 解析 `thing/product/{gateway_sn}/events` 中的 `file_upload_callback` 媒体上传完成事件。
 */
export function parseFileUploadCallback(
  payload: Record<string, unknown>,
  fallbackGatewaySn: string,
  timestamp = Date.now(),
): ParsedMediaUploadCallback | null {
  if (payload.method !== "file_upload_callback") return null;
  const data = isPlainRecord(payload.data) ? payload.data : null;
  const file = data && isPlainRecord(data.file) ? data.file : null;
  if (!file) return null;

  const objectKey = asNonEmptyString(file.object_key);
  if (!objectKey) return null;

  const gatewaySn = asNonEmptyString(payload.gateway) ?? fallbackGatewaySn;
  if (!gatewaySn) return null;

  const name = asNonEmptyString(file.name) ?? extractBaseName(objectKey);
  const path = asNonEmptyString(file.path);
  const ext = isPlainRecord(file.ext) ? file.ext : null;
  const metadata = isPlainRecord(file.metadata) ? file.metadata : null;
  const shootPos =
    metadata && isPlainRecord(metadata.shoot_position) ? metadata.shoot_position : null;

  const kind = inferMediaFileKind(name || objectKey);

  return {
    gatewaySn,
    objectKey,
    path,
    name,
    kind,
    flightId: asNonEmptyString(ext?.flight_id),
    droneModelKey: asNonEmptyString(ext?.drone_model_key),
    payloadModelKey: asNonEmptyString(ext?.payload_model_key),
    isOriginal: asBooleanFlag(ext?.is_original, true),
    createTime: asNonEmptyString(metadata?.create_time),
    shootLat: asFiniteNumber(shootPos?.lat),
    shootLng: asFiniteNumber(shootPos?.lng),
    absoluteAltitude: asFiniteNumber(metadata?.absolute_altitude),
    relativeAltitude: asFiniteNumber(metadata?.relative_altitude),
    gimbalYawDeg: asFiniteNumber(metadata?.gimbal_yaw_degree),
    receivedAt: timestamp,
  };
}

function normalizeEndpointUrl(raw: string): string | null {
  const trimmed = raw.trim().replace(/\/+$/, "");
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  // 裸 IP 或 localhost 默认补 http://，域名默认补 https://
  const looksLikeLocalOrIp = /^(localhost|\d{1,3}(?:\.\d{1,3}){3})(:\d+)?(\/|$)/i.test(trimmed);
  return `${looksLikeLocalOrIp ? "http" : "https"}://${trimmed}`;
}

function encodeObjectKeyPath(objectKey: string): string {
  return objectKey
    .replace(/^\/+/, "")
    .split("/")
    .filter((seg) => seg.length > 0)
    .map((seg) => encodeURIComponent(seg))
    .join("/");
}

/**
 * 拼接公网可直接访问的媒体直链（优先采用云平台手动覆盖地址，其次使用自动识别的 MinIO/OSS endpoint + bucket）。
 */
export function resolveMediaFileUrl(
  record: Pick<MediaFileRecord, "objectKey" | "endpoint" | "bucket" | "provider">,
  options: {
    overrideBaseUrl?: string;
    fallbackStorage?: Pick<MediaStorageConfig, "endpoint" | "bucket" | "provider"> | null;
  } = {},
): string | null {
  const encodedKey = encodeObjectKeyPath(record.objectKey);
  if (!encodedKey) return null;

  const bucket = record.bucket ?? options.fallbackStorage?.bucket ?? null;
  const provider = (record.provider ?? options.fallbackStorage?.provider ?? "minio").toLowerCase();

  // 1. 优先使用用户在云平台配置中手动填写的 MinIO 公网访问前缀（如 https://minio.example.com/dji-media）
  const override = options.overrideBaseUrl?.trim();
  if (override) {
    const normalizedOverride = normalizeEndpointUrl(override);
    if (normalizedOverride) {
      try {
        const parsed = new URL(normalizedOverride);
        const cleanPath = parsed.pathname.replace(/\/+$/, "");
        if (cleanPath.length > 0) {
          return `${parsed.origin}${cleanPath}/${encodedKey}`;
        }
        return bucket
          ? `${parsed.origin}/${encodeURIComponent(bucket)}/${encodedKey}`
          : `${parsed.origin}/${encodedKey}`;
      } catch {
        return `${normalizedOverride}/${encodedKey}`;
      }
    }
  }

  // 2. 自动使用从 `storage_config_get` 截获并缓存的 endpoint + bucket
  const rawEndpoint = record.endpoint ?? options.fallbackStorage?.endpoint ?? null;
  if (!rawEndpoint) return null;
  const normalizedEndpoint = normalizeEndpointUrl(rawEndpoint);
  if (!normalizedEndpoint) return null;

  try {
    const parsed = new URL(normalizedEndpoint);
    const cleanPath = parsed.pathname.replace(/\/+$/, "");
    if (provider === "ali" && bucket) {
      const host = parsed.host.toLowerCase().startsWith(`${bucket.toLowerCase()}.`)
        ? parsed.host
        : `${bucket}.${parsed.host}`;
      return `${parsed.protocol}//${host}${cleanPath}/${encodedKey}`;
    }
    if (bucket) {
      const bucketSeg = encodeURIComponent(bucket);
      if (cleanPath === `/${bucketSeg}` || cleanPath.endsWith(`/${bucketSeg}`)) {
        return `${parsed.origin}${cleanPath}/${encodedKey}`;
      }
      return `${parsed.origin}${cleanPath}/${bucketSeg}/${encodedKey}`;
    }
    return `${parsed.origin}${cleanPath}/${encodedKey}`;
  } catch {
    return bucket
      ? `${normalizedEndpoint}/${encodeURIComponent(bucket)}/${encodedKey}`
      : `${normalizedEndpoint}/${encodedKey}`;
  }
}
