import fs from "node:fs";
import type { CaptureStatus, MqttMessageEvent } from "../../shared/ipc";
import { serializeJsonlLine } from "../../shared/protocol/inspector";

let stream: fs.WriteStream | null = null;
let filePath: string | null = null;
let count = 0;
let startedAt: number | null = null;

export function getCaptureStatus(): CaptureStatus {
  return {
    isRecording: stream !== null,
    filePath,
    count,
    startedAt,
  };
}

export function startCapture(targetPath: string): void {
  if (stream) {
    stopCaptureSync();
  }
  stream = fs.createWriteStream(targetPath, { flags: "w", encoding: "utf-8" });
  filePath = targetPath;
  count = 0;
  startedAt = Date.now();
}

export function recordPacket(event: MqttMessageEvent): void {
  if (!stream) return;
  stream.write(`${serializeJsonlLine(event)}\n`);
  count += 1;
}

function stopCaptureSync(): { filePath: string | null; count: number } {
  const prevPath = filePath;
  const prevCount = count;
  if (stream) {
    stream.end();
    stream = null;
  }
  filePath = null;
  count = 0;
  startedAt = null;
  return { filePath: prevPath, count: prevCount };
}

export async function stopCapture(): Promise<{ filePath: string | null; count: number }> {
  const active = stream;
  const prevPath = filePath;
  const prevCount = count;
  stream = null;
  filePath = null;
  count = 0;
  startedAt = null;

  if (!active) {
    return { filePath: prevPath, count: prevCount };
  }

  await new Promise<void>((resolve) => {
    active.end(() => resolve());
  });
  return { filePath: prevPath, count: prevCount };
}
