import { renderTimelineSoundtrack } from "./storyAudioEngine";

export type SlideSoundCue = "intro" | "next" | "pop" | "reveal";

export interface VideoSlideInput {
  id: string;
  label: string;
  image: HTMLImageElement;
  durationSec: number;
  soundCue: SlideSoundCue;
  lightChrome?: boolean;
}

export interface VideoExportProgress {
  phase: "capturing" | "encoding" | "finalizing";
  percent: number;
  detail: string;
}

export interface VideoExportResult {
  blob: Blob;
  mimeType: string;
  extension: "mp4" | "webm";
  durationSec: number;
}

const VIDEO_WIDTH = 720;
const VIDEO_HEIGHT = 1280;
const FPS = 24;
const TRANSITION_SEC = 0.34;
const DEFAULT_SAMPLE_RATE = 48000;

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

/**
 * Draw an image covering the 9:16 canvas with gentle scale/offset, preserving aspect ratio.
 */
function drawSlideCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  scale: number,
  offsetY: number,
  alpha: number
) {
  if (alpha <= 0.001) return;
  const imgW = img.naturalWidth || img.width || VIDEO_WIDTH;
  const imgH = img.naturalHeight || img.height || VIDEO_HEIGHT;

  const baseScale = Math.max(VIDEO_WIDTH / imgW, VIDEO_HEIGHT / imgH);
  const drawW = imgW * baseScale * scale;
  const drawH = imgH * baseScale * scale;
  const x = (VIDEO_WIDTH - drawW) / 2;
  const y = (VIDEO_HEIGHT - drawH) / 2 + offsetY;

  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.drawImage(img, x, y, drawW, drawH);
  ctx.restore();
}

/**
 * Draw the subtle segmented Story progress bar across the top of the video frame.
 */
function drawStoryProgressBar(
  ctx: CanvasRenderingContext2D,
  slideCount: number,
  activeIdx: number,
  slideProgress: number,
  lightChrome: boolean
) {
  const padX = 24;
  const topY = 22;
  const gap = 6;
  const barH = 4;
  const totalW = VIDEO_WIDTH - padX * 2;
  const segW = (totalW - gap * (slideCount - 1)) / slideCount;

  ctx.save();
  for (let i = 0; i < slideCount; i++) {
    const x = padX + i * (segW + gap);
    const fill = i < activeIdx ? 1 : i === activeIdx ? Math.max(0, Math.min(1, slideProgress)) : 0;

    ctx.fillStyle = lightChrome ? "rgba(0,0,0,0.22)" : "rgba(255,255,255,0.24)";
    ctx.beginPath();
    ctx.roundRect(x, topY, segW, barH, 2);
    ctx.fill();

    if (fill > 0) {
      ctx.fillStyle = lightChrome ? "rgba(6,6,10,0.85)" : "rgba(255,255,255,0.95)";
      ctx.beginPath();
      ctx.roundRect(x, topY, Math.max(2, segW * fill), barH, 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

/**
 * Render a single timestamp `tSec` of the full story timeline onto `ctx`.
 */
function renderTimelineFrame(
  ctx: CanvasRenderingContext2D,
  slides: VideoSlideInput[],
  starts: number[],
  tSec: number
) {
  ctx.fillStyle = "#06060a";
  ctx.fillRect(0, 0, VIDEO_WIDTH, VIDEO_HEIGHT);

  let idx = slides.length - 1;
  for (let i = 0; i < slides.length; i++) {
    if (tSec < starts[i] + slides[i].durationSec) {
      idx = i;
      break;
    }
  }

  const cur = slides[idx];
  const localT = Math.max(0, tSec - starts[idx]);
  const slideProgress = Math.min(1, localT / cur.durationSec);

  const curScale = 1 + 0.032 * slideProgress;

  if (idx > 0 && localT < TRANSITION_SEC) {
    const p = easeOutCubic(localT / TRANSITION_SEC);
    const prev = slides[idx - 1];
    drawSlideCover(ctx, prev.image, 1.032 + 0.01 * p, -12 * p, 1 - p * 0.85);
    drawSlideCover(ctx, cur.image, curScale + (1 - p) * 0.015, (1 - p) * 20, p);
  } else {
    drawSlideCover(ctx, cur.image, curScale, 0, 1);
  }

  const totalDur = starts[slides.length - 1] + slides[slides.length - 1].durationSec;
  if (totalDur - tSec < 0.25) {
    const fadeOut = 1 - Math.max(0, (totalDur - tSec) / 0.25);
    ctx.fillStyle = `rgba(6, 6, 10, ${fadeOut * 0.25})`;
    ctx.fillRect(0, 0, VIDEO_WIDTH, VIDEO_HEIGHT);
  }

  drawStoryProgressBar(
    ctx,
    slides.length,
    idx,
    slideProgress,
    Boolean(cur.lightChrome)
  );
}

/**
 * Wait until an encoder queue drains below `maxQueue`, guarding against errors,
 * unexpected closes, abort signals, and stalled WebKit encoders.
 */
async function waitForQueue(
  encoder: VideoEncoder | AudioEncoder,
  maxQueue: number,
  getError: () => Error | null,
  signal?: AbortSignal,
  stallTimeoutMs = 2500
): Promise<void> {
  if (encoder.encodeQueueSize <= maxQueue) return;

  const start = performance.now();
  let lastSize = encoder.encodeQueueSize;
  let lastProgressAt = start;

  while (encoder.encodeQueueSize > maxQueue) {
    if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
    const err = getError();
    if (err) throw err;
    if (encoder.state === "closed") {
      throw new Error("Encoder closed unexpectedly");
    }

    const now = performance.now();
    if (encoder.encodeQueueSize < lastSize) {
      lastSize = encoder.encodeQueueSize;
      lastProgressAt = now;
    } else if (now - lastProgressAt > stallTimeoutMs) {
      throw new Error("Hardware encoder stalled");
    }

    await new Promise((r) => setTimeout(r, 12));
  }
}

/**
 * Run a promise with a hard timeout so flush() can never hang indefinitely.
 */
async function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error(`${label} timed out`)), ms);
      }),
    ]);
  } finally {
    if (timer !== undefined) clearTimeout(timer);
  }
}

