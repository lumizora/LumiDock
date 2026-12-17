import { AlertDialog } from "@astryxdesign/core/AlertDialog";
import { Badge } from "@astryxdesign/core/Badge";
import { Banner } from "@astryxdesign/core/Banner";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { Dialog, DialogHeader } from "@astryxdesign/core/Dialog";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Grid } from "@astryxdesign/core/Grid";
import { Heading } from "@astryxdesign/core/Heading";
import { Icon } from "@astryxdesign/core/Icon";
import { Layout, LayoutContent, LayoutFooter } from "@astryxdesign/core/Layout";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { Selector } from "@astryxdesign/core/Selector";
import { Spinner } from "@astryxdesign/core/Spinner";
import { HStack, VStack } from "@astryxdesign/core/Stack";
import { Switch } from "@astryxdesign/core/Switch";
import { Text } from "@astryxdesign/core/Text";
import { TextInput } from "@astryxdesign/core/TextInput";
import type { StorageProvider, StorageResponderConfig } from "@shared/dji";
import {
  type MediaFileRecord,
  type MediaStorageConfig,
  resolveMediaFileUrl,
} from "@shared/protocol";
import {
  ArrowUp,
  Check,
  Compass,
  Copy,
  Download,
  ExternalLink,
  FolderOpen,
  Image as ImageIcon,
  MapPin,
  PlugZap,
  RefreshCw,
  Search,
  Settings2,
  Trash2,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  describeAuxiliaryMediaFile,
  formatMediaReceivedTime,
  inferSensorLabel,
  VirtualMediaGrid,
} from "@/features/media/VirtualMediaGrid";
import { useCloudStore } from "@/stores/cloudStore";
import { useDeviceStore } from "@/stores/deviceStore";

type KindFilter = "all" | "photo" | "video";
type StorageDialogTab = "view" | "responder";

const PAGE_SIZE = 60;
const MAX_CACHED_PAGES = 30;
const MEDIA_REFRESH_THROTTLE_MS = 1000;

const DEFAULT_STORAGE_RESPONDER: StorageResponderConfig = {
  enabled: false,
  provider: "minio",
  endpoint: "",
  bucket: "",
  region: "us-east-1",
  objectKeyPrefix: "cloud-product",
  accessKeyId: "",
  accessKeySecret: "",
  securityToken: "",
  expireSec: 3600,
  useMinioSts: false,
};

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

