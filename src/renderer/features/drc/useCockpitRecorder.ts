import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  createFixedResolutionCapture,
  isRecordingResolution,
  RECORDING_RESOLUTIONS,
  type RecordingResolution,
} from "./recordingResolution";

const RECORD_AUDIO_STORAGE_KEY = "lumidock.drc.recordAudio";
const RECORD_RESOLUTION_STORAGE_KEY = "lumidock.drc.recordResolution";
const RECORDING_FRAME_RATE = 30;
const CHUNK_TIMESLICE_MS = 1000;
const SAVED_NOTICE_DURATION_MS = 9000;

export interface SavedRecordingInfo {
  filePath: string;
  fileName: string;
  bytesWritten: number;
  durationSec: number;
}

export type CockpitRecorderPhase = "idle" | "starting" | "recording" | "stopping";

interface UseCockpitRecorderOptions {
  onLog?: (level: "info" | "success" | "warning" | "error", text: string) => void;
}

function loadIncludeAudioPreference(): boolean {
  try {
    return localStorage.getItem(RECORD_AUDIO_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

function saveIncludeAudioPreference(includeAudio: boolean): void {
  try {
    localStorage.setItem(RECORD_AUDIO_STORAGE_KEY, includeAudio ? "1" : "0");
  } catch {
    /* ignore storage quota */
  }
}

function loadRecordingResolution(): RecordingResolution {
  try {
    const value = localStorage.getItem(RECORD_RESOLUTION_STORAGE_KEY);
    return isRecordingResolution(value) ? value : "window";
  } catch {
    return "window";
  }
}

function pickRecordingFormat(
  hasAudio: boolean,
  isMacOS: boolean,
): {
  mimeType: string;
  extension: "mp4" | "webm";
} {
  // QuickTime 需要 avc1。其他平台使用允许录制中改变画幅的 avc3。
  const h264 = isMacOS ? "avc1" : "avc3.42E01E";
  const opus = hasAudio ? ",opus" : "";
  const aac = hasAudio ? ",mp4a.40.2" : "";
  const candidates = [
    { mimeType: `video/mp4;codecs=${h264}${aac}`, extension: "mp4" },
    { mimeType: `video/webm;codecs=vp9${opus}`, extension: "webm" },
    { mimeType: `video/webm;codecs=vp8${opus}`, extension: "webm" },
  ] as const;

  for (const item of candidates) {
    if (MediaRecorder.isTypeSupported(item.mimeType)) {
      return item;
    }
  }
  throw new Error("当前运行环境不支持可用的座舱录屏格式");
}

function extractFileName(filePath: string): string {
  const normalized = filePath.replace(/\\/g, "/");
  const idx = normalized.lastIndexOf("/");
  return idx >= 0 ? normalized.slice(idx + 1) : normalized;
}

export function formatRecordingDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  const mm = String(mins).padStart(2, "0");
  const ss = String(secs).padStart(2, "0");
  return hrs > 0 ? `${hrs}:${mm}:${ss}` : `${mm}:${ss}`;
}

export function formatRecordingBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

/**
 * 飞行座舱整窗录屏 Hook：
 * - 通过 Electron 主进程无弹窗授权采集当前座舱窗口（图传 + 三维融合 + HUD + 仪表）
 * - 默认静音录屏，支持按需开启系统声音采集
 * - MediaRecorder 每秒输出分片，按严格顺序流式写入主进程磁盘，零渲染进程内存累积
 */
export function useCockpitRecorder(options: UseCockpitRecorderOptions = {}) {
  const [phase, setPhase] = useState<CockpitRecorderPhase>("idle");
  const [elapsedSec, setElapsedSec] = useState(0);
  const [includeAudio, setIncludeAudioState] = useState<boolean>(loadIncludeAudioPreference);
  const [resolution, setResolutionState] = useState(loadRecordingResolution);
  const [lastSaved, setLastSaved] = useState<SavedRecordingInfo | null>(null);
  const [savedNotice, setSavedNotice] = useState<SavedRecordingInfo | null>(null);

  const onLogRef = useRef(options.onLog);
  useLayoutEffect(() => {
    onLogRef.current = options.onLog;
  });

  const phaseRef = useRef<CockpitRecorderPhase>("idle");

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const stopFixedResolutionRef = useRef<(() => void) | null>(null);
  const sessionIdRef = useRef<string | null>(null);
  const startedAtRef = useRef<number>(0);
  const timerRef = useRef<number | null>(null);
  const noticeTimerRef = useRef<number | null>(null);
  const writeChainRef = useRef<Promise<void>>(Promise.resolve());
  const writeFailedRef = useRef<boolean>(false);

  const setIncludeAudio = useCallback((next: boolean) => {
    setIncludeAudioState(next);
    saveIncludeAudioPreference(next);
  }, []);

  const setResolution = useCallback((next: RecordingResolution) => {
    setResolutionState(next);
    try {
      localStorage.setItem(RECORD_RESOLUTION_STORAGE_KEY, next);
    } catch {
      /* ignore storage quota */
    }
  }, []);

  const dismissSavedNotice = useCallback(() => {
    if (noticeTimerRef.current !== null) {
      window.clearTimeout(noticeTimerRef.current);
      noticeTimerRef.current = null;
    }
    setSavedNotice(null);
  }, []);

  const clearElapsedTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const stopTracks = useCallback(() => {
    stopFixedResolutionRef.current?.();
    stopFixedResolutionRef.current = null;
    const stream = streamRef.current;
    streamRef.current = null;
    if (stream) {
      for (const track of stream.getTracks()) {
        track.onended = null;
        try {
          track.stop();
        } catch {
          /* ignore */
        }
      }
    }
  }, []);

  const stopRecording = useCallback(() => {
    const recorder = recorderRef.current;
    if (!recorder || phaseRef.current === "idle" || phaseRef.current === "stopping") {
      return;
    }
    setPhase("stopping");
    phaseRef.current = "stopping";
    try {
      if (recorder.state !== "inactive") {
        recorder.stop();
      }
    } catch {
      clearElapsedTimer();
      stopTracks();
      setPhase("idle");
      phaseRef.current = "idle";
    }
  }, [clearElapsedTimer, stopTracks]);

  const startRecording = useCallback(
    async (dockName: string) => {
      if (phaseRef.current !== "idle") return;
      if (typeof MediaRecorder === "undefined" || !navigator.mediaDevices?.getDisplayMedia) {
        onLogRef.current?.("error", "当前运行环境不支持座舱录屏");
        return;
      }

      setPhase("starting");
      phaseRef.current = "starting";
      dismissSavedNotice();

      let source: MediaStream;
      let audioFallbackUsed = false;

      try {
        try {
          source = await navigator.mediaDevices.getDisplayMedia({
            video: { frameRate: { ideal: RECORDING_FRAME_RATE, max: 60 } },
            audio: includeAudio,
          });
        } catch (err) {
          if (includeAudio) {
            // 系统音频环回采集不可用时自动降级为静音录屏
            audioFallbackUsed = true;
            source = await navigator.mediaDevices.getDisplayMedia({
              video: { frameRate: { ideal: RECORDING_FRAME_RATE, max: 60 } },
              audio: false,
            });
          } else {
            throw err;
          }
        }

        streamRef.current = source;
        if (phaseRef.current !== "starting") {
          stopTracks();
          return;
        }

        const [videoTrack] = source.getVideoTracks();
        if (!videoTrack) throw new Error("未能获取座舱画面");
        const hasAudioTrack = source.getAudioTracks().length > 0;
        const { isMacOS } = window.commands;
        const format = pickRecordingFormat(hasAudioTrack, isMacOS);
        const { size, label } = RECORDING_RESOLUTIONS[resolution];
        let stream = source;
        if (size || (isMacOS && format.extension === "mp4")) {
          const fixed = createFixedResolutionCapture(source, size, RECORDING_FRAME_RATE);
          stopFixedResolutionRef.current = fixed.stop;
          stream = await fixed.ready;
        }
        if (phaseRef.current !== "starting") {
          stopTracks();
          return;
        }

        const startRes = await window.commands.recordingStart({
          dockName: dockName.trim() || "LumiDock",
          extension: format.extension,
        });
        if (!startRes.ok || !startRes.sessionId) {
          stopTracks();
          onLogRef.current?.("error", `启动录屏失败：${startRes.error ?? "无法创建录像文件"}`);
          setPhase("idle");
          phaseRef.current = "idle";
          return;
        }

        const sessionId = startRes.sessionId;
        sessionIdRef.current = sessionId;
        if (videoTrack.readyState !== "live") throw new Error("座舱画面已停止采集");
        writeChainRef.current = Promise.resolve();
        writeFailedRef.current = false;

        const recorderOptions: MediaRecorderOptions = {
          mimeType: format.mimeType,
          videoBitsPerSecond: resolution === "2160p" ? 20_000_000 : 6_000_000,
        };
        if (hasAudioTrack) {
          recorderOptions.audioBitsPerSecond = 128_000;
        }

        const recorder = new MediaRecorder(stream, recorderOptions);
        recorderRef.current = recorder;

        recorder.ondataavailable = (event: BlobEvent) => {
          const blob = event.data;
          if (!blob || blob.size === 0 || writeFailedRef.current) return;
          const activeSessionId = sessionIdRef.current;
          if (!activeSessionId) return;

          writeChainRef.current = writeChainRef.current.then(async () => {
            if (writeFailedRef.current) return;
            try {
              const buffer = await blob.arrayBuffer();
              const res = await window.commands.recordingWriteChunk(
                activeSessionId,
                new Uint8Array(buffer),
              );
              if (!res.ok) {
                writeFailedRef.current = true;
                onLogRef.current?.("error", `录屏写入中断：${res.error ?? "磁盘写入失败"}`);
                if (recorder.state !== "inactive") {
                  try {
                    recorder.stop();
                  } catch {
                    /* ignore */
                  }
                }
              }
            } catch (writeErr) {
              writeFailedRef.current = true;
              const msg = writeErr instanceof Error ? writeErr.message : String(writeErr);
              onLogRef.current?.("error", `录屏写入异常：${msg}`);
            }
          });
        };

        recorder.onerror = () => {
          onLogRef.current?.("error", "录屏编码发生异常，已自动停止");
          if (recorder.state !== "inactive") {
            try {
              recorder.stop();
            } catch {
              /* ignore */
            }
          }
        };

        recorder.onstop = () => {
          clearElapsedTimer();
          stopTracks();
          recorderRef.current = null;

          const activeSessionId = sessionIdRef.current;
          sessionIdRef.current = null;
          const durationSec = Math.max(1, Math.round((Date.now() - startedAtRef.current) / 1000));

          void (async () => {
            try {
              await writeChainRef.current;
              if (activeSessionId) {
                const stopRes = await window.commands.recordingStop(activeSessionId);
                if (stopRes.ok && stopRes.filePath) {
                  const info: SavedRecordingInfo = {
                    filePath: stopRes.filePath,
                    fileName: extractFileName(stopRes.filePath),
                    bytesWritten: stopRes.bytesWritten ?? 0,
                    durationSec,
                  };
                  setLastSaved(info);
                  setSavedNotice(info);
                  if (noticeTimerRef.current !== null) {
                    window.clearTimeout(noticeTimerRef.current);
                  }
                  noticeTimerRef.current = window.setTimeout(() => {
                    setSavedNotice(null);
                    noticeTimerRef.current = null;
                  }, SAVED_NOTICE_DURATION_MS);

                  onLogRef.current?.(
                    "success",
                    `座舱录屏已保存：${info.fileName}（${formatRecordingBytes(info.bytesWritten)}）`,
                  );
                } else if (!stopRes.ok) {
                  onLogRef.current?.("error", `保存录屏失败：${stopRes.error ?? "未知错误"}`);
                }
              }
            } finally {
              setElapsedSec(0);
              setPhase("idle");
              phaseRef.current = "idle";
            }
          })();
        };

        videoTrack.onended = stopRecording;

        startedAtRef.current = Date.now();
        setElapsedSec(0);
        setPhase("recording");
        phaseRef.current = "recording";

        timerRef.current = window.setInterval(() => {
          setElapsedSec(Math.floor((Date.now() - startedAtRef.current) / 1000));
        }, 500);

        recorder.start(CHUNK_TIMESLICE_MS);

        if (audioFallbackUsed) {
          onLogRef.current?.("warning", "系统声音采集不可用，已自动切换为静音录屏");
        }
        onLogRef.current?.(
          "info",
          `开始座舱录屏（${format.extension.toUpperCase()} · ${label} · ${hasAudioTrack ? "含声音" : "静音"}）`,
        );
      } catch (err) {
        const orphanSessionId = sessionIdRef.current;
        sessionIdRef.current = null;
        if (orphanSessionId) {
          void window.commands.recordingStop(orphanSessionId);
        }
        clearElapsedTimer();
        stopTracks();
        const msg = err instanceof Error ? err.message : String(err);
        onLogRef.current?.("error", `无法启动录屏：${msg}`);
        setPhase("idle");
        phaseRef.current = "idle";
      }
    },
    [clearElapsedTimer, dismissSavedNotice, includeAudio, resolution, stopRecording, stopTracks],
  );

  const revealLastRecording = useCallback(async () => {
    if (!lastSaved?.filePath) return;
    const res = await window.commands.recordingReveal(lastSaved.filePath);
    if (!res.ok) {
      onLogRef.current?.("warning", `无法打开录像目录：${res.error ?? "文件可能已被移动"}`);
    }
  }, [lastSaved]);

  // 组件卸载时收尾停止录屏（窗口强制关闭时主进程也会兜底 flush 并关闭文件流）
  useEffect(() => {
    return () => {
      phaseRef.current = "idle";
      clearElapsedTimer();
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
        noticeTimerRef.current = null;
      }
      const recorder = recorderRef.current;
      if (recorder && recorder.state !== "inactive") {
        try {
          recorder.stop();
        } catch {
          /* ignore */
        }
      }
      stopTracks();
    };
  }, [clearElapsedTimer, stopTracks]);

  return {
    phase,
    isRecording: phase === "recording",
    isBusy: phase === "starting" || phase === "stopping",
    elapsedSec,
    includeAudio,
    setIncludeAudio,
    resolution,
    setResolution,
    lastSaved,
    savedNotice,
    dismissSavedNotice,
    startRecording,
    stopRecording,
    revealLastRecording,
  };
}
