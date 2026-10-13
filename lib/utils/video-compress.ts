// path: lib/utils/video-compress.ts

export const VIDEO_MAX_SECONDS = 20;
export const VIDEO_TARGET_BYTES = 1024 * 1024;
const MAX_SOURCE_BYTES = 200 * 1024 * 1024;
const MAX_WIDTH = 720;
const FPS = 24;

export interface VideoProgress {
  seconds: number;
  total: number;
  attempt: number;
}

export interface CompressedVideo {
  blob: Blob;
  seconds: number;
  trimmed: boolean;
}

const MIME_CANDIDATES = [
  "video/mp4;codecs=avc1.42E01E",
  "video/webm;codecs=vp9",
  "video/webm;codecs=vp8",
  "video/webm",
];

function pickMime(): string | null {
  if (typeof MediaRecorder === "undefined") return null;
  return MIME_CANDIDATES.find((type) => MediaRecorder.isTypeSupported(type)) ?? null;
}

function loadVideo(src: string): Promise<HTMLVideoElement> {
  return new Promise((resolve, reject) => {
    const video = document.createElement("video");
    video.muted = true;
    video.playsInline = true;
    video.preload = "auto";
    video.onloadedmetadata = () => resolve(video);
    video.onerror = () => reject(new Error("Could not read this video."));
    video.src = src;
  });
}

function evenSize(value: number): number {
  return Math.max(2, Math.round(value / 2) * 2);
}

interface RecordOptions {
  mime: string;
  width: number;
  height: number;
  bitrate: number;
  seconds: number;
  onProgress: (currentTime: number) => void;
}

async function recordOnce(src: string, options: RecordOptions): Promise<Blob> {
  const video = await loadVideo(src);

  const canvas = document.createElement("canvas");
  canvas.width = options.width;
  canvas.height = options.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Your browser cannot process videos.");

  const stream = canvas.captureStream(FPS);
  const recorder = new MediaRecorder(stream, {
    mimeType: options.mime,
    videoBitsPerSecond: options.bitrate,
  });

  const chunks: Blob[] = [];
  recorder.ondataavailable = (event) => {
    if (event.data.size > 0) chunks.push(event.data);
  };

  const stopped = new Promise<Blob>((resolve, reject) => {
    recorder.onstop = () => resolve(new Blob(chunks, { type: options.mime.split(";")[0] }));
    recorder.onerror = () => reject(new Error("Video processing failed."));
  });

  try {
    await video.play();
    recorder.start(250);

    await new Promise<void>((resolve) => {
      const tick = () => {
        ctx.drawImage(video, 0, 0, options.width, options.height);
        options.onProgress(video.currentTime);
        if (video.ended || video.currentTime >= options.seconds) {
          resolve();
          return;
        }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });

    video.pause();
    if (recorder.state !== "inactive") recorder.stop();
    return await stopped;
  } finally {
    stream.getTracks().forEach((track) => track.stop());
  }
}

export async function compressVideo(
  file: File,
  onProgress?: (progress: VideoProgress) => void
): Promise<CompressedVideo> {
  if (file.size > MAX_SOURCE_BYTES) throw new Error("This video is too large (maximum 200 MB).");

  const url = URL.createObjectURL(file);

  try {
    const probe = await loadVideo(url);
    const duration = probe.duration;
    if (!Number.isFinite(duration) || duration <= 0 || !probe.videoWidth) {
      throw new Error("Could not read this video.");
    }

    const seconds = Math.min(duration, VIDEO_MAX_SECONDS);
    const trimmed = duration > VIDEO_MAX_SECONDS;

    const alreadyFine =
      (file.type === "video/mp4" || file.type === "video/webm") && file.size <= VIDEO_TARGET_BYTES && !trimmed;
    if (alreadyFine) {
      onProgress?.({ seconds, total: seconds, attempt: 1 });
      return { blob: file, seconds, trimmed: false };
    }

    const mime = pickMime();
    if (!mime) {
      throw new Error("Your browser cannot compress videos. Please use the latest Chrome, Edge or Safari.");
    }

    let width = evenSize(Math.min(probe.videoWidth, MAX_WIDTH));
    let height = evenSize((probe.videoHeight / probe.videoWidth) * width);
    let bitrate = Math.max(120000, Math.floor((VIDEO_TARGET_BYTES * 8 * 0.8) / seconds));

    for (let attempt = 1; attempt <= 3; attempt++) {
      const blob = await recordOnce(url, {
        mime,
        width,
        height,
        bitrate,
        seconds,
        onProgress: (current) => onProgress?.({ seconds: Math.min(current, seconds), total: seconds, attempt }),
      });

      if (blob.size <= VIDEO_TARGET_BYTES) return { blob, seconds, trimmed };

      width = evenSize(width * 0.8);
      height = evenSize(height * 0.8);
      bitrate = Math.floor(bitrate * 0.65);
    }

    throw new Error("Could not make this video small enough. Try a shorter or simpler clip.");
  } finally {
    URL.revokeObjectURL(url);
  }
}