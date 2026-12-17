import { AlertDialog } from "@astryxdesign/core/AlertDialog";
import { Badge } from "@astryxdesign/core/Badge";
import { Banner } from "@astryxdesign/core/Banner";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { ClickableCard } from "@astryxdesign/core/ClickableCard";
import { Dialog, DialogHeader } from "@astryxdesign/core/Dialog";
import { Divider } from "@astryxdesign/core/Divider";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Grid } from "@astryxdesign/core/Grid";
import { Heading } from "@astryxdesign/core/Heading";
import { Icon } from "@astryxdesign/core/Icon";
import { Layout, LayoutContent, LayoutFooter } from "@astryxdesign/core/Layout";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { Selector } from "@astryxdesign/core/Selector";
import { Spinner } from "@astryxdesign/core/Spinner";
import { HStack, VStack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import { TextInput } from "@astryxdesign/core/TextInput";
import {
  type MediaFileRecord,
  type MediaStorageConfig,
  resolveMediaFileUrl,
} from "@shared/protocol";
import {
  Check,
  Clock,
  Compass,
  Copy,
  Download,
  ExternalLink,
  FileImage,
  FileText,
  Film,
  FolderOpen,
  Image as ImageIcon,
  MapPin,
  RefreshCw,
  Search,
  Settings2,
  Trash2,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useCloudStore } from "@/stores/cloudStore";
import { useDeviceStore } from "@/stores/deviceStore";

type KindFilter = "all" | "photo" | "video";

function formatReceivedTime(ts: number): string {
  const d = new Date(ts);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

function inferSensorLabel(nameOrKey: string): string | null {
  const clean = nameOrKey.split("?")[0] ?? nameOrKey;
  const match = clean.match(/_([VTWZ])\.[a-z0-9]+$/i);
  const code = match?.[1]?.toUpperCase();
  if (code === "V") return "可见光";
  if (code === "T") return "红外热成像";
  if (code === "W") return "广角";
  if (code === "Z") return "变焦";
  return null;
}

function hasValidShootPosition(record: MediaFileRecord): boolean {
  return (
    record.shootLat != null &&
    record.shootLng != null &&
    (Math.abs(record.shootLat) > 0.0001 || Math.abs(record.shootLng) > 0.0001)
  );
}

function hasValidAltitude(record: MediaFileRecord): boolean {
  return (
    (record.relativeAltitude != null && Math.abs(record.relativeAltitude) > 0.05) ||
    (record.absoluteAltitude != null && Math.abs(record.absoluteAltitude) > 0.05)
  );
}

function describeAuxiliaryMediaFile(
  nameOrKey: string,
): { shortLabel: string; badge: string; description: string } | null {
  const clean = nameOrKey.split("?")[0] ?? nameOrKey;
  const dot = clean.lastIndexOf(".");
  if (dot < 0) return null;
  const ext = clean.slice(dot).toLowerCase();
  switch (ext) {
    case ".mrk":
      return {
        shortLabel: "MRK · 曝光时间戳与天线偏置",
        badge: "MRK",
        description: "曝光时间戳与天线偏置文件（记录每张照片按下快门瞬间的精确时间和坐标偏置）。",
      };
    case ".obs":
      return {
        shortLabel: "OBS · GNSS 原始观测量",
        badge: "OBS",
        description: "飞行器 GNSS 原始卫星观测量数据（RINEX 格式）。",
      };
    case ".nav":
      return {
        shortLabel: "NAV · 卫星广播星历",
        badge: "NAV",
        description: "卫星广播星历 / 导航电文数据。",
      };
    case ".rtk":
      return {
        shortLabel: "RTK · 差分定位日志",
        badge: "RTK",
        description: "RTK 差分定位原始日志数据。",
      };
    default:
      return null;
  }
}

function formatKindLabel(record: MediaFileRecord): string {
  if (record.kind === "photo") return "照片";
  if (record.kind === "video") return "录像";
  return describeAuxiliaryMediaFile(record.name || record.objectKey)?.badge ?? "文件";
}

function MediaThumbnail({ record, url }: { record: MediaFileRecord; url: string | null }) {
  const [imgError, setImgError] = useState(false);

  // URL 变化时重置加载失败状态（例如刚配置了 MinIO 地址）
  const [lastUrl, setLastUrl] = useState(url);
  if (url !== lastUrl) {
    setLastUrl(url);
    setImgError(false);
  }

  if (record.kind === "photo" && url && !imgError) {
    return (
      <VStack
        width="100%"
        height={168}
        align="center"
        justify="center"
        className="relative overflow-hidden rounded-lg bg-black/90"
      >
        <img
          src={url}
          alt={record.name}
          loading="lazy"
          className="h-full w-full object-cover"
          onError={() => setImgError(true)}
        />
      </VStack>
    );
  }

  const auxInfo =
    record.kind === "other" ? describeAuxiliaryMediaFile(record.name || record.objectKey) : null;

  if (record.kind === "other") {
    return (
      <VStack
        width="100%"
        height={168}
        align="center"
        justify="center"
        gap={1.5}
        paddingInline={4}
        className="rounded-lg bg-black/80 text-center"
      >
        <Icon icon={FileText} size="lg" color="secondary" />
        <Text type="supporting" weight="medium">
          {auxInfo ? auxInfo.shortLabel : "测绘 / 辅助数据文件"}
        </Text>
        <Text type="supporting" color="secondary" maxLines={2} hasTruncateTooltip={false}>
          {auxInfo ? auxInfo.description : "点击查看详情或下载到本地"}
        </Text>
      </VStack>
    );
  }

  const videoSensor =
    record.kind === "video" ? inferSensorLabel(record.name || record.objectKey) : null;

  return (
    <VStack
      width="100%"
      height={168}
      align="center"
      justify="center"
      gap={1.5}
      className="rounded-lg bg-black/80"
    >
      <Icon
        icon={record.kind === "video" ? Film : record.kind === "photo" ? ImageIcon : FileImage}
        size="lg"
        color={record.kind === "video" ? "accent" : "secondary"}
      />
      <Text type="supporting" color="secondary">
        {record.kind === "video"
          ? url
            ? `点击播放${videoSensor ? `${videoSensor}` : "原"}录像`
            : "等待配置对象存储地址"
          : imgError
            ? "缩略图加载失败，点击查看详情"
            : url
              ? "点击查看原图"
              : "等待配置对象存储地址"}
      </Text>
    </VStack>
  );
}

interface MediaDialogCommonProps {
  record: MediaFileRecord;
  url: string | null;
  dockName: string;
  copiedKey: string | null;
  downloading: boolean;
  onClose: () => void;
  onCopy: (key: string, text: string) => void;
  onOpenExternal: (url: string) => void;
  onDownload: (url: string, fileName: string) => void;
  onDelete: (record: MediaFileRecord) => void;
  onOpenStorageConfig: () => void;
}

function MediaObjectKeyCard({
  record,
  copiedKey,
  onCopy,
}: {
  record: MediaFileRecord;
  copiedKey: string | null;
  onCopy: (key: string, text: string) => void;
}) {
  return (
    <Card variant="muted" padding={3} elevation="none">
      <VStack gap={1.5} width="100%">
        <HStack justify="between" align="center" width="100%">
          <Text type="supporting" color="secondary">
            对象存储路径（object_key）
          </Text>
          <Button
            size="sm"
            variant="ghost"
            icon={<Icon icon={copiedKey === "key" ? Check : Copy} size="xsm" />}
            label={copiedKey === "key" ? "已复制" : "复制 Key"}
            onClick={() => onCopy("key", record.objectKey)}
          />
        </HStack>
        <Text type="code" className="break-all">
          {record.bucket ? `${record.bucket}/` : ""}
          {record.objectKey}
        </Text>
        {record.flightId && (
          <Text type="supporting" color="secondary">
            关联任务 ID：{record.flightId}
          </Text>
        )}
      </VStack>
    </Card>
  );
}

function MediaDialogFooterBar({
  record,
  url,
  copiedKey,
  downloading,
  onCopy,
  onOpenExternal,
  onDownload,
  onDelete,
  onOpenStorageConfig,
}: Omit<MediaDialogCommonProps, "dockName" | "onClose">) {
  return (
    <LayoutFooter>
      <HStack justify="between" align="center" width="100%" gap={2}>
        <Button
          size="sm"
          variant="destructive"
          icon={<Icon icon={Trash2} size="xsm" />}
          label="删除记录"
          onClick={() => onDelete(record)}
        />
        <HStack align="center" gap={2}>
          {url ? (
            <>
              <Button
                size="sm"
                variant="secondary"
                icon={<Icon icon={copiedKey === "url" ? Check : Copy} size="xsm" />}
                label={copiedKey === "url" ? "已复制直链" : "复制直链"}
                onClick={() => onCopy("url", url)}
              />
              <Button
                size="sm"
                variant="secondary"
                icon={<Icon icon={ExternalLink} size="xsm" />}
                label="浏览器打开"
                onClick={() => onOpenExternal(url)}
              />
              <Button
                size="sm"
                variant="primary"
                icon={<Icon icon={Download} size="xsm" />}
                label={downloading ? "下载中…" : "下载到本地"}
                isDisabled={downloading}
                onClick={() => onDownload(url, record.name)}
              />
            </>
          ) : (
            <Button
              size="sm"
              variant="primary"
              icon={<Icon icon={Settings2} size="xsm" />}
              label="配置对象存储地址"
              onClick={onOpenStorageConfig}
            />
          )}
        </HStack>
      </HStack>
    </LayoutFooter>
  );
}

/** 照片专属预览弹窗（920px 宽画幅原图 + 仅在存在有效拍摄参数时展示航测坐标） */
function PhotoPreviewDialog(
  props: MediaDialogCommonProps & {
    imgError: boolean;
    onImgError: () => void;
  },
) {
  const { record, url, dockName, imgError, onImgError, onClose } = props;
  const sensor = inferSensorLabel(record.name || record.objectKey);
  const showPos = hasValidShootPosition(record);
  const showAlt = hasValidAltitude(record);
  const showMeta = showPos || showAlt || record.gimbalYawDeg != null;

  return (
    <Layout
      header={
        <DialogHeader
          title={record.name}
          subtitle={`${dockName} · ${sensor ? `${sensor}照片` : "航拍照片"} · ${record.createTime ?? formatReceivedTime(record.receivedAt)}`}
          onOpenChange={(open) => {
            if (!open) onClose();
          }}
        />
      }
      content={
        <LayoutContent>
          <VStack gap={4} width="100%">
            {!url ? (
              <Banner
                status="warning"
                title="暂无法拼出完整访问链接"
                description="尚未识别到对象存储地址，请点击下方「配置对象存储地址」填写 MinIO 访问前缀。"
              />
            ) : imgError ? (
              <Banner
                status="error"
                title="原图加载失败"
                description={`无法直接加载 ${url}，请确认对象存储地址或存储桶公有读权限，也可尝试在浏览器中打开。`}
              />
            ) : (
              <VStack
                width="100%"
                height={460}
                align="center"
                justify="center"
                className="overflow-hidden rounded-lg bg-black"
              >
                <img
                  src={url}
                  alt={record.name}
                  className="max-h-full w-full object-contain"
                  onError={onImgError}
                />
              </VStack>
            )}

            {showMeta && (
              <Grid columns={{ minWidth: 200, max: 3 }} gap={2} width="100%">
                {showPos && (
                  <Card variant="muted" padding={3} elevation="none">
                    <VStack gap={1}>
                      <HStack align="center" gap={1}>
                        <Icon icon={MapPin} size="xsm" color="secondary" />
                        <Text type="supporting" color="secondary">
                          拍摄经纬度
                        </Text>
                      </HStack>
                      <Text type="code" hasTabularNumbers>
                        {`${record.shootLat!.toFixed(6)}, ${record.shootLng!.toFixed(6)}`}
                      </Text>
                    </VStack>
                  </Card>
                )}
                {showAlt && (
                  <Card variant="muted" padding={3} elevation="none">
                    <VStack gap={1}>
                      <Text type="supporting" color="secondary">
                        拍摄高度（相对 / 绝对）
                      </Text>
                      <Text type="code" hasTabularNumbers>
                        {record.relativeAltitude != null
                          ? `${record.relativeAltitude.toFixed(1)} m`
                          : "--"}{" "}
                        /{" "}
                        {record.absoluteAltitude != null
                          ? `${record.absoluteAltitude.toFixed(1)} m`
                          : "--"}
                      </Text>
                    </VStack>
                  </Card>
                )}
                <Card variant="muted" padding={3} elevation="none">
                  <VStack gap={1}>
                    <HStack align="center" gap={1}>
                      <Icon icon={Compass} size="xsm" color="secondary" />
                      <Text type="supporting" color="secondary">
                        云台偏航角 / 规格
                      </Text>
                    </HStack>
                    <Text type="code" hasTabularNumbers>
                      {record.gimbalYawDeg != null ? `${record.gimbalYawDeg.toFixed(1)}°` : "--"} ·{" "}
                      {record.isOriginal ? "原图" : "压缩图"}
                    </Text>
                  </VStack>
                </Card>
              </Grid>
            )}

            <MediaObjectKeyCard record={record} copiedKey={props.copiedKey} onCopy={props.onCopy} />
          </VStack>
        </LayoutContent>
      }
      footer={<MediaDialogFooterBar {...props} />}
    />
  );
}

/** 录像专属播放弹窗（920px 视频播放器 + 镜头通道标识，自动过滤无意义的零值坐标） */
function VideoPreviewDialog(
  props: MediaDialogCommonProps & {
    videoError: boolean;
    onVideoError: () => void;
  },
) {
  const { record, url, dockName, videoError, onVideoError, onClose } = props;
  const sensor = inferSensorLabel(record.name || record.objectKey);
  const showPos = hasValidShootPosition(record);
  const showAlt = hasValidAltitude(record);

  return (
    <Layout
      header={
        <DialogHeader
          title={record.name}
          subtitle={`${dockName} · ${sensor ? `${sensor}录像` : "航拍录像"} · ${record.createTime ?? formatReceivedTime(record.receivedAt)}`}
          onOpenChange={(open) => {
            if (!open) onClose();
          }}
        />
      }
      content={
        <LayoutContent>
          <VStack gap={4} width="100%">
            {!url ? (
              <Banner
                status="warning"
                title="暂无法拼出完整访问链接"
                description="尚未识别到对象存储地址，请点击下方「配置对象存储地址」填写 MinIO 访问前缀。"
              />
            ) : videoError ? (
              <Banner
                status="error"
                title="视频无法直接播放"
                description="该视频编码格式可能不被内置播放器直接解码（如 H.265/HEVC），可点击下方「下载到本地」或「浏览器打开」查看。"
              />
            ) : (
              <VStack
                width="100%"
                height={460}
                align="center"
                justify="center"
                className="overflow-hidden rounded-lg bg-black"
              >
                <video
                  src={url}
                  controls
                  autoPlay
                  playsInline
                  className="max-h-full w-full object-contain"
                  onError={onVideoError}
                >
                  <track kind="captions" />
                </video>
              </VStack>
            )}

            {(showPos || showAlt) && (
              <Grid columns={{ minWidth: 220, max: 2 }} gap={2} width="100%">
                {showPos && (
                  <Card variant="muted" padding={3} elevation="none">
                    <VStack gap={1}>
                      <HStack align="center" gap={1}>
                        <Icon icon={MapPin} size="xsm" color="secondary" />
                        <Text type="supporting" color="secondary">
                          起录位置
                        </Text>
                      </HStack>
                      <Text type="code" hasTabularNumbers>
                        {`${record.shootLat!.toFixed(6)}, ${record.shootLng!.toFixed(6)}`}
                      </Text>
                    </VStack>
                  </Card>
                )}
                {showAlt && (
                  <Card variant="muted" padding={3} elevation="none">
                    <VStack gap={1}>
                      <Text type="supporting" color="secondary">
                        起录高度（相对 / 绝对）
                      </Text>
                      <Text type="code" hasTabularNumbers>
                        {record.relativeAltitude != null
                          ? `${record.relativeAltitude.toFixed(1)} m`
                          : "--"}{" "}
                        /{" "}
                        {record.absoluteAltitude != null
                          ? `${record.absoluteAltitude.toFixed(1)} m`
                          : "--"}
                      </Text>
                    </VStack>
                  </Card>
                )}
              </Grid>
            )}

            <MediaObjectKeyCard record={record} copiedKey={props.copiedKey} onCopy={props.onCopy} />
          </VStack>
        </LayoutContent>
      }
      footer={<MediaDialogFooterBar {...props} />}
    />
  );
}

/** RTK / PPK 辅助数据文件专属紧凑弹窗（560px，无拍照经纬高/预览图等无关噪声） */
function DataFileDetailDialog(props: MediaDialogCommonProps) {
  const { record, url, dockName, onClose } = props;
  const auxInfo = describeAuxiliaryMediaFile(record.name || record.objectKey);

  return (
    <Layout
      header={
        <DialogHeader
          title={record.name}
          subtitle={`${dockName} · ${auxInfo ? auxInfo.badge : "数据文件"}`}
          onOpenChange={(open) => {
            if (!open) onClose();
          }}
        />
      }
      content={
        <LayoutContent>
          <VStack gap={3} width="100%">
            <Banner
              status="info"
              title={auxInfo ? auxInfo.shortLabel : "测绘 / 辅助数据文件"}
              description={
                auxInfo
                  ? auxInfo.description
                  : "该文件为任务辅助数据，可下载到本地或用专业软件打开。"
              }
            />

            {!url && (
              <Banner
                status="warning"
                title="尚未配置对象存储访问前缀"
                description="请点击下方「配置对象存储地址」后即可下载或打开该文件。"
              />
            )}

            <Grid columns={2} gap={2} width="100%">
              <Card variant="muted" padding={3} elevation="none">
                <VStack gap={1}>
                  <Text type="supporting" color="secondary">
                    所属机场
                  </Text>
                  <Text weight="medium" maxLines={1} hasTruncateTooltip={false}>
                    {dockName}
                  </Text>
                </VStack>
              </Card>
              <Card variant="muted" padding={3} elevation="none">
                <VStack gap={1}>
                  <Text type="supporting" color="secondary">
                    上传时间
                  </Text>
                  <Text type="code" hasTabularNumbers>
                    {record.createTime ?? formatReceivedTime(record.receivedAt)}
                  </Text>
                </VStack>
              </Card>
            </Grid>

            <MediaObjectKeyCard record={record} copiedKey={props.copiedKey} onCopy={props.onCopy} />
          </VStack>
        </LayoutContent>
      }
      footer={<MediaDialogFooterBar {...props} />}
    />
  );
}

export const MediaLibraryView = () => {
  const clouds = useCloudStore((s) => s.clouds);
  const activeCloudId = useCloudStore((s) => s.activeCloudId);
  const setCloudMediaBaseUrl = useCloudStore((s) => s.setCloudMediaBaseUrl);
  const activeCloud = useMemo(
    () => clouds.find((c) => c.id === activeCloudId) ?? null,
    [activeCloudId, clouds],
  );
  const docksBySn = useDeviceStore((s) =>
    activeCloudId ? (s.docksByCloud[activeCloudId] ?? {}) : {},
  );

  const [kindFilter, setKindFilter] = useState<KindFilter>("all");
  const [gatewayFilter, setGatewayFilter] = useState<string>("__all__");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState<MediaFileRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [storageConfigs, setStorageConfigs] = useState<MediaStorageConfig[]>([]);
  const [selected, setSelected] = useState<MediaFileRecord | null>(null);
  const [previewImgError, setPreviewImgError] = useState(false);
  const [previewVideoError, setPreviewVideoError] = useState(false);
  const [storageDialogOpen, setStorageDialogOpen] = useState(false);
  const [mediaUrlDraft, setMediaUrlDraft] = useState("");
  const [mediaUrlError, setMediaUrlError] = useState<string | null>(null);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ variant: "success" | "error"; text: string } | null>(null);
  const [downloading, setDownloading] = useState(false);

  const openStorageDialog = useCallback(() => {
    setMediaUrlDraft(activeCloud?.mediaBaseUrl ?? "");
    setMediaUrlError(null);
    setStorageDialogOpen(true);
  }, [activeCloud?.mediaBaseUrl]);

  const handleSaveStorageUrl = () => {
    if (!activeCloud) return;
    const trimmed = mediaUrlDraft.trim();
    if (trimmed && !/^https?:\/\//i.test(trimmed)) {
      setMediaUrlError("对象存储访问地址需以 http:// 或 https:// 开头");
      return;
    }
    setCloudMediaBaseUrl(activeCloud.id, trimmed || undefined);
    setStorageDialogOpen(false);
    setPreviewImgError(false);
    setPreviewVideoError(false);
    setNotice({
      variant: "success",
      text: trimmed
        ? `已保存对象存储访问地址：${trimmed}`
        : "已清除手动地址，恢复为自动识别对象存储地址",
    });
  };

  const fetchMedia = useCallback(async () => {
    if (!activeCloudId) {
      setItems([]);
      setTotal(0);
      setStorageConfigs([]);
      return;
    }
    setLoading(true);
    try {
      const res = await window.commands.mediaList({
        cloudId: activeCloudId,
        gatewaySn: gatewayFilter === "__all__" ? undefined : gatewayFilter,
        kind: kindFilter,
        search: search.trim() || undefined,
        limit: 200,
        offset: 0,
      });
      setItems(res.items);
      setTotal(res.total);
      setStorageConfigs(res.storageConfigs);
    } finally {
      setLoading(false);
    }
  }, [activeCloudId, gatewayFilter, kindFilter, search]);

  useEffect(() => {
    void fetchMedia();
  }, [fetchMedia]);

  // 监听主进程实时入库事件，新文件上传完成后自动刷新媒体库
  useEffect(() => {
    if (!activeCloudId) return;
    return window.commands.onMediaUpdated((ev) => {
      if (ev.cloudId === activeCloudId) {
        void fetchMedia();
      }
    });
  }, [activeCloudId, fetchMedia]);

  useEffect(() => {
    if (!notice) return;
    const id = window.setTimeout(() => setNotice(null), 4500);
    return () => window.clearTimeout(id);
  }, [notice]);

  useEffect(() => {
    if (!copiedKey) return;
    const id = window.setTimeout(() => setCopiedKey(null), 2000);
    return () => window.clearTimeout(id);
  }, [copiedKey]);

  const storageByGateway = useMemo(() => {
    const map = new Map<string, MediaStorageConfig>();
    for (const cfg of storageConfigs) {
      map.set(cfg.gatewaySn, cfg);
    }
    return map;
  }, [storageConfigs]);

  const latestStorage = storageConfigs[0] ?? null;

  const resolveUrl = useCallback(
    (record: MediaFileRecord): string | null =>
      resolveMediaFileUrl(record, {
        overrideBaseUrl: activeCloud?.mediaBaseUrl,
        fallbackStorage: storageByGateway.get(record.gatewaySn) ?? latestStorage,
      }),
    [activeCloud?.mediaBaseUrl, latestStorage, storageByGateway],
  );

  const dockNameOf = useCallback((sn: string): string => docksBySn[sn]?.name ?? sn, [docksBySn]);

  const gatewayOptions = useMemo(() => {
    const sns = new Set<string>();
    for (const sn of Object.keys(docksBySn)) sns.add(sn);
    for (const item of items) sns.add(item.gatewaySn);
    for (const cfg of storageConfigs) sns.add(cfg.gatewaySn);

    return [
      { value: "__all__", label: "全部机场" },
      ...Array.from(sns).map((sn) => ({
        value: sn,
        label: docksBySn[sn]?.name ? `${docksBySn[sn].name} (${sn})` : sn,
      })),
    ];
  }, [docksBySn, items, storageConfigs]);

  const selectedUrl = useMemo(
    () => (selected ? resolveUrl(selected) : null),
    [resolveUrl, selected],
  );

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
    } catch {
      setNotice({ variant: "error", text: "复制到剪贴板失败" });
    }
  };

  const handleOpenExternal = async (url: string) => {
    const res = await window.commands.mediaOpenUrl(url);
    if (!res.ok) {
      setNotice({ variant: "error", text: `无法打开链接：${res.error ?? "未知错误"}` });
    }
  };

  const handleDownload = async (url: string, fileName: string) => {
    setDownloading(true);
    try {
      const res = await window.commands.mediaDownload(url, fileName);
      if (res.ok && res.filePath) {
        setNotice({ variant: "success", text: `已保存至 ${res.filePath}` });
      } else if (res.error && res.error !== "已取消保存") {
        setNotice({ variant: "error", text: `下载失败：${res.error}` });
      }
    } finally {
      setDownloading(false);
    }
  };

  const handleDeleteRecord = async (record: MediaFileRecord) => {
    const res = await window.commands.mediaDelete(record.id);
    if (res.ok) {
      setSelected(null);
      setNotice({ variant: "success", text: `已移除记录：${record.name}` });
      void fetchMedia();
    } else {
      setNotice({ variant: "error", text: `删除失败：${res.error ?? "未知错误"}` });
    }
  };

  const handleClearAll = async () => {
    if (!activeCloudId) return;
    const res = await window.commands.mediaClear(activeCloudId);
    setConfirmClearOpen(false);
    if (res.ok) {
      setSelected(null);
      setNotice({
        variant: "success",
        text: "已清空当前云平台的本地媒体记录（不影响 MinIO 原文件）",
      });
      void fetchMedia();
    } else {
      setNotice({ variant: "error", text: `清空失败：${res.error ?? "未知错误"}` });
    }
  };

  const minioStatusText = useMemo(() => {
    if (activeCloud?.mediaBaseUrl?.trim()) {
      return `自定义 MinIO 公网前缀：${activeCloud.mediaBaseUrl.trim()}`;
    }
    if (latestStorage) {
      return `已自动识别 MinIO：${latestStorage.endpoint.replace(/\/+$/, "")}/${latestStorage.bucket}`;
    }
    return "尚未捕获对象存储地址，将在机场首次上传媒体时自动识别，也可手动配置 MinIO 公网地址";
  }, [activeCloud?.mediaBaseUrl, latestStorage]);

  if (!activeCloud) {
    return (
      <EmptyState
        icon={<Icon icon={FolderOpen} size="lg" />}
        title="请先连接 DJI Cloud 云平台"
        description="接入云平台后，机场上传的航拍照片与视频会自动记录在此处。"
      />
    );
  }

  return (
    <VStack gap={4} width="100%">
      {/* 顶栏：标题、MinIO 识别状态与全局操作 */}
      <HStack justify="between" align="start" gap={3} width="100%">
        <VStack gap={1}>
          <HStack align="center" gap={2}>
            <Heading level={3}>航拍媒体库</Heading>
            <Badge variant="neutral" label={`${total} 项`} />
          </HStack>
          <Text type="supporting" color="secondary">
            {activeCloud.name} · {minioStatusText}
          </Text>
        </VStack>

        <HStack align="center" gap={2}>
          <Button
            size="sm"
            variant="secondary"
            icon={<Icon icon={Settings2} size="xsm" />}
            label="配置对象存储地址"
            onClick={openStorageDialog}
          />
          <Button
            size="sm"
            variant="secondary"
            icon={<Icon icon={RefreshCw} size="xsm" />}
            label="刷新"
            onClick={() => void fetchMedia()}
          />
          {total > 0 && (
            <Button
              size="sm"
              variant="ghost"
              icon={<Icon icon={Trash2} size="xsm" />}
              label="清空记录"
              onClick={() => setConfirmClearOpen(true)}
            />
          )}
        </HStack>
      </HStack>

      {notice && (
        <Banner status={notice.variant === "success" ? "success" : "error"} title={notice.text} />
      )}

      {/* 筛选栏 */}
      <Card padding={3} elevation="none">
        <HStack align="center" justify="between" gap={3} width="100%" wrap="wrap">
          <HStack align="center" gap={2} wrap="wrap">
            <SegmentedControl
              size="sm"
              label="媒体类型筛选"
              value={kindFilter}
              onChange={(val) => {
                if (val === "all" || val === "photo" || val === "video") {
                  setKindFilter(val);
                }
              }}
            >
              <SegmentedControlItem value="all" label="全部" />
              <SegmentedControlItem value="photo" label="照片" />
              <SegmentedControlItem value="video" label="录像" />
            </SegmentedControl>

            <Selector
              size="sm"
              label="按机场筛选"
              isLabelHidden
              width={220}
              options={gatewayOptions}
              value={gatewayFilter}
              onChange={(val) => setGatewayFilter(val ?? "__all__")}
            />
          </HStack>

          <TextInput
            size="sm"
            label="搜索文件名或路径"
            isLabelHidden
            width={280}
            startIcon={<Icon icon={Search} size="xsm" color="secondary" />}
            placeholder="搜索文件名、路径或任务 ID…"
            value={search}
            onChange={setSearch}
          />
        </HStack>
      </Card>

      {/* 内容列表 */}
      {loading && items.length === 0 ? (
        <VStack width="100%" minHeight={240} align="center" justify="center">
          <Spinner size="md" label="正在加载航拍媒体…" />
        </VStack>
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Icon icon={ImageIcon} size="lg" />}
          title="暂无航拍媒体记录"
          description="飞机拍照或录像并在返航/快传上传到 MinIO 后，应用会自动记录文件存储位置、拍摄坐标并在此支持原图与原视频预览。"
          actions={
            <Button
              size="sm"
              variant="secondary"
              icon={<Icon icon={Settings2} size="xsm" />}
              label="配置对象存储地址"
              onClick={openStorageDialog}
            />
          }
        />
      ) : (
        <Grid columns={{ minWidth: 260, max: 4 }} gap={4} width="100%" align="stretch">
          {items.map((item) => {
            const url = resolveUrl(item);
            return (
              <ClickableCard
                key={item.id}
                label={`查看 ${item.name}`}
                padding={3}
                elevation="none"
                onClick={() => {
                  setPreviewImgError(false);
                  setPreviewVideoError(false);
                  setSelected(item);
                }}
              >
                <VStack gap={2} width="100%" height="100%" justify="between">
                  <VStack gap={2} width="100%">
                    <MediaThumbnail record={item} url={url} />

                    <HStack justify="between" align="center" gap={2} width="100%">
                      <Text weight="semibold" maxLines={1} hasTruncateTooltip={false}>
                        {item.name}
                      </Text>
                      <Badge
                        variant={item.kind === "video" ? "info" : "neutral"}
                        label={formatKindLabel(item)}
                      />
                    </HStack>

                    <Text
                      type="supporting"
                      color="secondary"
                      maxLines={1}
                      hasTruncateTooltip={false}
                    >
                      {dockNameOf(item.gatewaySn)}
                    </Text>
                  </VStack>

                  <VStack gap={1} width="100%">
                    <Divider />
                    <HStack justify="between" align="center" gap={2} width="100%">
                      <HStack align="center" gap={1}>
                        <Icon icon={Clock} size="xsm" color="secondary" />
                        <Text type="supporting" color="secondary" hasTabularNumbers>
                          {item.createTime ?? formatReceivedTime(item.receivedAt)}
                        </Text>
                      </HStack>
                      {item.kind === "photo" &&
                        item.relativeAltitude != null &&
                        Math.abs(item.relativeAltitude) > 0.05 && (
                          <Text type="supporting" color="secondary" hasTabularNumbers>
                            H {item.relativeAltitude.toFixed(1)}m
                          </Text>
                        )}
                    </HStack>
                  </VStack>
                </VStack>
              </ClickableCard>
            );
          })}
        </Grid>
      )}

      {/* 按文件类型拆分专属弹窗：照片原图预览 / 录像播放器 / 测绘数据文件紧凑详情 */}
      <Dialog
        isOpen={selected !== null}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
        width={selected?.kind === "other" ? 560 : 920}
      >
        {selected &&
          (selected.kind === "photo" ? (
            <PhotoPreviewDialog
              record={selected}
              url={selectedUrl}
              dockName={dockNameOf(selected.gatewaySn)}
              copiedKey={copiedKey}
              downloading={downloading}
              imgError={previewImgError}
              onImgError={() => setPreviewImgError(true)}
              onClose={() => setSelected(null)}
              onCopy={(key, text) => void handleCopy(key, text)}
              onOpenExternal={(u) => void handleOpenExternal(u)}
              onDownload={(u, fileName) => void handleDownload(u, fileName)}
              onDelete={(rec) => void handleDeleteRecord(rec)}
              onOpenStorageConfig={() => {
                setSelected(null);
                openStorageDialog();
              }}
            />
          ) : selected.kind === "video" ? (
            <VideoPreviewDialog
              record={selected}
              url={selectedUrl}
              dockName={dockNameOf(selected.gatewaySn)}
              copiedKey={copiedKey}
              downloading={downloading}
              videoError={previewVideoError}
              onVideoError={() => setPreviewVideoError(true)}
              onClose={() => setSelected(null)}
              onCopy={(key, text) => void handleCopy(key, text)}
              onOpenExternal={(u) => void handleOpenExternal(u)}
              onDownload={(u, fileName) => void handleDownload(u, fileName)}
              onDelete={(rec) => void handleDeleteRecord(rec)}
              onOpenStorageConfig={() => {
                setSelected(null);
                openStorageDialog();
              }}
            />
          ) : (
            <DataFileDetailDialog
              record={selected}
              url={selectedUrl}
              dockName={dockNameOf(selected.gatewaySn)}
              copiedKey={copiedKey}
              downloading={downloading}
              onClose={() => setSelected(null)}
              onCopy={(key, text) => void handleCopy(key, text)}
              onOpenExternal={(u) => void handleOpenExternal(u)}
              onDownload={(u, fileName) => void handleDownload(u, fileName)}
              onDelete={(rec) => void handleDeleteRecord(rec)}
              onOpenStorageConfig={() => {
                setSelected(null);
                openStorageDialog();
              }}
            />
          ))}
      </Dialog>

      {/* 配置对象存储访问地址独立弹窗（仅影响本机媒体库拼链，不重连 MQTT、不改动云端配置） */}
      <Dialog
        isOpen={storageDialogOpen}
        onOpenChange={(open) => {
          setStorageDialogOpen(open);
          if (!open) setMediaUrlError(null);
        }}
        width={540}
        purpose="form"
      >
        <Layout
          header={
            <DialogHeader
              title="配置对象存储地址"
              subtitle="仅用于本应用媒体库预览与下载拼接访问链接，不会修改云端配置，也不会中断当前连接"
              onOpenChange={(open) => {
                setStorageDialogOpen(open);
                if (!open) setMediaUrlError(null);
              }}
            />
          }
          content={
            <LayoutContent>
              <VStack gap={4} width="100%">
                <TextInput
                  label="MinIO / 对象存储访问前缀"
                  description="建议直接填写到存储桶名称（例如 http://192.168.111.230:9002/cloud-bucket）；留空则恢复为自动识别"
                  value={mediaUrlDraft}
                  onChange={(val) => {
                    setMediaUrlDraft(val);
                    setMediaUrlError(null);
                  }}
                  placeholder="http://192.168.111.230:9002/cloud-bucket"
                  width="100%"
                />

                {latestStorage && (
                  <Card variant="muted" padding={3} elevation="none">
                    <HStack justify="between" align="center" gap={2} width="100%">
                      <VStack gap={0.5}>
                        <Text type="supporting" color="secondary">
                          自动识别到的存储地址
                        </Text>
                        <Text type="code" className="break-all">
                          {`${latestStorage.endpoint.replace(/\/+$/, "")}/${latestStorage.bucket}`}
                        </Text>
                      </VStack>
                      <Button
                        size="sm"
                        variant="secondary"
                        label="填入"
                        onClick={() => {
                          setMediaUrlDraft(
                            `${latestStorage.endpoint.replace(/\/+$/, "")}/${latestStorage.bucket}`,
                          );
                          setMediaUrlError(null);
                        }}
                      />
                    </HStack>
                  </Card>
                )}

                {(() => {
                  const sampleRecord = items[0] ?? {
                    objectKey: "cloud-product/example/DJI_20261217_0001_V.jpeg",
                    endpoint: latestStorage?.endpoint ?? null,
                    bucket: latestStorage?.bucket ?? null,
                    provider: latestStorage?.provider ?? "minio",
                  };
                  const previewUrl = resolveMediaFileUrl(sampleRecord, {
                    overrideBaseUrl: mediaUrlDraft.trim() || undefined,
                    fallbackStorage: latestStorage,
                  });
                  return (
                    <Card variant="muted" padding={3} elevation="none">
                      <VStack gap={1} width="100%">
                        <Text type="supporting" color="secondary">
                          实时拼接预览
                        </Text>
                        <Text type="code" className="break-all">
                          {previewUrl ?? "填写地址或等待自动识别后，将在此显示完整访问 URL"}
                        </Text>
                      </VStack>
                    </Card>
                  );
                })()}

                {mediaUrlError && <Banner status="error" title={mediaUrlError} />}
              </VStack>
            </LayoutContent>
          }
          footer={
            <LayoutFooter>
              <HStack justify="between" align="center" width="100%" gap={2}>
                <Button
                  size="sm"
                  variant="ghost"
                  label="恢复自动识别"
                  isDisabled={!mediaUrlDraft.trim() && !activeCloud.mediaBaseUrl}
                  onClick={() => {
                    setMediaUrlDraft("");
                    setMediaUrlError(null);
                  }}
                />
                <HStack align="center" gap={2}>
                  <Button
                    size="sm"
                    variant="secondary"
                    label="取消"
                    onClick={() => setStorageDialogOpen(false)}
                  />
                  <Button
                    size="sm"
                    variant="primary"
                    label="保存并立即生效"
                    onClick={handleSaveStorageUrl}
                  />
                </HStack>
              </HStack>
            </LayoutFooter>
          }
        />
      </Dialog>

      <AlertDialog
        isOpen={confirmClearOpen}
        onOpenChange={setConfirmClearOpen}
        title="清空本地媒体记录？"
        description="仅清除本应用内记录的列表索引，不会删除 MinIO 对象存储中的原始照片和录像文件。"
        actionLabel="确认清空"
        cancelLabel="取消"
        actionVariant="destructive"
        onAction={() => void handleClearAll()}
      />
    </VStack>
  );
};