/**
 * Find a supported WebCodecs H.264 VideoEncoder config + AAC AudioEncoder config.
 */
async function probeWebCodecsSupport(): Promise<{
  videoConfig: VideoEncoderConfig;
  audioConfig: AudioEncoderConfig;
} | null> {
  if (
    typeof window === "undefined" ||
    typeof VideoEncoder === "undefined" ||
    typeof AudioEncoder === "undefined" ||
    typeof VideoFrame === "undefined" ||
    typeof AudioData === "undefined"
  ) {
    return null;
  }

  const videoCodecs = [
    "avc1.4d001f", // H.264 Main Level 3.1
    "avc1.42001f", // H.264 Baseline Level 3.1
    "avc1.640028", // H.264 High Level 4.0
    "avc1.4d002a", // H.264 Main Level 4.2
  ];

  let videoConfig: VideoEncoderConfig | null = null;
  for (const codec of videoCodecs) {
    const candidate: VideoEncoderConfig = {
      codec,
      width: VIDEO_WIDTH,
      height: VIDEO_HEIGHT,
      bitrate: 3_000_000,
      framerate: FPS,
      avc: { format: "avc" },
    };
    try {
      const support = await VideoEncoder.isConfigSupported(candidate);
      if (support.supported) {
        videoConfig = candidate;
        break;
      }
    } catch {
      // Try next profile
    }
  }

  if (!videoConfig) return null;

  const audioConfig: AudioEncoderConfig = {
    codec: "mp4a.40.2",
    numberOfChannels: 2,
    sampleRate: DEFAULT_SAMPLE_RATE,
    bitrate: 160_000,
  };

  try {
    const audioSupport = await AudioEncoder.isConfigSupported(audioConfig);
    if (!audioSupport.supported) return null;
  } catch {
    return null;
  }

  return { videoConfig, audioConfig };
}

/**
 * Primary fast path: WebCodecs (H.264 + AAC) + mp4-muxer -> real .mp4 faster than real-time.
 */
