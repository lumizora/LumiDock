import type { MediaListResult } from "@shared/protocol/media";
import { describe, expect, it, vi } from "vitest";
import { createMediaPages, PAGE_SIZE } from "./mediaPages";

function result(total: number): MediaListResult {
  return { items: [], total, storageConfigs: [] };
}

describe("media pagination", () => {
  it("discards obsolete responses without releasing the new request for the same page", async () => {
    let resolveOld!: (value: MediaListResult) => void;
    let resolveNew!: (value: MediaListResult) => void;
    const load = vi
      .fn<(offset: number) => Promise<MediaListResult>>()
      .mockResolvedValueOnce(result(200))
      .mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            resolveOld = resolve;
          }),
      )
      .mockResolvedValueOnce(result(201))
      .mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            resolveNew = resolve;
          }),
      );
    const media = createMediaPages(load);
    await media.reload();
    media.showRange(PAGE_SIZE, PAGE_SIZE + 10);
    await media.reload();
    resolveOld(result(200));
    await Promise.resolve();
    media.showRange(PAGE_SIZE, PAGE_SIZE + 10);
    expect(load.mock.calls).toEqual([[0], [PAGE_SIZE], [0], [PAGE_SIZE]]);
    expect(media.store.getState().total).toBe(201);
    expect(media.store.getState().pages.has(1)).toBe(false);
    resolveNew(result(201));
    await Promise.resolve();
    expect(media.store.getState().pages.has(1)).toBe(true);
  });

  it("ends loading on failure and allows retry", async () => {
    const load = vi
      .fn<() => Promise<MediaListResult>>()
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValue(result(1));
    const media = createMediaPages(load);
    await media.reload();
    expect(media.store.getState()).toMatchObject({ initialLoading: false, error: "offline" });
    await media.reload();
    expect(media.store.getState()).toMatchObject({ total: 1, error: null });
  });
});
