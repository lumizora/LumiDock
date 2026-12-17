import type { MediaFileRecord, MediaListResult } from "@shared/protocol/media";
import { createStore } from "zustand/vanilla";

export const PAGE_SIZE = 60;
const MAX_PAGES = 30;

interface MediaPages {
  pages: ReadonlyMap<number, MediaFileRecord[]>;
  total: number;
  storageConfigs: MediaListResult["storageConfigs"];
  initialLoading: boolean;
  pendingNewCount: number;
  error: string | null;
}

export function createMediaPages(load: (offset: number) => Promise<MediaListResult>) {
  const store = createStore<MediaPages>(() => ({
    pages: new Map(),
    total: 0,
    storageConfigs: [],
    initialLoading: true,
    pendingNewCount: 0,
    error: null,
  }));
  let pending = new Set<number>();
  let refreshing = false;
  let start = 0;
  let end = 0;

  async function fetchPage(index: number, replace = false) {
    const requests = pending;
    if (requests.has(index)) return;
    requests.add(index);
    try {
      const result = await load(index * PAGE_SIZE);
      if (requests !== pending) return;
      const pages = new Map(replace ? [] : store.getState().pages);
      pages.delete(index);
      pages.set(index, result.items);
      if (pages.size > MAX_PAGES) {
        const oldest = pages.keys().next().value;
        if (oldest !== undefined) pages.delete(oldest);
      }
      store.setState({
        pages,
        total: result.total,
        storageConfigs: result.storageConfigs,
        ...(index === 0 && { initialLoading: false, error: null }),
      });
    } catch (error) {
      if (requests !== pending) return;
      store.setState({
        error: error instanceof Error ? error.message : String(error),
        ...(index === 0 && { initialLoading: false }),
      });
    } finally {
      requests.delete(index);
    }
  }

  function showRange(first: number, last: number) {
    start = first;
    end = last;
    const { pages, total } = store.getState();
    if (refreshing) return;
    const through = Math.min(last + 16, total - 1);
    for (
      let index = Math.floor(first / PAGE_SIZE);
      index <= Math.floor(through / PAGE_SIZE);
      index++
    ) {
      if (!pages.has(index)) void fetchPage(index);
    }
  }

  function cancel() {
    // 每次替换请求集合，旧请求的响应和清理操作都只属于旧批次。
    pending = new Set();
    refreshing = false;
  }

  async function reload() {
    cancel();
    refreshing = true;
    store.setState({ pendingNewCount: 0 });
    const requests = pending;
    await fetchPage(0, true);
    if (requests !== pending) return;
    refreshing = false;
    if (!store.getState().error) showRange(start, end);
  }

  function markUpload() {
    store.setState((state) => ({ pendingNewCount: state.pendingNewCount + 1 }));
  }

  return { store, showRange, reload, cancel, markUpload };
}
