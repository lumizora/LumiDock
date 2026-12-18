export const RECORDING_RESOLUTIONS = {
  window: { label: "跟随窗口", size: null },
  "720p": { label: "720p", size: { width: 1280, height: 720 } },
  "1080p": { label: "1080p", size: { width: 1920, height: 1080 } },
  "1440p": { label: "2k", size: { width: 2560, height: 1440 } },
  "2160p": { label: "4k", size: { width: 3840, height: 2160 } },
} as const;

export type RecordingResolution = keyof typeof RECORDING_RESOLUTIONS;

export const RECORDING_RESOLUTION_OPTIONS = Object.entries(RECORDING_RESOLUTIONS).map(
  ([value, { label }]) => ({ value, label }),
);

export function isRecordingResolution(value: string | null): value is RecordingResolution {
  return value !== null && Object.hasOwn(RECORDING_RESOLUTIONS, value);
}

export function createFixedResolutionCapture(
  source: MediaStream,
  size: { width: number; height: number } | null,
  frameRate: number,
) {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d", { alpha: false });
  if (!context) throw new Error("无法初始化固定分辨率录屏");

  const video = document.createElement("video");
  video.muted = true;
  video.srcObject = new MediaStream(source.getVideoTracks());

  let canvasTrack: MediaStreamTrack | undefined;
  let frameCallback: number | undefined;
  let stopped = false;
  const drawFrame = () => {
    if (video.videoWidth && video.videoHeight) {
      const { width, height } = canvas;
      const scale = Math.min(width / video.videoWidth, height / video.videoHeight);
      const drawWidth = video.videoWidth * scale;
      const drawHeight = video.videoHeight * scale;
      context.fillRect(0, 0, width, height);
      context.drawImage(
        video,
        (width - drawWidth) / 2,
        (height - drawHeight) / 2,
        drawWidth,
        drawHeight,
      );
    }
    frameCallback = video.requestVideoFrameCallback(drawFrame);
  };

  return {
    ready: video.play().then(() => {
      if (stopped || !video.videoWidth || !video.videoHeight) {
        throw new Error("未能获取座舱画面尺寸");
      }
      // H.264 使用偶数画幅。未指定档位时锁定开始录制时的窗口尺寸。
      canvas.width = size?.width ?? Math.ceil(video.videoWidth / 2) * 2;
      canvas.height = size?.height ?? Math.ceil(video.videoHeight / 2) * 2;
      const stream = canvas.captureStream(frameRate);
      [canvasTrack] = stream.getVideoTracks();
      for (const track of source.getAudioTracks()) stream.addTrack(track);
      drawFrame();
      return stream;
    }),
    stop: () => {
      stopped = true;
      if (frameCallback !== undefined) video.cancelVideoFrameCallback(frameCallback);
      video.pause();
      video.srcObject = null;
      canvasTrack?.stop();
    },
  };
}
