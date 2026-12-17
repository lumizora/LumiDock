import crypto from "node:crypto";
import { once } from "node:events";
import fs from "node:fs";
import path from "node:path";
import type { RecordingExtension } from "../../shared/ipc-schemas";

const MAX_SINGLE_CHUNK_BYTES = 32 * 1024 * 1024;

interface ActiveRecordingSession {
  sessionId: string;
  ownerId: number;
  filePath: string;
  stream: fs.WriteStream;
  bytesWritten: number;
}

/** 清理文件名中的 Windows 非法字符并限制长度。 */
export function sanitizeRecordingName(rawName: string): string {
  const cleaned = rawName
    .replace(/[<>:"/\\|?*]/g, "_")
    .replace(/\s+/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 48);
  return cleaned || "Flight";
}

function formatFileTimestamp(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}_${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`;
}

/**
 * 主进程流式录屏落盘管理器：
 * 接收渲染进程 MediaRecorder 按秒切出的二进制分片并直接写入磁盘，
 * 避免在渲染进程内存中囤积整段录像；同时按窗口 ID 追踪会话，窗口关闭时自动安全收尾。
 */
export class ScreenRecordingManager {
  private readonly baseDir: string;
  private readonly sessions = new Map<string, ActiveRecordingSession>();

  constructor(baseDir: string) {
    this.baseDir = path.resolve(baseDir);
  }

  getBaseDir(): string {
    return this.baseDir;
  }

  start(
    ownerId: number,
    dockName: string,
    extension: RecordingExtension,
    now = new Date(),
  ): { sessionId: string; filePath: string } {
    fs.mkdirSync(this.baseDir, { recursive: true });
    const safeName = sanitizeRecordingName(dockName);
    const stamp = formatFileTimestamp(now);
    const sessionId = crypto.randomUUID();
    const shortId = sessionId.slice(0, 6);
    const filePath = path.join(
      this.baseDir,
      `LumiDock_${safeName}_${stamp}_${shortId}.${extension}`,
    );
    const stream = fs.createWriteStream(filePath);

    this.sessions.set(sessionId, {
      sessionId,
      ownerId,
      filePath,
      stream,
      bytesWritten: 0,
    });
    return { sessionId, filePath };
  }

  async writeChunk(sessionId: string, chunk: Uint8Array): Promise<void> {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new Error("录屏会话不存在或已结束");
    }
    if (chunk.byteLength === 0) return;
    if (chunk.byteLength > MAX_SINGLE_CHUNK_BYTES) {
      throw new Error("单次录屏分片超出大小上限");
    }
    const buf = Buffer.from(chunk.buffer, chunk.byteOffset, chunk.byteLength);
    const ok = session.stream.write(buf);
    session.bytesWritten += buf.byteLength;
    if (!ok) {
      await once(session.stream, "drain");
    }
  }

  async stop(sessionId: string): Promise<{ filePath: string; bytesWritten: number }> {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new Error("录屏会话不存在或已结束");
    }
    this.sessions.delete(sessionId);
    await new Promise<void>((resolve, reject) => {
      session.stream.once("error", reject);
      session.stream.end(() => resolve());
    });
    return { filePath: session.filePath, bytesWritten: session.bytesWritten };
  }

  async stopAllForOwner(ownerId: number): Promise<void> {
    const ids: string[] = [];
    for (const [id, session] of this.sessions) {
      if (session.ownerId === ownerId) ids.push(id);
    }
    await Promise.allSettled(ids.map((id) => this.stop(id)));
  }

  async stopAll(): Promise<void> {
    const ids = Array.from(this.sessions.keys());
    await Promise.allSettled(ids.map((id) => this.stop(id)));
  }

  /** 校验待打开的文件路径严格位于 LumiDock 录像目录内，防止任意路径遍历。 */
  isPathWithinBaseDir(filePath: string): boolean {
    const resolved = path.resolve(filePath);
    const prefix = this.baseDir.endsWith(path.sep) ? this.baseDir : `${this.baseDir}${path.sep}`;
    return process.platform === "win32"
      ? resolved.toLowerCase().startsWith(prefix.toLowerCase())
      : resolved.startsWith(prefix);
  }
}