async function encodeWithWebCodecs(
  slides: VideoSlideInput[],
  starts: number[],
  totalSec: number,
  audioBuffer: AudioBuffer,
  configs: { videoConfig: VideoEncoderConfig; audioConfig: AudioEncoderConfig },
  onProgress?: (p: VideoExportProgress) => void,
  signal?: AbortSignal
): Promise<VideoExportResult> {
  const { Muxer, ArrayBufferTarget } = await import("mp4-muxer");

  const sampleRate = audioBuffer.sampleRate;
  const target = new ArrayBufferTarget();
  const muxer = new Muxer({
    target,
    video: {
      codec: "avc",
      width: VIDEO_WIDTH,
      height: VIDEO_HEIGHT,
    },
    audio: {
      codec: "aac",
      numberOfChannels: 2,
      sampleRate,
    },
    fastStart: "in-memory",
    firstTimestampBehavior: "offset",
  });

  let encoderError: Error | null = null;
  let videoChunksOut = 0;
  let audioChunksOut = 0;

  const videoEncoder = new VideoEncoder({
    output: (chunk, meta) => {
      videoChunksOut += 1;
      muxer.addVideoChunk(chunk, meta);
    },
    error: (err) => {
      encoderError = err instanceof Error ? err : new Error(String(err));
    },
  });
  videoEncoder.configure(configs.videoConfig);

  const audioEncoder = new AudioEncoder({
    output: (chunk, meta) => {
      audioChunksOut += 1;
      muxer.addAudioChunk(chunk, meta);
    },
    error: (err) => {
      encoderError = err instanceof Error ? err : new Error(String(err));
    },
  });
  audioEncoder.configure({ ...configs.audioConfig, sampleRate });

  try {
    // 1. Encode & flush audio first with backpressure + stall protection (~100ms)
    onProgress?.({
      phase: "encoding",
      percent: 2,
      detail: "Mixing beat & sound effects...",
    });

    const left = audioBuffer.getChannelData(0);
    const right = audioBuffer.numberOfChannels > 1 ? audioBuffer.getChannelData(1) : left;
    const totalAudioFrames = Math.min(
      audioBuffer.length,
      Math.ceil(totalSec * sampleRate)
    );
    const chunkSize = 2048;

    for (let offset = 0; offset < totalAudioFrames; offset += chunkSize) {
      if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
      if (encoderError) throw encoderError;

      await waitForQueue(audioEncoder, 12, () => encoderError, signal, 2500);

      const count = Math.min(chunkSize, totalAudioFrames - offset);
      const planar = new Float32Array(count * 2);
      for (let i = 0; i < count; i++) {
        // Gentle ceiling limiter keeping peaks crisp around -0.8 dB
        planar[i] = Math.tanh(left[offset + i] * 0.92);
        planar[count + i] = Math.tanh(right[offset + i] * 0.92);
      }

      const audioData = new AudioData({
        format: "f32-planar",
        sampleRate,
        numberOfFrames: count,
        numberOfChannels: 2,
        timestamp: Math.round((offset / sampleRate) * 1_000_000),
        data: planar,
      });
      audioEncoder.encode(audioData);
      audioData.close();
    }

    await withTimeout(audioEncoder.flush(), 5000, "AudioEncoder flush");
    if (encoderError) throw encoderError;
    if (audioChunksOut === 0) {
      throw new Error("AudioEncoder produced no output");
    }

    // 2. Render & encode video frames faster-than-real-time
    const canvas = document.createElement("canvas");
    canvas.width = VIDEO_WIDTH;
    canvas.height = VIDEO_HEIGHT;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) throw new Error("Could not create 2D canvas context");

    const totalFrames = Math.ceil(totalSec * FPS);
    const frameDurationUs = Math.round(1_000_000 / FPS);

    for (let frameIdx = 0; frameIdx < totalFrames; frameIdx++) {
      if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
      if (encoderError) throw encoderError;

      await waitForQueue(videoEncoder, 6, () => encoderError, signal, 2500);

      const tSec = frameIdx / FPS;
      renderTimelineFrame(ctx, slides, starts, tSec);

      const frame = new VideoFrame(canvas, {
        timestamp: frameIdx * frameDurationUs,
        duration: frameDurationUs,
      });

      videoEncoder.encode(frame, { keyFrame: frameIdx % (FPS * 2) === 0 });
      frame.close();

      if (frameIdx % 4 === 0) {
        const pct = Math.max(5, Math.round(5 + (frameIdx / totalFrames) * 90));
        onProgress?.({
          phase: "encoding",
          percent: pct,
          detail: `Rendering MP4 (${pct}%)`,
        });
        await new Promise((r) => setTimeout(r, 0));
      }
    }

    onProgress?.({
      phase: "finalizing",
      percent: 97,
      detail: "Finalizing MP4...",
    });

    await withTimeout(videoEncoder.flush(), 8000, "VideoEncoder flush");
    if (encoderError) throw encoderError;
    if (videoChunksOut === 0) {
      throw new Error("VideoEncoder produced no output");
    }

    muxer.finalize();
    const blob = new Blob([target.buffer], { type: "video/mp4" });

    return {
      blob,
      mimeType: "video/mp4",
      extension: "mp4",
      durationSec: totalSec,
    };
  } finally {
    if (videoEncoder.state !== "closed") videoEncoder.close();
    if (audioEncoder.state !== "closed") audioEncoder.close();
  }
}

