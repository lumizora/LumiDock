import { z } from "zod";

export const dockGenerationSchema = z.enum(["dock2", "dock3", "dock4"]);
export type DockGeneration = z.infer<typeof dockGenerationSchema>;

/**
 * 全局工作模式：
 * - observer: 只读观测（默认），主进程强制拦截任何下行 publish，避免影响线上业务
 * - active: 主动调试，允许手动下发 services / drc 指令
 * - auto-responder: 接管应答，允许手动下发并按白名单自动回复设备 requests / need_reply events
 */
export const workModeSchema = z.enum(["observer", "active", "auto-responder"]);
export type WorkMode = z.infer<typeof workModeSchema>;

export const themeModeSchema = z.enum(["light", "dark"]);
export type ThemeMode = z.infer<typeof themeModeSchema>;

export const storageProviderSchema = z.enum(["minio", "ali", "aws"]);

export const storageResponderConfigSchema = z.object({
  enabled: z.boolean(),
  provider: storageProviderSchema,
  endpoint: z
    .string()
    .max(512)
    .refine(
      (url) => url.trim() === "" || /^https?:\/\/.+/i.test(url.trim()),
      "上传服务地址必须以 http:// 或 https:// 开头",
    ),
  bucket: z.string().max(256),
  region: z.string().max(128).optional(),
  objectKeyPrefix: z.string().max(512),
  accessKeyId: z.string().max(512),
  accessKeySecret: z.string().max(1024),
  securityToken: z.string().max(4096).optional(),
  expireSec: z.number().int().min(60).max(86400),
  useMinioSts: z.boolean().optional(),
});

export const cloudConfigSchema = z.object({
  id: z.string().min(1).max(128),
  name: z.string().min(1).max(128),
  brokerUrl: z
    .string()
    .min(1)
    .max(512)
    .refine(
      (url) => /^(mqtt|mqtts|ws|wss):\/\/.+/i.test(url.trim()),
      "Broker 地址必须以 mqtt://、mqtts://、ws:// 或 wss:// 开头",
    ),
  username: z.string().max(256).optional(),
  password: z.string().max(512).optional(),
  mediaBaseUrl: z
    .string()
    .max(512)
    .refine(
      (url) => url.trim() === "" || /^https?:\/\/.+/i.test(url.trim()),
      "媒体访问地址必须以 http:// 或 https:// 开头",
    )
    .optional(),
  storageResponder: storageResponderConfigSchema.optional(),
});

export const mqttPublishArgsSchema = z.object({
  topic: z.string().min(1).max(512),
  payload: z.string().max(1024 * 1024),
});

export const openDrcStationArgsSchema = z.object({
  dockSn: z.string().min(1).max(128),
  dockName: z.string().min(1).max(128),
  aircraftSn: z.string().min(1).max(128).optional(),
});

export const saveCloudsArgsSchema = z.object({
  clouds: z.array(cloudConfigSchema).max(100),
  activeCloudId: z.string().min(1).max(128).nullable(),
});

export const setDockNameArgsSchema = z.object({
  sn: z.string().min(1).max(128),
  name: z.string().min(1).max(128),
});

export const setDockGenerationArgsSchema = z.object({
  sn: z.string().min(1).max(128),
  generation: dockGenerationSchema,
});

export const recordingExtensionSchema = z.enum(["mp4", "webm"]);
export type RecordingExtension = z.infer<typeof recordingExtensionSchema>;

export const recordingStartArgsSchema = z.object({
  dockName: z.string().min(1).max(128),
  extension: recordingExtensionSchema,
});

export const recordingSessionIdSchema = z.string().min(1).max(128);
export const recordingRevealPathSchema = z.string().min(1).max(1024);

export const mediaListQuerySchema = z.object({
  cloudId: z.string().min(1).max(128),
  gatewaySn: z.string().max(128).optional(),
  kind: z.enum(["all", "photo", "video", "other"]).optional(),
  search: z.string().max(256).optional(),
  limit: z.number().int().min(1).max(500).optional(),
  offset: z.number().int().min(0).optional(),
});

export const mediaDeleteArgsSchema = z.object({
  id: z.number().int().positive(),
});

export const mediaClearArgsSchema = z.object({
  cloudId: z.string().min(1).max(128),
});

export const mediaOpenUrlArgsSchema = z.object({
  url: z
    .string()
    .min(1)
    .max(2048)
    .refine((u) => /^https?:\/\//i.test(u), "仅支持打开 http:// 或 https:// 链接"),
});

export const mediaDownloadArgsSchema = z.object({
  url: z
    .string()
    .min(1)
    .max(2048)
    .refine((u) => /^https?:\/\//i.test(u), "仅支持下载 http:// 或 https:// 链接"),
  fileName: z.string().min(1).max(256),
});
