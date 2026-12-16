import { type RefObject, useEffect, useMemo, useRef, useState } from "react";

export interface UseFixedVirtualListOptions {
  count: number;
  rowHeight: number;
  overscan?: number;
  scrollRef: RefObject<HTMLElement | null>;
}

export interface FixedVirtualListResult {
  startIndex: number;
  endIndex: number;
  visibleIndices: number[];
  paddingTop: number;
  paddingBottom: number;
  totalHeight: number;
}

/**
 * 零大对象分配的 O(1) 等高虚拟滚动 Hook。
 *
 * 替代 `@tanstack/react-virtual` 在实时增量流（10 万+ 条、count 持续递增）下每次重建
 * `Float64Array(count * 2)` + `Array(count)` 落入 V8 Large Object Space 导致的内存持续攀升：
 * 本 Hook 仅按 `(scrollTop, viewportHeight)` 做 O(1) 整数运算，永远只分配当前视口内的 ~25 个索引。
 */
export function useFixedVirtualList({
  count,
  rowHeight,
  overscan = 8,
  scrollRef,
}: UseFixedVirtualListOptions): FixedVirtualListResult {
  const [viewport, setViewport] = useState({ scrollTop: 0, height: 480 });
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    // 固定槽位复用 + 动态 paddingTop 时，必须关闭浏览器 CSS Scroll Anchoring，
    // 否则 Chromium 会在 paddingTop 增减时自动叠加补偿 scrollTop，引发滚轮一路滑到底/顶的正反馈循环。
    const prevOverflowAnchor = el.style.overflowAnchor;
    el.style.overflowAnchor = "none";

    const syncViewport = () => {
      const nextTop = el.scrollTop;
      const nextHeight = el.clientHeight || 480;
      setViewport((prev) => {
        // 仅在跨越行索引边界或容器尺寸变化时触发状态更新，避免像素级无谓重渲染
        if (
          Math.floor(prev.scrollTop / rowHeight) === Math.floor(nextTop / rowHeight) &&
          prev.height === nextHeight
        ) {
          return prev;
        }
        return { scrollTop: nextTop, height: nextHeight };
      });
    };

    const onScroll = () => {
      if (rafRef.current != null) return;
      rafRef.current = window.requestAnimationFrame(() => {
        rafRef.current = null;
        syncViewport();
      });
    };

    syncViewport();
    el.addEventListener("scroll", onScroll, { passive: true });

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(() => {
        syncViewport();
      });
      observer.observe(el);
    }

    return () => {
      el.style.overflowAnchor = prevOverflowAnchor;
      el.removeEventListener("scroll", onScroll);
      if (rafRef.current != null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      observer?.disconnect();
    };
  }, [rowHeight, scrollRef]);

  const totalHeight = count * rowHeight;
  const maxScrollTop = Math.max(0, totalHeight - viewport.height);
  const clampedScrollTop = Math.min(viewport.scrollTop, maxScrollTop);

  const rawStart = count === 0 ? 0 : Math.floor(clampedScrollTop / rowHeight) - overscan;
  const rawEnd =
    count === 0 ? -1 : Math.ceil((clampedScrollTop + viewport.height) / rowHeight) + overscan;

  const startIndex = count === 0 ? 0 : Math.max(0, Math.min(count - 1, rawStart));
  const endIndex = count === 0 ? -1 : Math.max(startIndex, Math.min(count - 1, rawEnd));

  const visibleIndices = useMemo(() => {
    if (endIndex < startIndex) return [];
    const len = endIndex - startIndex + 1;
    const indices = new Array<number>(len);
    for (let i = 0; i < len; i++) {
      indices[i] = startIndex + i;
    }
    return indices;
  }, [endIndex, startIndex]);

  const paddingTop = startIndex * rowHeight;
  const paddingBottom =
    endIndex >= startIndex ? Math.max(0, (count - 1 - endIndex) * rowHeight) : 0;

  return {
    startIndex,
    endIndex,
    visibleIndices,
    paddingTop,
    paddingBottom,
    totalHeight,
  };
}
