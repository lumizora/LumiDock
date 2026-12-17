import { Badge } from "@astryxdesign/core/Badge";
import { Card } from "@astryxdesign/core/Card";
import { ClickableCard } from "@astryxdesign/core/ClickableCard";
import { Divider } from "@astryxdesign/core/Divider";
import { Grid } from "@astryxdesign/core/Grid";
import { Icon } from "@astryxdesign/core/Icon";
import { HStack, VStack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import type { MediaFileRecord } from "@shared/protocol";
import { Clock, FileImage, FileText, Film, Image as ImageIcon } from "lucide-react";
import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";

const MIN_CARD_WIDTH = 256;
const GRID_GAP = 16;
const MAX_COLUMNS = 4;
const CARD_HEIGHT = 276;
const ROW_STRIDE = CARD_HEIGHT + GRID_GAP;
const OVERSCAN_ROWS = 2;

export function inferSensorLabel(nameOrKey: string): string | null {
  const clean = nameOrKey.split("?")[0] ?? nameOrKey;
  const match = clean.match(/_([VTWZ])\.[a-z0-9]+$/i);
  const code = match?.[1]?.toUpperCase();
  if (code === "V") return "可见光";
  if (code === "T") return "红外热成像";
  if (code === "W") return "广角";
  if (code === "Z") return "变焦";
  return null;
}

export function describeAuxiliaryMediaFile(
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

export function formatMediaReceivedTime(ts: number): string {
  const d = new Date(ts);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

function formatKindLabel(record: MediaFileRecord): string {
  if (record.kind === "photo") return "照片";
  if (record.kind === "video") return "录像";
  return describeAuxiliaryMediaFile(record.name || record.objectKey)?.badge ?? "文件";
}

function toThumbProtocolUrl(originalUrl: string): string {
  return `lumidock-thumb://v1?u=${encodeURIComponent(originalUrl)}`;
}

function findScrollParent(el: HTMLElement | null): HTMLElement | null {
  let curr = el?.parentElement ?? null;
  while (curr) {
    const style = window.getComputedStyle(curr);
    if (
      style.overflowY === "auto" ||
      style.overflowY === "scroll" ||
      style.overflowY === "overlay"
    ) {
      return curr;
    }
    curr = curr.parentElement;
  }
  return document.scrollingElement instanceof HTMLElement ? document.scrollingElement : null;
}

/**
 * 原生二进制协议缩略图封面：
 * - 照片直接挂载 `<img src="lumidock-thumb://v1?u=..." />`，走主进程 96KB Range EXIF 直取 + 磁盘缓存；
 * - 零 Base64 IPC 字符串拷贝，原生命中 Chromium 缓存；快滚卸载时浏览器自动 Abort 取消排队请求。
 */
const MediaThumbnail = memo(({ record, url }: { record: MediaFileRecord; url: string | null }) => {
  const [thumbFailed, setThumbFailed] = useState(false);
  const [lastUrl, setLastUrl] = useState(url);
  if (url !== lastUrl) {
    setLastUrl(url);
    setThumbFailed(false);
  }

  if (record.kind === "photo") {
    if (url && !thumbFailed) {
      return (
        <VStack
          width="100%"
          height={168}
          align="center"
          justify="center"
          className="relative overflow-hidden rounded-lg bg-black/90 shrink-0"
        >
          <img
            src={toThumbProtocolUrl(url)}
            alt={record.name}
            decoding="async"
            className="h-full w-full object-cover"
            onError={() => setThumbFailed(true)}
          />
        </VStack>
      );
    }

    return (
      <VStack
        width="100%"
        height={168}
        align="center"
        justify="center"
        gap={1.5}
        className="rounded-lg bg-black/80 shrink-0"
      >
        <Icon icon={ImageIcon} size="lg" color="secondary" />
        <Text type="supporting" color="secondary">
          {!url ? "等待配置对象存储地址" : "缩略图加载失败，点击查看详情"}
        </Text>
      </VStack>
    );
  }

  if (record.kind === "other") {
    const auxInfo = describeAuxiliaryMediaFile(record.name || record.objectKey);
    return (
      <VStack
        width="100%"
        height={168}
        align="center"
        justify="center"
        gap={1.5}
        paddingInline={4}
        className="rounded-lg bg-black/80 text-center shrink-0"
      >
        <Icon icon={FileText} size="lg" color="secondary" />
        <Text type="supporting" weight="medium" className="truncate w-full">
          {auxInfo ? auxInfo.shortLabel : "测绘 / 辅助数据文件"}
        </Text>
        <Text type="supporting" color="secondary" className="line-clamp-2">
          {auxInfo ? auxInfo.description : "点击查看详情或下载到本地"}
        </Text>
      </VStack>
    );
  }

  const videoSensor = inferSensorLabel(record.name || record.objectKey);

  return (
    <VStack
      width="100%"
      height={168}
      align="center"
      justify="center"
      gap={1.5}
      className="rounded-lg bg-black/80 shrink-0"
    >
      <Icon
        icon={record.kind === "video" ? Film : FileImage}
        size="lg"
        color={record.kind === "video" ? "accent" : "secondary"}
      />
      <Text type="supporting" color="secondary">
        {url ? `点击播放${videoSensor ? `${videoSensor}` : "原"}录像` : "等待配置对象存储地址"}
      </Text>
    </VStack>
  );
});

/** 固定高度的虚拟网格卡片：避免使用 maxLines（防全局 MutationObserver 泄漏），统一 CSS truncate。 */
const MediaGridCard = memo(
  ({
    item,
    url,
    dockName,
    onSelect,
  }: {
    item: MediaFileRecord;
    url: string | null;
    dockName: string;
    onSelect: (record: MediaFileRecord) => void;
  }) => {
    const handleClick = useCallback(() => {
      onSelect(item);
    }, [item, onSelect]);

    return (
      <ClickableCard
        label={`查看 ${item.name}`}
        padding={3}
        elevation="none"
        height={CARD_HEIGHT}
        onClick={handleClick}
      >
        <VStack gap={2} width="100%" height="100%" justify="between">
          <VStack gap={1.5} width="100%" className="min-w-0">
            <MediaThumbnail record={item} url={url} />

            <HStack justify="between" align="center" gap={2} width="100%" className="min-w-0">
              <Text weight="semibold" className="truncate min-w-0 flex-1">
                {item.name}
              </Text>
              <Badge
                variant={item.kind === "video" ? "info" : "neutral"}
                label={formatKindLabel(item)}
              />
            </HStack>

            <Text type="supporting" color="secondary" className="truncate w-full">
              {dockName}
            </Text>
          </VStack>

          <VStack gap={1} width="100%">
            <Divider />
            <HStack justify="between" align="center" gap={2} width="100%">
              <HStack align="center" gap={1} className="min-w-0">
                <Icon icon={Clock} size="xsm" color="secondary" />
                <Text type="supporting" color="secondary" hasTabularNumbers className="truncate">
                  {item.createTime ?? formatMediaReceivedTime(item.receivedAt)}
                </Text>
              </HStack>
              {item.kind === "photo" &&
                item.relativeAltitude != null &&
                Math.abs(item.relativeAltitude) > 0.05 && (
                  <Text type="supporting" color="secondary" hasTabularNumbers className="shrink-0">
                    H {item.relativeAltitude.toFixed(1)}m
                  </Text>
                )}
            </HStack>
          </VStack>
        </VStack>
      </ClickableCard>
    );
  },
);

const MediaSkeletonCard = memo(() => (
  <Card padding={3} elevation="none" height={CARD_HEIGHT}>
    <VStack gap={2} width="100%" height="100%" justify="between">
      <VStack gap={2} width="100%">
        <VStack width="100%" height={168} className="rounded-lg bg-black/30 animate-pulse" />
        <VStack width="70%" height={16} className="rounded bg-black/20 animate-pulse" />
        <VStack width="45%" height={12} className="rounded bg-black/15 animate-pulse" />
      </VStack>
      <VStack width="100%" height={12} className="rounded bg-black/15 animate-pulse" />
    </VStack>
  </Card>
));

export interface VirtualMediaGridProps {
  total: number;
  getItem: (index: number) => MediaFileRecord | undefined;
  resolveUrl: (record: MediaFileRecord) => string | null;
  dockNameOf: (sn: string) => string;
  onSelect: (record: MediaFileRecord) => void;
  onVisibleRangeChange: (startIndex: number, endIndex: number) => void;
  onNearTopChange: (isNearTop: boolean) => void;
  scrollToTopToken: number;
}

/**
 * 真正的多列虚拟滚动照片墙（对标 Apple Photos / Immich）：
 * - 复用外层页面唯一滚动条（无双滚动条），按容器宽度自适应 1~4 列；
 * - 无论总数是 50 张还是 10,000 张，DOM 始终只挂载视口内 ±2 行卡片（约 20~28 张）；
 * - 上下通过精准像素占位保持原生滚动条高度，零重排、零 inline style。
 */
export const VirtualMediaGrid = ({
  total,
  getItem,
  resolveUrl,
  dockNameOf,
  onSelect,
  onVisibleRangeChange,
  onNearTopChange,
  scrollToTopToken,
}: VirtualMediaGridProps) => {
  const containerRef = useRef<HTMLElement>(null);
  const scrollParentRef = useRef<HTMLElement | null>(null);
  const rafIdRef = useRef<number | null>(null);
  const lastRangeRef = useRef<{ startIdx: number; endIdx: number }>({ startIdx: -1, endIdx: -1 });
  const lastNearTopRef = useRef<boolean>(true);

  const [layout, setLayout] = useState<{
    cols: number;
    startRow: number;
    endRow: number;
  }>({
    cols: 4,
    startRow: 0,
    endRow: 5,
  });

  const onVisibleRangeChangeRef = useRef(onVisibleRangeChange);
  const onNearTopChangeRef = useRef(onNearTopChange);
  useLayoutEffect(() => {
    onVisibleRangeChangeRef.current = onVisibleRangeChange;
    onNearTopChangeRef.current = onNearTopChange;
  });

  const recalc = useCallback(() => {
    const gridEl = containerRef.current;
    if (!gridEl) return;
    const scrollParent = scrollParentRef.current ?? findScrollParent(gridEl);
    scrollParentRef.current = scrollParent;

    const width = gridEl.clientWidth || 1080;
    const cols = Math.max(
      1,
      Math.min(MAX_COLUMNS, Math.floor((width + GRID_GAP) / (MIN_CARD_WIDTH + GRID_GAP))),
    );
    const totalRows = Math.max(0, Math.ceil(total / cols));

    let scrollOffsetInGrid = 0;
    let viewportH = window.innerHeight;
    let isNearTop = true;

    if (scrollParent) {
      const parentRect = scrollParent.getBoundingClientRect();
      const gridRect = gridEl.getBoundingClientRect();
      scrollOffsetInGrid = Math.max(0, parentRect.top - gridRect.top);
      viewportH = Math.max(320, parentRect.height);
      isNearTop = scrollParent.scrollTop < 80;
    }

    if (isNearTop !== lastNearTopRef.current) {
      lastNearTopRef.current = isNearTop;
      onNearTopChangeRef.current(isNearTop);
    }

    const startRow =
      totalRows === 0
        ? 0
        : Math.max(0, Math.floor(scrollOffsetInGrid / ROW_STRIDE) - OVERSCAN_ROWS);
    const endRow =
      totalRows === 0
        ? -1
        : Math.min(
            totalRows - 1,
            Math.ceil((scrollOffsetInGrid + viewportH) / ROW_STRIDE) + OVERSCAN_ROWS,
          );

    setLayout((prev) => {
      if (prev.cols === cols && prev.startRow === startRow && prev.endRow === endRow) {
        return prev;
      }
      return { cols, startRow, endRow };
    });

    if (total > 0 && endRow >= startRow) {
      const startIdx = startRow * cols;
      const endIdx = Math.min(total - 1, (endRow + 1) * cols - 1);
      if (lastRangeRef.current.startIdx !== startIdx || lastRangeRef.current.endIdx !== endIdx) {
        lastRangeRef.current = { startIdx, endIdx };
        onVisibleRangeChangeRef.current(startIdx, endIdx);
      }
    }
  }, [total]);

  useEffect(() => {
    recalc();
    const gridEl = containerRef.current;
    if (!gridEl) return;
    const scrollParent = findScrollParent(gridEl);
    scrollParentRef.current = scrollParent;

    const scheduleRecalc = () => {
      if (rafIdRef.current !== null) return;
      rafIdRef.current = window.requestAnimationFrame(() => {
        rafIdRef.current = null;
        recalc();
      });
    };

    scrollParent?.addEventListener("scroll", scheduleRecalc, { passive: true });
    window.addEventListener("resize", scheduleRecalc, { passive: true });

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(scheduleRecalc);
      ro.observe(gridEl);
      if (scrollParent) ro.observe(scrollParent);
    }

    return () => {
      scrollParent?.removeEventListener("scroll", scheduleRecalc);
      window.removeEventListener("resize", scheduleRecalc);
      ro?.disconnect();
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };
  }, [recalc]);

  // 外部点击「↑ N 个新上传」悬浮胶囊时平滑回到顶部
  useEffect(() => {
    if (scrollToTopToken === 0) return;
    const scrollParent = scrollParentRef.current ?? findScrollParent(containerRef.current);
    scrollParent?.scrollTo({ top: 0, behavior: "smooth" });
  }, [scrollToTopToken]);

  const totalRows = Math.ceil(total / layout.cols);
  const topSpacerPx = layout.startRow * ROW_STRIDE;
  const bottomSpacerPx =
    layout.endRow >= 0 ? Math.max(0, (totalRows - 1 - layout.endRow) * ROW_STRIDE) : 0;

  const visibleIndices = useMemo(() => {
    if (total === 0 || layout.endRow < layout.startRow) return [];
    const startIdx = layout.startRow * layout.cols;
    const endIdx = Math.min(total - 1, (layout.endRow + 1) * layout.cols - 1);
    const list: number[] = [];
    for (let i = startIdx; i <= endIdx; i++) {
      list.push(i);
    }
    return list;
  }, [layout.cols, layout.endRow, layout.startRow, total]);

  return (
    <VStack ref={containerRef} width="100%" gap={0}>
      {topSpacerPx > 0 && <VStack width="100%" height={topSpacerPx} />}

      <Grid columns={layout.cols} gap={4} width="100%" align="stretch">
        {visibleIndices.map((idx) => {
          const item = getItem(idx);
          if (!item) {
            return <MediaSkeletonCard key={`sk-${idx}`} />;
          }
          return (
            <MediaGridCard
              key={item.id}
              item={item}
              url={resolveUrl(item)}
              dockName={dockNameOf(item.gatewaySn)}
              onSelect={onSelect}
            />
          );
        })}
      </Grid>

      {bottomSpacerPx > 0 && <VStack width="100%" height={bottomSpacerPx} />}
    </VStack>
  );
};