/**
 * Fallback path (Safari / browsers where WebCodecs stalls or lacks AAC):
 * Uses native MediaRecorder (video/mp4 on Safari!) + canvas.captureStream + live AudioBuffer playback.
 */
async function encodeWithMediaRecorder(
  slides: VideoSlideInput[],
  starts: number[],
  totalSec: number,
  unlockedAudioCtx?: AudioContext | null,
  onProgress?: (p: VideoExportProgress) => void,
  signal?: AbortSignal
): Promise<VideoExportResult> {
  if (typeof MediaRecorder === "undefined") {
    throw new Error("Video recording is not supported in this browser");
  }

  const mimeCandidates = [
    "video/mp4;codecs=avc1,mp4a.40.2",
    "video/mp4;codecs=avc1.42E01E,mp4a.40.2",
    "video/mp4",
    "video/webm;codecs=vp9,opus",
    "video/webm;codecs=vp8,opus",
    "video/webm",
  ];
  const chosenMime =
    mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) || "";

  const canvas = document.createElement("canvas");
  canvas.width = VIDEO_WIDTH;
  canvas.height = VIDEO_HEIGHT;
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) throw new Error("Could not create 2D canvas context");

  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext })
      .webkitAudioContext;

  const ownsCtx = !unlockedAudioCtx || unlockedAudioCtx.state === "closed";
  const audioCtx = ownsCtx ? new AudioCtx() : unlockedAudioCtx;

  if (audioCtx.state === "suspended") {
    await audioCtx.resume().catch(() => {});
  }

  // Render per-slide cinematic soundtrack at exact hardware sampleRate so Safari never drops the track
  const audioBuffer = await renderTimelineSoundtrack(
    slides.map((s) => ({
      id: s.id,
      durationSec: s.durationSec,
      isReveal: s.soundCue === "reveal",
    })),
    starts,
    totalSec,
    audioCtx.sampleRate || DEFAULT_SAMPLE_RATE
  );

  const videoStream = canvas.captureStream(FPS);
  const dest = audioCtx.createMediaStreamDestination();
  const source = audioCtx.createBufferSource();
  source.buffer = audioBuffer;
  source.connect(dest);

  const combined = new MediaStream([
    ...videoStream.getVideoTracks(),
    ...dest.stream.getAudioTracks(),
  ]);

  const chunks: BlobPart[] = [];
  const recorder = new MediaRecorder(
    combined,
    chosenMime
      ? {
          mimeType: chosenMime,
          videoBitsPerSecond: 3_000_000,
          audioBitsPerSecond: 160_000,
        }
      : { videoBitsPerSecond: 3_000_000, audioBitsPerSecond: 160_000 }
  );

  recorder.ondataavailable = (ev) => {
    if (ev.data && ev.data.size > 0) chunks.push(ev.data);
  };

  const stopped = new Promise<void>((resolve, reject) => {
    recorder.onstop = () => resolve();
    recorder.onerror = () => reject(new Error("Video recorder failed"));
  });

  renderTimelineFrame(ctx, slides, starts, 0);

  recorder.start(250);
  source.start(0);

  const startMs = performance.now();
  try {
    await new Promise<void>((resolve, reject) => {
      const tick = () => {
        if (signal?.aborted) {
          reject(new DOMException("Aborted", "AbortError"));
          return;
        }
        const elapsedSec = (performance.now() - startMs) / 1000;
        const clamped = Math.min(totalSec, elapsedSec);
        renderTimelineFrame(ctx, slides, starts, clamped);

        const pct = Math.min(99, Math.round((clamped / totalSec) * 100));
        const remSec = Math.max(1, Math.ceil(totalSec - clamped));
        onProgress?.({
          phase: "encoding",
          percent: pct,
          detail: `Recording video · ~${remSec}s left`,
        });

        if (elapsedSec >= totalSec) {
          resolve();
        } else {
          requestAnimationFrame(tick);
        }
      };
      requestAnimationFrame(tick);
    });
  } finally {
    try {
      source.stop();
    } catch {
      // Ignore already stopped
    }
    if (recorder.state !== "inactive") {
      recorder.stop();
    }
    combined.getTracks().forEach((t) => t.stop());
    if (ownsCtx) {
      await audioCtx.close().catch(() => {});
    }
  }

  onProgress?.({
    phase: "finalizing",
    percent: 99,
    detail: "Finalizing video...",
  });

  await stopped;

  const actualMime = recorder.mimeType || chosenMime || "video/mp4";
  const isMp4 = actualMime.includes("mp4");
  const blob = new Blob(chunks, { type: isMp4 ? "video/mp4" : actualMime });

  return {
    blob,
    mimeType: isMp4 ? "video/mp4" : actualMime,
    extension: isMp4 ? "mp4" : "webm",
    durationSec: totalSec,
  };
}