/** 照片专属预览弹窗（920px 宽画幅 100% 原图 + 仅在存在有效拍摄参数时展示航测坐标） */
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
          subtitle={`${dockName} · ${sensor ? `${sensor}照片` : "航拍照片"} · ${record.createTime ?? formatMediaReceivedTime(record.receivedAt)}`}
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
          subtitle={`${dockName} · ${sensor ? `${sensor}录像` : "航拍录像"} · ${record.createTime ?? formatMediaReceivedTime(record.receivedAt)}`}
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
                  <Text weight="medium" className="truncate">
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
                    {record.createTime ?? formatMediaReceivedTime(record.receivedAt)}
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
  const workMode = useCloudStore((s) => s.workMode);
  const setWorkMode = useCloudStore((s) => s.setWorkMode);
  const setCloudStorageSettings = useCloudStore((s) => s.setCloudStorageSettings);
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

  // 稀疏分页缓存（每页 60 条轻量元数据，随虚拟滚动窗口自动预取，无按钮无卡顿）
  const pagesRef = useRef<Map<number, MediaFileRecord[]>>(new Map());
  const inFlightPagesRef = useRef<Set<number>>(new Set());
  const queryEpochRef = useRef(0);
  const totalRef = useRef(0);
  const isNearTopRef = useRef(true);
  const refreshTimerRef = useRef<number | null>(null);

  const [initialLoading, setInitialLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [pageVersion, setPageVersion] = useState(0);
  const [storageConfigs, setStorageConfigs] = useState<MediaStorageConfig[]>([]);
  const [pendingNewCount, setPendingNewCount] = useState(0);
  const [scrollToTopToken, setScrollToTopToken] = useState(0);

  const [selected, setSelected] = useState<MediaFileRecord | null>(null);
  const selectedRef = useRef<MediaFileRecord | null>(null);
  selectedRef.current = selected;

  const [previewImgError, setPreviewImgError] = useState(false);
  const [previewVideoError, setPreviewVideoError] = useState(false);
  const [storageDialogOpen, setStorageDialogOpen] = useState(false);
  const [storageDialogTab, setStorageDialogTab] = useState<StorageDialogTab>("view");
  const [mediaUrlDraft, setMediaUrlDraft] = useState("");
  const [responderDraft, setResponderDraft] =
    useState<StorageResponderConfig>(DEFAULT_STORAGE_RESPONDER);
  const [expireTextDraft, setExpireTextDraft] = useState("3600");
  const [mediaUrlError, setMediaUrlError] = useState<string | null>(null);
  const [testingStorage, setTestingStorage] = useState(false);
  const [storageTestBanner, setStorageTestBanner] = useState<{
    status: "success" | "error";
    text: string;
  } | null>(null);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ variant: "success" | "error"; text: string } | null>(null);
  const [downloading, setDownloading] = useState(false);

  const fetchPage = useCallback(
    async (pageIdx: number, epoch: number, showInitialSpinner = false) => {
      if (!activeCloudId) return;
      if (inFlightPagesRef.current.has(pageIdx)) return;
      inFlightPagesRef.current.add(pageIdx);
      if (showInitialSpinner) setInitialLoading(true);
      try {
        const res = await window.commands.mediaList({
          cloudId: activeCloudId,
          gatewaySn: gatewayFilter === "__all__" ? undefined : gatewayFilter,
          kind: kindFilter,
          search: search.trim() || undefined,
          limit: PAGE_SIZE,
          offset: pageIdx * PAGE_SIZE,
        });
        if (epoch !== queryEpochRef.current) return;

        // LRU 淘汰超出 30 页（1,800 条）的远端缓存页，保持内存恒定
        const cache = pagesRef.current;
        if (cache.has(pageIdx)) cache.delete(pageIdx);
        cache.set(pageIdx, res.items);
        if (cache.size > MAX_CACHED_PAGES) {
          const oldest = cache.keys().next().value;
          if (oldest !== undefined) cache.delete(oldest);
        }

        totalRef.current = res.total;
        setTotal(res.total);
        setStorageConfigs(res.storageConfigs);
        setPageVersion((v) => v + 1);
      } finally {
        inFlightPagesRef.current.delete(pageIdx);
        if (showInitialSpinner && epoch === queryEpochRef.current) {
          setInitialLoading(false);
        }
      }
    },
    [activeCloudId, gatewayFilter, kindFilter, search],
  );

  const reloadFromTop = useCallback(
    (options?: { silent?: boolean; scrollTop?: boolean }) => {
      queryEpochRef.current += 1;
      const epoch = queryEpochRef.current;
      pagesRef.current.clear();
      inFlightPagesRef.current.clear();
      setPendingNewCount(0);
      if (options?.scrollTop) {
        setScrollToTopToken((t) => t + 1);
      }
      if (!activeCloudId) {
        totalRef.current = 0;
        setTotal(0);
        setStorageConfigs([]);
        setPageVersion((v) => v + 1);
        return;
      }
      void fetchPage(0, epoch, !options?.silent);
    },
    [activeCloudId, fetchPage],
  );

  // 切换云平台或筛选条件时重置稀疏缓存并加载第 0 页
  useEffect(() => {
    reloadFromTop({ silent: false });
  }, [reloadFromTop]);

  // 高频上传防抖：在顶部浏览时按 1s 静默更新第 0 页；正在往下滚动或看大图时不打断视口，仅在右下角浮出轻量新上传胶囊
  useEffect(() => {
    if (!activeCloudId) return;
    const unsubscribe = window.commands.onMediaUpdated((ev) => {
      if (ev.cloudId !== activeCloudId) return;
      if (selectedRef.current !== null || !isNearTopRef.current) {
        setPendingNewCount((c) => c + 1);
        return;
      }
      if (refreshTimerRef.current !== null) return;
      refreshTimerRef.current = window.setTimeout(() => {
        refreshTimerRef.current = null;
        if (selectedRef.current !== null || !isNearTopRef.current) {
          setPendingNewCount((c) => c + 1);
          return;
        }
        // 在顶部时仅静默刷新第 0 页（并清掉后续旧偏移页，保留当前第 0 页无缝过渡无闪烁）
        const epoch = queryEpochRef.current;
        for (const key of Array.from(pagesRef.current.keys())) {
          if (key > 0) pagesRef.current.delete(key);
        }
        void fetchPage(0, epoch, false);
      }, MEDIA_REFRESH_THROTTLE_MS);
    });
    return () => {
      unsubscribe();
      if (refreshTimerRef.current !== null) {
        window.clearTimeout(refreshTimerRef.current);
        refreshTimerRef.current = null;
      }
    };
  }, [activeCloudId, fetchPage]);

  // 虚拟网格滚动到任意区间时按需预取对应分页（SQLite 本地查询 < 0.5ms）
  const handleVisibleRangeChange = useCallback(
    (startIdx: number, endIdx: number) => {
      const epoch = queryEpochRef.current;
      const firstPage = Math.floor(startIdx / PAGE_SIZE);
      const lastPage = Math.floor(endIdx / PAGE_SIZE);
      for (let p = firstPage; p <= lastPage; p++) {
        if (!pagesRef.current.has(p) && !inFlightPagesRef.current.has(p)) {
          void fetchPage(p, epoch, false);
        }
      }
      // 接近当前页末尾（剩余 <= 16 项）时静默预取下一页
      const nextPage = lastPage + 1;
      if (
        nextPage * PAGE_SIZE < totalRef.current &&
        endIdx >= nextPage * PAGE_SIZE - 16 &&
        !pagesRef.current.has(nextPage) &&
        !inFlightPagesRef.current.has(nextPage)
      ) {
        void fetchPage(nextPage, epoch, false);
      }
    },
    [fetchPage],
  );

  const handleNearTopChange = useCallback((nearTop: boolean) => {
    isNearTopRef.current = nearTop;
  }, []);

  const getItem = useCallback(
    (index: number): MediaFileRecord | undefined => {
      void pageVersion; // 依赖版本号让虚拟网格在分页落盘时刷新对应槽位
      const pageIdx = Math.floor(index / PAGE_SIZE);
      return pagesRef.current.get(pageIdx)?.[index % PAGE_SIZE];
    },
    [pageVersion],
  );

  const handleSelectItem = useCallback((record: MediaFileRecord) => {
    setPreviewImgError(false);
    setPreviewVideoError(false);
    setSelected(record);
  }, []);

  const openStorageDialog = useCallback(
    (initialTab: StorageDialogTab = "view") => {
      const existing = activeCloud?.storageResponder;
      const detected = storageConfigs[0];
      const nextResponder: StorageResponderConfig = existing
        ? {
            ...DEFAULT_STORAGE_RESPONDER,
            ...existing,
            region: existing.region ?? "us-east-1",
            securityToken: existing.securityToken ?? "",
          }
        : {
            ...DEFAULT_STORAGE_RESPONDER,
            provider:
              detected?.provider === "ali" || detected?.provider === "aws"
                ? detected.provider
                : "minio",
            endpoint: detected?.endpoint ?? "",
            bucket: detected?.bucket ?? "",
            region: detected?.region ?? "us-east-1",
            objectKeyPrefix: detected?.objectKeyPrefix ?? "cloud-product",
          };
      setMediaUrlDraft(activeCloud?.mediaBaseUrl ?? "");
      setResponderDraft(nextResponder);
      setExpireTextDraft(String(nextResponder.expireSec || 3600));
      setStorageDialogTab(initialTab);
      setMediaUrlError(null);
      setStorageTestBanner(null);
      setStorageDialogOpen(true);
    },
    [activeCloud?.mediaBaseUrl, activeCloud?.storageResponder, storageConfigs],
  );

  const buildNormalizedResponder = (): StorageResponderConfig | null => {
    const expireParsed = Number(expireTextDraft.trim());
    const expireSec =
      Number.isFinite(expireParsed) && expireParsed >= 60 && expireParsed <= 86400
        ? Math.round(expireParsed)
        : 3600;
    const normalized: StorageResponderConfig = {
      enabled: responderDraft.enabled,
      provider: responderDraft.provider,
      endpoint: responderDraft.endpoint.trim().replace(/\/+$/, ""),
      bucket: responderDraft.bucket.trim(),
      region: responderDraft.region?.trim() || "us-east-1",
      objectKeyPrefix: responderDraft.objectKeyPrefix.trim().replace(/^\/+|\/+$/g, ""),
      accessKeyId: responderDraft.accessKeyId.trim(),
      accessKeySecret: responderDraft.accessKeySecret,
      securityToken: responderDraft.securityToken?.trim() || undefined,
      expireSec,
      useMinioSts:
        responderDraft.provider === "minio" ? Boolean(responderDraft.useMinioSts) : false,
    };

    if (normalized.endpoint && !/^https?:\/\//i.test(normalized.endpoint)) {
      setMediaUrlError("上传服务地址（endpoint）需以 http:// 或 https:// 开头");
      return null;
    }
    if (normalized.enabled) {
      if (!normalized.endpoint || !normalized.bucket) {
        setMediaUrlError("启用接管应答时必须填写上传服务地址（endpoint）与存储桶名称（bucket）");
        return null;
      }
      if (!normalized.accessKeyId || !normalized.accessKeySecret) {
        setMediaUrlError("启用接管应答时必须填写 Access Key 与 Secret Key");
        return null;
      }
      if (normalized.provider === "aws" && !normalized.region) {
        setMediaUrlError("AWS S3 必须填写地域（region）");
        return null;
      }
    }
    return normalized;
  };

  const handleTestStorageResponder = async () => {
    setMediaUrlError(null);
    setStorageTestBanner(null);
    const normalized = buildNormalizedResponder();
    if (!normalized) return;
    setTestingStorage(true);
    try {
      const res = await window.commands.storageTestResponder(normalized);
      if (res.ok) {
        setStorageTestBanner({
          status: "success",
          text: res.message ?? "对象存储连接测试通过",
        });
      } else {
        setStorageTestBanner({
          status: "error",
          text: res.error ?? "对象存储连接测试失败",
        });
      }
    } finally {
      setTestingStorage(false);
    }
  };

  const handleSaveStorageSettings = () => {
    if (!activeCloud) return;
    setMediaUrlError(null);

    const trimmedUrl = mediaUrlDraft.trim();
    if (trimmedUrl && !/^https?:\/\//i.test(trimmedUrl)) {
      setStorageDialogTab("view");
      setMediaUrlError("媒体公网访问地址需以 http:// 或 https:// 开头");
      return;
    }

    const normalizedResponder = buildNormalizedResponder();
    if (!normalizedResponder) {
      setStorageDialogTab("responder");
      return;
    }

    const hasAnyResponderContent = Boolean(
      normalizedResponder.enabled ||
        normalizedResponder.endpoint ||
        normalizedResponder.bucket ||
        normalizedResponder.accessKeyId ||
        normalizedResponder.accessKeySecret,
    );

    setCloudStorageSettings(activeCloud.id, {
      mediaBaseUrl: trimmedUrl || undefined,
      storageResponder: hasAnyResponderContent ? normalizedResponder : undefined,
    });
    setStorageDialogOpen(false);
    setPreviewImgError(false);
    setPreviewVideoError(false);

    if (normalizedResponder.enabled && workMode !== "auto-responder") {
      setNotice({
        variant: "success",
        text: "对象存储配置已保存；需在顶部切换至「接管应答」模式才会自动响应机场上传凭证请求",
      });
    } else if (normalizedResponder.enabled) {
      setNotice({
        variant: "success",
        text: `已启用对象存储接管应答（${normalizedResponder.provider.toUpperCase()} · ${normalizedResponder.bucket}）`,
      });
    } else {
      setNotice({
        variant: "success",
        text: trimmedUrl
          ? `已保存对象存储访问地址：${trimmedUrl}`
          : "已更新对象存储配置（当前仅自动识别查看地址）",
      });
    }
  };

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
    void pageVersion;
    const sns = new Set<string>();
    for (const sn of Object.keys(docksBySn)) sns.add(sn);
    for (const cfg of storageConfigs) sns.add(cfg.gatewaySn);
    const page0 = pagesRef.current.get(0);
    if (page0) {
      for (const item of page0) sns.add(item.gatewaySn);
    }

    return [
      { value: "__all__", label: "全部机场" },
      ...Array.from(sns).map((sn) => ({
        value: sn,
        label: docksBySn[sn]?.name ? `${docksBySn[sn].name} (${sn})` : sn,
      })),
    ];
  }, [docksBySn, pageVersion, storageConfigs]);

  const selectedUrl = useMemo(
    () => (selected ? resolveUrl(selected) : null),
    [resolveUrl, selected],
  );

  const firstSampleRecord = useMemo(() => {
    void pageVersion;
    return pagesRef.current.get(0)?.[0] ?? null;
  }, [pageVersion]);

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
      reloadFromTop({ silent: true });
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
      reloadFromTop({ silent: true, scrollTop: true });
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
            {activeCloud.storageResponder?.enabled && (
              <Badge
                variant={workMode === "auto-responder" ? "success" : "warning"}
                label={
                  workMode === "auto-responder"
                    ? `已接管上传 · ${activeCloud.storageResponder.provider.toUpperCase()}`
                    : "接管待切至接管应答"
                }
              />
            )}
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
            onClick={() => openStorageDialog("view")}
          />
          <Button
            size="sm"
            variant="secondary"
            icon={<Icon icon={RefreshCw} size="xsm" />}
            label="刷新"
            onClick={() => reloadFromTop({ silent: false, scrollTop: true })}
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

      {/* 真正的多列虚拟滚动照片墙（无「加载更多」按钮，直接丝滑一滚到底） */}
      {initialLoading && total === 0 ? (
        <VStack width="100%" minHeight={240} align="center" justify="center">
          <Spinner size="md" label="正在加载航拍媒体…" />
        </VStack>
      ) : total === 0 ? (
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
              onClick={() => openStorageDialog("view")}
            />
          }
        />
      ) : (
        <VirtualMediaGrid
          total={total}
          getItem={getItem}
          resolveUrl={resolveUrl}
          dockNameOf={dockNameOf}
          onSelect={handleSelectItem}
          onVisibleRangeChange={handleVisibleRangeChange}
          onNearTopChange={handleNearTopChange}
          scrollToTopToken={scrollToTopToken}
        />
      )}

      {/* 极简右下角悬浮胶囊：浏览历史照片时有新上传不打断滚动，点击一键平滑回顶 */}
      {pendingNewCount > 0 && selected === null && (
        <HStack className="fixed right-8 bottom-6 z-30 shadow-xl rounded-full">
          <Button
            size="sm"
            variant="primary"
            icon={<Icon icon={ArrowUp} size="xsm" />}
            label={`${pendingNewCount} 个新上传`}
            onClick={() => reloadFromTop({ silent: true, scrollTop: true })}
          />
        </HStack>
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
                openStorageDialog("view");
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
                openStorageDialog("view");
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
                openStorageDialog("view");
              }}
            />
          ))}
      </Dialog>

      {/* 对象存储配置弹窗（分栏 1：只读查看拼链地址；分栏 2：接管应答 storage_config_get 上传凭证） */}
      <Dialog
        isOpen={storageDialogOpen}
        onOpenChange={(open) => {
          setStorageDialogOpen(open);
          if (!open) {
            setMediaUrlError(null);
            setStorageTestBanner(null);
          }
        }}
        width={600}
        purpose="form"
      >
        <Layout
          header={
            <DialogHeader
              title="配置对象存储"
              subtitle="支持配置本机媒体库查看前缀，或在「接管应答」模式下直接为机场签发 MinIO / OSS / S3 上传凭证"
              onOpenChange={(open) => {
                setStorageDialogOpen(open);
                if (!open) {
                  setMediaUrlError(null);
                  setStorageTestBanner(null);
                }
              }}
            />
          }
          content={
            <LayoutContent>
              <VStack gap={4} width="100%">
                <SegmentedControl
                  size="sm"
                  layout="fill"
                  label="对象存储配置分类"
                  value={storageDialogTab}
                  onChange={(val) => {
                    if (val === "view" || val === "responder") {
                      setStorageDialogTab(val);
                      setMediaUrlError(null);
                    }
                  }}
                >
                  <SegmentedControlItem value="view" label="查看地址（只读）" />
                  <SegmentedControlItem value="responder" label="接管上传配置" />
                </SegmentedControl>

                {storageDialogTab === "view" ? (
                  <>
                    <TextInput
                      label="MinIO / 对象存储访问前缀"
                      description="仅用于本应用预览与下载拼链，不会改动云端配置；建议填写到桶名（如 http://192.168.111.230:9002/cloud-bucket），留空则自动识别"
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
                      const sampleRecord = firstSampleRecord ?? {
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
                  </>
                ) : (
                  <>
                    <Card variant="muted" padding={3} elevation="none">
                      <HStack justify="between" align="center" gap={3} width="100%">
                        <VStack gap={0.5}>
                          <Text weight="medium">启用 storage_config_get 自动应答</Text>
                          <Text type="supporting" color="secondary">
                            仅在顶部工作模式为「接管应答」时响应机场媒体上传凭证请求（module = 0）
                          </Text>
                        </VStack>
                        <Switch
                          label="启用 storage_config_get 自动应答"
                          isLabelHidden
                          value={responderDraft.enabled}
                          onChange={(checked) => {
                            setResponderDraft((prev) => ({ ...prev, enabled: checked }));
                            setMediaUrlError(null);
                          }}
                        />
                      </HStack>
                    </Card>

                    {responderDraft.enabled && workMode !== "auto-responder" && (
                      <Banner
                        status="warning"
                        title="当前未处于「接管应答」模式"
                        description="保存后仍处于安全拦截状态；请确认没有其他云平台同时回复同一 Broker，再切换为「接管应答」模式生效。"
                        endContent={
                          <Button
                            size="sm"
                            variant="secondary"
                            label="切换为接管应答"
                            onClick={() => void setWorkMode("auto-responder")}
                          />
                        }
                      />
                    )}

                    <VStack gap={1} width="100%">
                      <Text type="supporting" color="secondary">
                        存储类型（provider）
                      </Text>
                      <SegmentedControl
                        size="sm"
                        layout="fill"
                        label="存储类型"
                        value={responderDraft.provider}
                        onChange={(val) => {
                          if (val === "minio" || val === "ali" || val === "aws") {
                            setResponderDraft((prev) => ({
                              ...prev,
                              provider: val as StorageProvider,
                            }));
                            setStorageTestBanner(null);
                          }
                        }}
                      >
                        <SegmentedControlItem value="minio" label="MinIO" />
                        <SegmentedControlItem value="ali" label="阿里云 OSS" />
                        <SegmentedControlItem value="aws" label="AWS S3" />
                      </SegmentedControl>
                    </VStack>

                    <TextInput
                      label="上传服务地址（endpoint）"
                      description="需确保机场与飞行器网络可直连访问"
                      value={responderDraft.endpoint}
                      onChange={(val) => {
                        setResponderDraft((prev) => ({ ...prev, endpoint: val }));
                        setMediaUrlError(null);
                      }}
                      placeholder="http://192.168.111.230:9002"
                      isRequired={responderDraft.enabled}
                      width="100%"
                    />

                    <Grid columns={2} gap={3} width="100%">
                      <TextInput
                        label="存储桶名称（bucket）"
                        value={responderDraft.bucket}
                        onChange={(val) => {
                          setResponderDraft((prev) => ({ ...prev, bucket: val }));
                          setMediaUrlError(null);
                        }}
                        placeholder="cloud-bucket"
                        isRequired={responderDraft.enabled}
                        width="100%"
                      />
                      <TextInput
                        label="对象路径前缀（object_key_prefix）"
                        value={responderDraft.objectKeyPrefix}
                        onChange={(val) =>
                          setResponderDraft((prev) => ({ ...prev, objectKeyPrefix: val }))
                        }
                        placeholder="cloud-product"
                        width="100%"
                      />
                    </Grid>

                    <Grid columns={2} gap={3} width="100%">
                      <TextInput
                        label="Access Key ID"
                        value={responderDraft.accessKeyId}
                        onChange={(val) => {
                          setResponderDraft((prev) => ({ ...prev, accessKeyId: val }));
                          setMediaUrlError(null);
                        }}
                        placeholder="建议使用仅具备该桶写权限的子账号"
                        isRequired={responderDraft.enabled}
                        width="100%"
                      />
                      <TextInput
                        label="Secret Access Key"
                        type="password"
                        value={responderDraft.accessKeySecret}
                        onChange={(val) => {
                          setResponderDraft((prev) => ({ ...prev, accessKeySecret: val }));
                          setMediaUrlError(null);
                        }}
                        placeholder="本机加密保存"
                        isRequired={responderDraft.enabled}
                        width="100%"
                      />
                    </Grid>

                    <Grid columns={2} gap={3} width="100%">
                      <TextInput
                        label="地域（region）"
                        value={responderDraft.region ?? ""}
                        onChange={(val) => setResponderDraft((prev) => ({ ...prev, region: val }))}
                        placeholder="us-east-1"
                        isRequired={responderDraft.enabled && responderDraft.provider === "aws"}
                        width="100%"
                      />
                      <TextInput
                        label="凭证有效期（秒）"
                        value={expireTextDraft}
                        onChange={setExpireTextDraft}
                        placeholder="3600"
                        width="100%"
                      />
                    </Grid>

                    {responderDraft.provider === "minio" ? (
                      <Card variant="muted" padding={3} elevation="none">
                        <HStack justify="between" align="center" gap={3} width="100%">
                          <VStack gap={0.5}>
                            <Text weight="medium">使用 MinIO STS 动态签发短期凭证</Text>
                            <Text type="supporting" color="secondary">
                              开启后每次自动调用 MinIO AssumeRole
                              换发短期凭证，避免长期密钥直接下发至设备
                            </Text>
                          </VStack>
                          <Switch
                            label="使用 MinIO STS 动态签发短期凭证"
                            isLabelHidden
                            value={Boolean(responderDraft.useMinioSts)}
                            onChange={(checked) => {
                              setResponderDraft((prev) => ({ ...prev, useMinioSts: checked }));
                              setStorageTestBanner(null);
                            }}
                          />
                        </HStack>
                      </Card>
                    ) : null}

                    {(!responderDraft.useMinioSts || responderDraft.provider !== "minio") && (
                      <TextInput
                        label="会话令牌（security_token，可选）"
                        type="password"
                        value={responderDraft.securityToken ?? ""}
                        onChange={(val) =>
                          setResponderDraft((prev) => ({ ...prev, securityToken: val }))
                        }
                        placeholder="使用静态子账号 AK/SK 时留空即可"
                        isOptional
                        width="100%"
                      />
                    )}

                    {storageTestBanner && (
                      <Banner status={storageTestBanner.status} title={storageTestBanner.text} />
                    )}
                  </>
                )}

                {mediaUrlError && <Banner status="error" title={mediaUrlError} />}
              </VStack>
            </LayoutContent>
          }
          footer={
            <LayoutFooter>
              <HStack justify="between" align="center" width="100%" gap={2}>
                {storageDialogTab === "view" ? (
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
                ) : (
                  <Button
                    size="sm"
                    variant="secondary"
                    icon={<Icon icon={PlugZap} size="xsm" />}
                    label={testingStorage ? "测试中…" : "测试连通与凭证"}
                    isDisabled={testingStorage}
                    onClick={() => void handleTestStorageResponder()}
                  />
                )}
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
                    onClick={handleSaveStorageSettings}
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
