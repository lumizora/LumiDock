import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { ScreenRecordingManager, sanitizeRecordingName } from "./screen-recorder";

const createdDirs: string[] = [];

function createTempDir(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lumidock-rec-"));
  createdDirs.push(dir);
  return dir;
}

afterEach(() => {
  while (createdDirs.length > 0) {
    const dir = createdDirs.pop();
    if (dir && fs.existsSync(dir)) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
});

describe("ScreenRecordingManager", () => {
  it("sanitizes unsafe filename characters", () => {
    expect(sanitizeRecordingName("义堂镇:综治/楼顶*1")).toBe("义堂镇_综治_楼顶_1");
    expect(sanitizeRecordingName("   ")).toBe("Flight");
  });

  it("streams chunks to disk and flushes cleanly on stop", async () => {
    const dir = createTempDir();
    const mgr = new ScreenRecordingManager(dir);
    const { sessionId, filePath } = mgr.start(101, "西庄村", "mp4");
    expect(mgr.isPathWithinBaseDir(filePath)).toBe(true);
    expect(mgr.isPathWithinBaseDir(path.join(dir, "..", "outside.mp4"))).toBe(false);

    await mgr.writeChunk(sessionId, new Uint8Array([1, 2, 3, 4]));
    await mgr.writeChunk(sessionId, new Uint8Array([5, 6, 7]));
    const res = await mgr.stop(sessionId);

    expect(res.filePath).toBe(filePath);
    expect(res.bytesWritten).toBe(7);
    expect(Array.from(fs.readFileSync(filePath))).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it("auto-closes active recordings for a closed window owner", async () => {
    const dir = createTempDir();
    const mgr = new ScreenRecordingManager(dir);
    const { sessionId, filePath } = mgr.start(202, "Dock3", "webm");
    await mgr.writeChunk(sessionId, new Uint8Array([9, 8, 7]));
    await mgr.stopAllForOwner(202);

    expect(fs.existsSync(filePath)).toBe(true);
    await expect(mgr.writeChunk(sessionId, new Uint8Array([1]))).rejects.toThrow(
      "录屏会话不存在或已结束",
    );
  });
});
