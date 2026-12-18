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
  { width, height }: { width: number; height: number },
  frameRate: number,
) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d", { alpha: false });
  if (!context) throw new Error("无法初始化固定分辨率录屏");

  const stream = canvas.captureStream(frameRate);
  const [canvasTrack] = stream.getVideoTracks();
  for (const track of source.getAudioTracks()) stream.addTrack(track);

  const video = document.createElement("video");
  video.muted = true;
  video.srcObject = new MediaStream(source.getVideoTracks());

  let frameCallback: number | undefined;
  let stopped = false;
  const drawFrame = () => {
    if (video.videoWidth && video.videoHeight) {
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
    stream,
    ready: video.play().then(() => {
      if (!stopped) drawFrame();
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