/**
 * Helper to load a Blob into a decoded HTMLImageElement.
 */
export async function blobToImage(blob: Blob): Promise<HTMLImageElement> {
  const url = URL.createObjectURL(blob);
  try {
    const img = new Image();
    img.decoding = "sync";
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("Failed to decode slide image"));
      img.src = url;
    });
    return img;
  } finally {
    URL.revokeObjectURL(url);
  }
}

/**
 * Create & genuinely unlock an AudioContext synchronously inside a user tap handler
 * by playing a 1-sample silent buffer (required by iOS Safari WebKit).
 */
export function createUnlockedAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return null;
  try {
    const ctx = new AudioCtx();
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    const silent = ctx.createBuffer(1, 1, ctx.sampleRate);
    const src = ctx.createBufferSource();
    src.buffer = silent;
    src.connect(ctx.destination);
    src.start(0);
    return ctx;
  } catch {
    return null;
  }
}

/**
 * Build a complete 9:16 HD MP4 video with all slides, smooth transitions,
 * top story progress bars, and an upbeat synthesized Wrapped soundtrack.
 */
export async function generateStoryVideo(
  slides: VideoSlideInput[],
  onProgress?: (p: VideoExportProgress) => void,
  signal?: AbortSignal,
  unlockedAudioCtx?: AudioContext | null
): Promise<VideoExportResult> {
  if (!slides.length) {
    throw new Error("No slides available to build video");
  }

  const starts: number[] = [];
  let cursor = 0;
  for (const s of slides) {
    starts.push(cursor);
    cursor += s.durationSec;
  }
  const totalSec = cursor;

  if (signal?.aborted) throw new DOMException("Aborted", "AbortError");

  // Prefer fast hardware-accelerated WebCodecs H.264 + AAC -> MP4 (~5-8s)
  const webCodecs = await probeWebCodecsSupport();
  if (webCodecs) {
    try {
      const audioBuffer = await renderTimelineSoundtrack(
        slides.map((s) => ({
          id: s.id,
          durationSec: s.durationSec,
          isReveal: s.soundCue === "reveal",
        })),
        starts,
        totalSec,
        DEFAULT_SAMPLE_RATE
      );
      if (signal?.aborted) throw new DOMException("Aborted", "AbortError");

      return await encodeWithWebCodecs(
        slides,
        starts,
        totalSec,
        audioBuffer,
        webCodecs,
        onProgress,
        signal
      );
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") throw err;
      console.warn("WebCodecs MP4 encode failed, falling back to MediaRecorder:", err);
    }
  }

  return await encodeWithMediaRecorder(
    slides,
    starts,
    totalSec,
    unlockedAudioCtx,
    onProgress,
    signal
  );
}
