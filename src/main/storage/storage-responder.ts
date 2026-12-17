import crypto from "node:crypto";
import type { StorageResponderConfig } from "../../shared/dji";
import type { MqttMessageEvent, WorkMode } from "../../shared/ipc";
import { parseTopic } from "../../shared/protocol/parser";

export interface ResolvedStorageCredentials {
  accessKeyId: string;
  accessKeySecret: string;
  securityToken: string;
  expire: number;
  stsUsed: boolean;
}

export interface StorageTestResult {
  ok: boolean;
  message?: string;
  stsUsed?: boolean;
  error?: string;
}

function sha256Hex(content: string): string {
  return crypto.createHash("sha256").update(content, "utf8").digest("hex");
}

function hmacSha256(key: Buffer | string, data: string): Buffer {
  return crypto.createHmac("sha256", key).update(data, "utf8").digest();
}

function formatAmzDate(date: Date): { amzDate: string; dateStamp: string } {
  const iso = date.toISOString().replace(/[:-]|\.\d{3}/g, "");
  return {
    amzDate: iso, // YYYYMMDDTHHMMSSZ
    dateStamp: iso.slice(0, 8), // YYYYMMDD
  };
}

function buildSigV4Headers(params: {
  method: "POST" | "HEAD";
  url: URL;
  service: "sts" | "s3";
  region: string;
  accessKeyId: string;
  accessKeySecret: string;
  securityToken?: string;
  body: string;
  contentType?: string;
  now?: Date;
}): Record<string, string> {
  const { amzDate, dateStamp } = formatAmzDate(params.now ?? new Date());
  const payloadHash = sha256Hex(params.body);

  const canonicalHeadersList: Array<[string, string]> = [];
  if (params.contentType) {
    canonicalHeadersList.push(["content-type", params.contentType]);
  }
  canonicalHeadersList.push(["host", params.url.host]);
  canonicalHeadersList.push(["x-amz-content-sha256", payloadHash]);
  canonicalHeadersList.push(["x-amz-date", amzDate]);
  if (params.securityToken) {
    canonicalHeadersList.push(["x-amz-security-token", params.securityToken]);
  }
  canonicalHeadersList.sort((a, b) => a[0].localeCompare(b[0]));

  const canonicalHeaders = canonicalHeadersList.map(([k, v]) => `${k}:${v}\n`).join("");
  const signedHeaders = canonicalHeadersList.map(([k]) => k).join(";");

  const canonicalUri = params.url.pathname || "/";
  const canonicalQuery = Array.from(params.url.searchParams.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
    .join("&");

  const canonicalRequest = [
    params.method,
    canonicalUri,
    canonicalQuery,
    canonicalHeaders,
    signedHeaders,
    payloadHash,
  ].join("\n");

  const credentialScope = `${dateStamp}/${params.region}/${params.service}/aws4_request`;
  const stringToSign = [
    "AWS4-HMAC-SHA256",
    amzDate,
    credentialScope,
    sha256Hex(canonicalRequest),
  ].join("\n");

  const kDate = hmacSha256(`AWS4${params.accessKeySecret}`, dateStamp);
  const kRegion = hmacSha256(kDate, params.region);
  const kService = hmacSha256(kRegion, params.service);
  const kSigning = hmacSha256(kService, "aws4_request");
  const signature = crypto
    .createHmac("sha256", kSigning)
    .update(stringToSign, "utf8")
    .digest("hex");

  const headers: Record<string, string> = {
    "x-amz-content-sha256": payloadHash,
    "x-amz-date": amzDate,
    Authorization: `AWS4-HMAC-SHA256 Credential=${params.accessKeyId}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`,
  };
  if (params.contentType) {
    headers["content-type"] = params.contentType;
  }
  if (params.securityToken) {
    headers["x-amz-security-token"] = params.securityToken;
  }
  return headers;
}

function extractXmlTag(xml: string, tagName: string): string | null {
  const re = new RegExp(`<${tagName}>([^<]+)</${tagName}>`);
  const m = xml.match(re);
  return m?.[1]?.trim() ?? null;
}

/**
 * 调用 MinIO 原生 S3 STS `AssumeRole` 接口动态换发短期临时凭证（零外部依赖，SigV4 签名）。
 */
export async function requestMinioStsCredentials(
  config: StorageResponderConfig,
  fetchImpl: typeof fetch = fetch,
): Promise<ResolvedStorageCredentials> {
  const endpoint = config.endpoint.trim().replace(/\/+$/, "");
  const url = new URL(`${endpoint}/`);
  const region = config.region?.trim() || "us-east-1";
  const durationSeconds = Math.max(900, Math.min(86400, Math.round(config.expireSec || 3600)));
  const body = `Action=AssumeRole&DurationSeconds=${durationSeconds}&Version=2011-06-15`;
  const contentType = "application/x-www-form-urlencoded; charset=utf-8";

  const headers = buildSigV4Headers({
    method: "POST",
    url,
    service: "sts",
    region,
    accessKeyId: config.accessKeyId.trim(),
    accessKeySecret: config.accessKeySecret,
    body,
    contentType,
  });

  const resp = await fetchImpl(url.toString(), {
    method: "POST",
    headers,
    body,
    signal: AbortSignal.timeout(6000),
  });

  const text = await resp.text();
  if (!resp.ok) {
    const errMsg = extractXmlTag(text, "Message") ?? `HTTP ${resp.status} ${resp.statusText}`;
    throw new Error(`MinIO STS 签发失败：${errMsg}`);
  }

  const accessKeyId = extractXmlTag(text, "AccessKeyId");
  const accessKeySecret = extractXmlTag(text, "SecretAccessKey");
  const securityToken = extractXmlTag(text, "SessionToken");
  if (!accessKeyId || !accessKeySecret || !securityToken) {
    throw new Error("MinIO STS 响应缺少临时凭证字段");
  }

  return {
    accessKeyId,
    accessKeySecret,
    securityToken,
    expire: durationSeconds,
    stsUsed: true,
  };
}

export async function resolveResponderCredentials(
  config: StorageResponderConfig,
  fetchImpl: typeof fetch = fetch,
): Promise<ResolvedStorageCredentials> {
  const expire = Math.max(60, Math.min(86400, Math.round(config.expireSec || 3600)));
  if (config.provider === "minio" && config.useMinioSts) {
    return requestMinioStsCredentials(config, fetchImpl);
  }
  return {
    accessKeyId: config.accessKeyId.trim(),
    accessKeySecret: config.accessKeySecret,
    securityToken: config.securityToken?.trim() ?? "",
    expire,
    stsUsed: false,
  };
}

/** 构造符合 DJI Cloud API 规范的 `storage_config_get` `requests_reply` 下行报文。 */
export function buildStorageConfigReplyPayload(
  requestJson: Record<string, unknown>,
  config: StorageResponderConfig,
  credentials: ResolvedStorageCredentials,
  timestamp = Date.now(),
): Record<string, unknown> {
  const tid = typeof requestJson.tid === "string" ? requestJson.tid : crypto.randomUUID();
  const bid = typeof requestJson.bid === "string" ? requestJson.bid : crypto.randomUUID();

  return {
    tid,
    bid,
    timestamp,
    method: "storage_config_get",
    data: {
      result: 0,
      output: {
        bucket: config.bucket.trim(),
        credentials: {
          access_key_id: credentials.accessKeyId,
          access_key_secret: credentials.accessKeySecret,
          expire: credentials.expire,
          security_token: credentials.securityToken,
        },
        endpoint: config.endpoint.trim().replace(/\/+$/, ""),
        object_key_prefix: config.objectKeyPrefix.trim().replace(/^\/+|\/+$/g, ""),
        provider: config.provider,
        region: config.region?.trim() || "us-east-1",
      },
    },
  };
}

export function isStorageResponderReady(config: StorageResponderConfig | undefined): boolean {
  if (!config?.enabled) return false;
  return Boolean(
    config.endpoint.trim() &&
      config.bucket.trim() &&
      config.accessKeyId.trim() &&
      config.accessKeySecret,
  );
}

/**
 * 在「接管应答（auto-responder）」模式下自动处理机场上行的 `storage_config_get`（module=0 媒体上传）请求。
 */
export async function maybeRespondStorageConfigRequest(
  event: MqttMessageEvent,
  options: {
    workMode: WorkMode;
    config: StorageResponderConfig | undefined;
    publish: (topic: string, payload: string) => Promise<void>;
    fetchImpl?: typeof fetch;
  },
): Promise<boolean> {
  if (options.workMode !== "auto-responder") return false;
  if (!isStorageResponderReady(options.config) || !options.config) return false;
  if (!event.topic.endsWith("/requests") || !event.payload.includes("storage_config_get")) {
    return false;
  }

  let json: Record<string, unknown>;
  try {
    const parsed = JSON.parse(event.payload);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return false;
    json = parsed as Record<string, unknown>;
  } catch {
    return false;
  }

  if (json.method !== "storage_config_get") return false;
  const data =
    json.data && typeof json.data === "object" && !Array.isArray(json.data)
      ? (json.data as Record<string, unknown>)
      : null;

  // 仅接管 module=0（媒体文件上传），避免干扰 Dock 4 module=2 飞行记录（含 sns_to_encrypted）或 module=3
  if (data && typeof data.module === "number" && data.module !== 0) {
    return false;
  }

  const gatewaySn = parseTopic(event.topic).sn;
  if (!gatewaySn) return false;

  const credentials = await resolveResponderCredentials(options.config, options.fetchImpl);
  const replyPayload = buildStorageConfigReplyPayload(json, options.config, credentials);
  const replyTopic = `thing/product/${gatewaySn}/requests_reply`;
  await options.publish(replyTopic, JSON.stringify(replyPayload));
  return true;
}

function formatFetchError(error: unknown, endpoint: string): string {
  if (!(error instanceof Error)) return String(error);
  const cause = error.cause as
    | { code?: string; address?: string; port?: number; message?: string }
    | undefined;
  const code = cause?.code;
  const target = cause?.address && cause?.port ? `${cause.address}:${cause.port}` : endpoint;
  if (code === "ECONNREFUSED") {
    return `连接被拒绝（${target}），请确认 MinIO 已启动、S3 API 端口正确且监听了对应网卡`;
  }
  if (code === "ETIMEDOUT" || error.name === "TimeoutError" || error.name === "AbortError") {
    return `连接超时（${target}），请检查网络连通性或防火墙设置`;
  }
  if (code === "ENOTFOUND") {
    return `域名无法解析（${endpoint}），请检查服务地址拼写`;
  }
  if (code === "EHOSTUNREACH" || code === "ENETUNREACH") {
    return `目标主机不可达（${target}），请检查本机与 MinIO 所在网络是否互通`;
  }
  if (cause?.message && cause.message !== error.message) {
    return `${error.message}（${cause.message}）`;
  }
  return error.message;
}

/** 测试对象存储接管配置（校验字段、MinIO STS 动态签发或 SigV4 桶连通性）。 */
export async function testStorageResponderConfig(
  config: StorageResponderConfig,
  fetchImpl: typeof fetch = fetch,
): Promise<StorageTestResult> {
  const endpoint = config.endpoint.trim().replace(/\/+$/, "");
  const bucket = config.bucket.trim();
  const ak = config.accessKeyId.trim();
  const sk = config.accessKeySecret;

  if (!endpoint || !/^https?:\/\/.+/i.test(endpoint)) {
    return { ok: false, error: "请填写合法的上传服务地址（以 http:// 或 https:// 开头）" };
  }
  if (!bucket) {
    return { ok: false, error: "请填写存储桶名称（bucket）" };
  }
  if (!ak || !sk) {
    return { ok: false, error: "请填写 Access Key 与 Secret Key" };
  }

  try {
    if (config.provider === "minio" && config.useMinioSts) {
      const sts = await requestMinioStsCredentials(config, fetchImpl);
      return {
        ok: true,
        stsUsed: true,
        message: `MinIO STS 临时凭证签发成功（有效期 ${sts.expire} 秒）`,
      };
    }

    // 针对 MinIO / S3 兼容服务发送带 SigV4 签名的 HEAD /<bucket> 验证连通性与密钥权限
    if (config.provider === "minio" || config.provider === "aws") {
      const url = new URL(`${endpoint}/${encodeURIComponent(bucket)}`);
      const region = config.region?.trim() || "us-east-1";
      const headers = buildSigV4Headers({
        method: "HEAD",
        url,
        service: "s3",
        region,
        accessKeyId: ak,
        accessKeySecret: sk,
        securityToken: config.securityToken?.trim() || undefined,
        body: "",
      });
      const resp = await fetchImpl(url.toString(), {
        method: "HEAD",
        headers,
        signal: AbortSignal.timeout(6000),
      });
      if (resp.ok) {
        return {
          ok: true,
          stsUsed: false,
          message: `存储桶「${bucket}」连接与密钥鉴权通过（HTTP ${resp.status}）`,
        };
      }
      if (resp.status === 403) {
        return {
          ok: false,
          error: `服务可达但鉴权被拒（HTTP 403），请检查 Access Key / Secret Key 或桶权限`,
        };
      }
      if (resp.status === 404) {
        return {
          ok: false,
          error: `服务可达但存储桶「${bucket}」不存在（HTTP 404）`,
        };
      }
      return {
        ok: false,
        error: `存储服务返回异常状态（HTTP ${resp.status} ${resp.statusText}）`,
      };
    }

    // 阿里云 OSS 基础连通性探测
    const resp = await fetchImpl(endpoint, {
      method: "HEAD",
      signal: AbortSignal.timeout(6000),
    });
    return {
      ok: true,
      stsUsed: false,
      message: `服务地址可达（HTTP ${resp.status}），将在接管模式下签发至机场`,
    };
  } catch (error) {
    return {
      ok: false,
      error: formatFetchError(error, endpoint),
    };
  }
}
