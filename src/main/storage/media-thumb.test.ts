import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  extractEmbeddedExifThumbnail,
  MediaThumbnailService,
  type ResizeToJpegFn,
} from "./media-thumb";

function buildMockDjiJpegWithExifThumb(thumbPayloadBytes: number): Buffer {
  const innerThumb = Buffer.alloc(thumbPayloadBytes + 6, 0x42);
  innerThumb[0] = 0xff;
  innerThumb[1] = 0xd8;
  innerThumb[2] = 0xff;
  innerThumb[3] = 0xdb;
  innerThumb[innerThumb.length - 2] = 0xff;
  innerThumb[innerThumb.length - 1] = 0xd9;

  const app1Body = Buffer.concat([
    Buffer.from([0x45, 0x78, 0x69, 0x66, 0x00, 0x00]),
    Buffer.alloc(12, 0x00),
    innerThumb,
  ]);
  const app1Header = Buffer.alloc(4);
  app1Header[0] = 0xff;
  app1Header[1] = 0xe1;
  app1Header.writeUInt16BE(app1Body.length + 2, 2);

  return Buffer.concat([
    Buffer.from([0xff, 0xd8]),
    app1Header,
    app1Body,
    Buffer.from([0xff, 0xda]),
  ]);
}

describe("MediaThumbnailService & EXIF thumbnail extraction", () => {
  const tempDirs: string[] = [];

  afterEach(() => {
    for (const dir of tempDirs.splice(0)) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it("extracts embedded EXIF thumbnail directly from first 96KB without full decode", () => {
    const jpeg = buildMockDjiJpegWithExifThumb(2048);
    const thumb = extractEmbeddedExifThumbnail(jpeg);
    expect(thumb).not.toBeNull();
    expect(thumb?.[0]).toBe(0xff);
    expect(thumb?.[1]).toBe(0xd8);
    expect(thumb?.[thumb.length - 2]).toBe(0xff);
    expect(thumb?.[thumb.length - 1]).toBe(0xd9);
    expect(thumb?.length).toBe(2054);
  });

  it("returns binary JPEG, caches on disk, and cancels aborted requests cleanly", async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lumidock-thumb-"));
    tempDirs.push(dir);
    const jpeg = buildMockDjiJpegWithExifThumb(1500);
    const resizeFn = vi.fn<ResizeToJpegFn>(() => null);
    const mockFetch = vi.fn<typeof fetch>().mockImplementation(
      async () =>
        new Response(new Uint8Array(jpeg), {
          status: 206,
        }),
    );

    const svc = new MediaThumbnailService(dir, resizeFn, mockFetch);
    const url = "http://192.168.111.230:9002/cloud-bucket/DJI_0001_V.jpeg";

    const first = await svc.getThumbnailBuffer(url);
    expect(first).not.toBeNull();
    expect(first?.[0]).toBe(0xff);
    expect(first?.[1]).toBe(0xd8);
    expect(mockFetch).toHaveBeenCalledTimes(1);
    expect(resizeFn).not.toHaveBeenCalled();

    // 第二次直接命中磁盘缓存，0 网络请求
    const second = await svc.getThumbnailBuffer(url);
    expect(second?.equals(first!)).toBe(true);
    expect(mockFetch).toHaveBeenCalledTimes(1);

    // 已中止的请求直接返回 null，绝不发起网络请求
    const ac = new AbortController();
    ac.abort();
    const aborted = await svc.getThumbnailBuffer(`${url}?other=1`, ac.signal);
    expect(aborted).toBeNull();
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });
});
