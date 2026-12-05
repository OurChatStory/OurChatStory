"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { HiShare } from "react-icons/hi";
import {
  IoClose,
  IoDownloadOutline,
  IoFilmOutline,
  IoRefresh,
  IoVolumeHigh,
} from "react-icons/io5";
import { ChatData } from "@/types/chat";
import { SummaryPoster, SummaryTheme } from "./SummaryPoster";
import Welcome from "../charts/Welcome";
import TotalChat from "../charts/TotalChat";
import MostActive from "../charts/MostActive";
import HourlyGraph from "../charts/HourlyGraph";
import MonthlyGraph from "../charts/MonthlyGraph";
import PeakDayStory from "../charts/PeakDayStory";
import GridStats from "../charts/GridStats";
import ReplyDuel from "../charts/ReplyDuel";
import CountPie from "../charts/CountPie";
import NoTalk from "../charts/NoTalk";
import WordCloud from "../charts/WordCloud";
import EmojiChart from "../charts/EmojiChart";
import LinksAndRegrets from "../charts/LinksAndRegrets";
import ChatPlace from "../charts/ChatPlace";
import FriendshipStats from "../charts/FriendshipStats";
import GroupAwards from "../charts/GroupAwards";
import { exportNodeToPngBlob } from "@/utils/exportPng";
import {
  blobToImage,
  generateStoryVideo,
  SlideSoundCue,
  VideoExportProgress,
  VideoExportResult,
  VideoSlideInput,
} from "@/utils/exportStoryVideo";
import { sendEvent } from "@/lib/analytics";

interface VideoExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  drawData: ChatData;
  theme: SummaryTheme;
  unlockedAudioCtx?: AudioContext | null;
  onNotify?: (msg: string) => void;
}

interface CaptureSlideSpec {
  id: string;
  label: string;
  durationSec: number;
  soundCue: SlideSoundCue;
  lightChrome?: boolean;
  bgColor?: string;
  render: () => React.ReactNode;
}

const STAGE_WIDTH = 390;
const STAGE_HEIGHT = 693;

export const VideoExportModal: React.FC<VideoExportModalProps> = ({
  isOpen,
  onClose,
  drawData,
  theme,
  unlockedAudioCtx,
  onNotify,
}) => {
  const [status, setStatus] = useState<"idle" | "rendering" | "ready" | "error">("idle");
  const [progress, setProgress] = useState<VideoExportProgress>({
    phase: "capturing",
    percent: 0,
    detail: "Preparing slides...",
  });
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [captureIndex, setCaptureIndex] = useState<number | null>(null);
  const [videoResult, setVideoResult] = useState<VideoExportResult | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [isSharing, setIsSharing] = useState(false);
  const [needsUnmuteTap, setNeedsUnmuteTap] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const videoPreviewRef = useRef<HTMLVideoElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const cachedThemeRef = useRef<string | null>(null);

  // Build ordered list of every story slide (static forPDF capture mode) + finale Summary Poster
  const slideSpecs: CaptureSlideSpec[] = useMemo(() => {
    const list: CaptureSlideSpec[] = [
      {
        id: "cover",
        label: "Cover",
        durationSec: 2.2,
        soundCue: "intro",
        lightChrome: true,
        bgColor: "#0a0a10",
        render: () => <Welcome drawData={drawData} forPDF />,
      },
      {
        id: "volume",
        label: "Messages",
        durationSec: 2.0,
        soundCue: "next",
        render: () => <TotalChat drawData={drawData} forPDF />,
      },
      {
        id: "first-spark",
        label: "First Spark",
        durationSec: 2.0,
        soundCue: "pop",
        render: () => <MostActive drawData={drawData} forPDF />,
      },
      {
        id: "peak-rhythm",
        label: "Peak Rhythm",
        durationSec: 2.1,
        soundCue: "next",
        render: () => <HourlyGraph drawData={drawData} forPDF />,
      },
      {
        id: "year-arc",
        label: "Your Year",
        durationSec: 2.1,
        soundCue: "next",
        render: () => <MonthlyGraph drawData={drawData} forPDF />,
      },
    ];

    if (drawData.peak_day_story?.date || drawData.most_active_date) {
      list.push({
        id: "peak-day",
        label: "Biggest Day",
        durationSec: 2.5,
        soundCue: "pop",
        render: () => <PeakDayStory drawData={drawData} forPDF />,
      });
    }

    list.push({
      id: "highlights",
      label: "Highlights",
      durationSec: 2.0,
      soundCue: "next",
      render: () => <GridStats drawData={drawData} forPDF />,
    });

    const hasReplyStyle =
      (drawData.reply_and_style?.reply_times?.length ?? 0) > 0 ||
      (drawData.reply_and_style?.longest_monologue?.count ?? 0) >= 2;

    if (hasReplyStyle) {
      list.push({
        id: "reply-duel",
        label: "Reply Speed",
        durationSec: 2.2,
        soundCue: "next",
        render: () => <ReplyDuel drawData={drawData} forPDF />,
      });
    }

    list.push(
      {
        id: "share-of-voice",
        label: "Who Texts More",
        durationSec: 2.0,
        soundCue: "next",
        render: () => <CountPie drawData={drawData} forPDF />,
      },
      {
        id: "days-of-static",
        label: "Longest Silence",
        durationSec: 2.0,
        soundCue: "next",
        render: () => <NoTalk drawData={drawData} forPDF />,
      },
      {
        id: "vocabulary",
        label: "Your Words",
        durationSec: 2.1,
        soundCue: "pop",
        render: () => <WordCloud drawData={drawData} forPDF />,
      },
      {
        id: "emojis",
        label: "Top Emojis",
        durationSec: 2.0,
        soundCue: "pop",
        render: () => <EmojiChart drawData={drawData} forPDF />,
      }
    );

    const hasMediaOrRegrets =
      (drawData.media_and_regrets?.total_links ?? 0) > 0 ||
      (drawData.media_and_regrets?.total_media ?? 0) > 0 ||
      (drawData.media_and_regrets?.total_deleted ?? 0) > 0;

    if (hasMediaOrRegrets) {
      list.push({
        id: "links-and-regrets",
        label: "Links & Regrets",
        durationSec: 2.2,
        soundCue: "next",
        render: () => <LinksAndRegrets drawData={drawData} forPDF />,
      });
    }

    list.push({
      id: "chat-place",
      label: "Chat Place",
      durationSec: 2.2,
      soundCue: "next",
      render: () => <ChatPlace drawData={drawData} forPDF />,
    });

    if (!drawData.group) {
      list.push({
        id: "chemistry",
        label: "Bond Status",
        durationSec: 2.5,
        soundCue: "reveal",
        render: () => <FriendshipStats drawData={drawData} forPDF />,
      });
    } else if ((drawData.group_awards?.length ?? 0) > 0) {
      list.push({
        id: "group-awards",
        label: "Group Awards",
        durationSec: 2.5,
        soundCue: "reveal",
        render: () => <GroupAwards drawData={drawData} forPDF />,
      });
    }

    // Finale 9:16 Summary Poster frame matching the user's selected theme
    list.push({
      id: "summary-finale",
      label: "Summary",
      durationSec: 3.0,
      soundCue: "reveal",
      bgColor: theme.bg,
      render: () => (
        <div
          className="relative w-full h-full flex items-center justify-center p-6 overflow-hidden"
          style={{ backgroundColor: "#06060a" }}
        >
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-45"
            style={theme.backdropStyle}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-[#06060a]/70 via-[#06060a]/55 to-[#06060a]/92"
          />
          <div className="relative z-10 w-[330px] h-[495px] rounded-[24px] overflow-hidden border border-white/15 shadow-[0_24px_70px_rgba(0,0,0,0.85)]">
            <SummaryPoster drawData={drawData} theme={theme} />
          </div>
        </div>
      ),
    });

    return list;
  }, [drawData, theme]);

  // Clean up Object URL on unmount or replacement
  useEffect(() => {
    return () => {
      if (videoUrl) URL.revokeObjectURL(videoUrl);
    };
  }, [videoUrl]);

  // Invalidate cached video if user switches Summary Poster theme
  useEffect(() => {
    if (cachedThemeRef.current && cachedThemeRef.current !== theme.id) {
      if (videoUrl) URL.revokeObjectURL(videoUrl);
      setVideoUrl(null);
      setVideoResult(null);
      setStatus("idle");
      cachedThemeRef.current = null;
    }
  }, [theme.id, videoUrl]);

  const buildVideo = useCallback(async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setStatus("rendering");
    setErrorMsg(null);
    setProgress({
      phase: "capturing",
      percent: 2,
      detail: `Capturing 1 of ${slideSpecs.length}...`,
    });

    try {
      const captured: VideoSlideInput[] = [];

      for (let i = 0; i < slideSpecs.length; i++) {
        if (controller.signal.aborted) {
          throw new DOMException("Aborted", "AbortError");
        }

        const spec = slideSpecs[i];
        setCaptureIndex(i);
        setProgress({
          phase: "capturing",
          percent: Math.round(((i + 0.2) / slideSpecs.length) * 45),
          detail: `Capturing ${spec.label} (${i + 1}/${slideSpecs.length})`,
        });

        // Wait for React commit + layout + paint
        await new Promise((r) =>
          requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 90)))
        );

        const node = stageRef.current;
        if (!node) throw new Error("Capture stage unavailable");

        const blob = await exportNodeToPngBlob(node, {
          pixelRatio: 2,
          width: STAGE_WIDTH,
          height: STAGE_HEIGHT,
          backgroundColor: spec.bgColor || "#06060a",
        });

        if (!blob) throw new Error(`Could not capture ${spec.label}`);
        const img = await blobToImage(blob);

        captured.push({
          id: spec.id,
          label: spec.label,
          image: img,
          durationSec: spec.durationSec,
          soundCue: spec.soundCue,
          lightChrome: spec.lightChrome,
        });
      }

      setCaptureIndex(null);

      const result = await generateStoryVideo(
        captured,
        (encProgress) => {
          const mappedPct = Math.min(99, 45 + Math.round(encProgress.percent * 0.55));
          setProgress({
            phase: encProgress.phase,
            percent: mappedPct,
            detail: encProgress.detail,
          });
        },
        controller.signal,
        unlockedAudioCtx
      );

      if (controller.signal.aborted) {
        throw new DOMException("Aborted", "AbortError");
      }

      const url = URL.createObjectURL(result.blob);
      setVideoUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return url;
      });
      setVideoResult(result);
      cachedThemeRef.current = theme.id;
      setStatus("ready");

      sendEvent("story_video_generated", {
        theme: theme.id,
        slides_count: slideSpecs.length,
        format: result.extension,
        is_group: drawData.group,
      });
    } catch (err) {
      setCaptureIndex(null);
      if (err instanceof DOMException && err.name === "AbortError") {
        setStatus("idle");
        return;
      }
      console.error("Video generation error:", err);
      setErrorMsg(
        err instanceof Error ? err.message : "Could not create video on this browser."
      );
      setStatus("error");
    }
  }, [drawData.group, slideSpecs, theme.id, unlockedAudioCtx]);

  // Kick off render automatically whenever modal opens without a ready video
  useEffect(() => {
    if (isOpen && status === "idle") {
      buildVideo();
    }
    if (!isOpen && status === "rendering") {
      abortRef.current?.abort();
      setCaptureIndex(null);
      setStatus("idle");
    }
  }, [isOpen, status, buildVideo]);

  const buildFilename = useCallback(
    (ext: "mp4" | "webm") => {
      const memberSlug = (drawData.members || ["chat"])
        .slice(0, 2)
        .join("-")
        .replace(/[^a-zA-Z0-9-]/g, "");
      return `whatsapp-wrapped-${memberSlug || "story"}-2026.${ext}`;
    },
    [drawData.members]
  );

  const handleDownload = useCallback(() => {
    if (!videoResult || !videoUrl) return;
    const filename = buildFilename(videoResult.extension);
    const a = document.createElement("a");
    a.href = videoUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    onNotify?.("Saved video");
    sendEvent("story_video_download", {
      format: videoResult.extension,
      is_group: drawData.group,
    });
  }, [buildFilename, drawData.group, onNotify, videoResult, videoUrl]);

  const handleShare = useCallback(async () => {
    if (!videoResult || isSharing) return;
    setIsSharing(true);

    try {
      const filename = buildFilename(videoResult.extension);
      const file = new File([videoResult.blob], filename, {
        type: videoResult.mimeType,
      });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: "WhatsApp Wrapped 2026 | OurChatStory",
          text: "Check out our 2026 #WhatsAppWrapped made with OurChatStory.co!",
          files: [file],
        });
        sendEvent("story_video_share", {
          method: "web_share",
          format: videoResult.extension,
          is_group: drawData.group,
        });
      } else {
        handleDownload();
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        // User dismissed the share sheet
        return;
      }
      console.error("Video share error:", err);
      handleDownload();
    } finally {
      setIsSharing(false);
    }
  }, [buildFilename, drawData.group, handleDownload, isSharing, videoResult]);

  // Attempt unmuted playback when ready; if browser autoplay policy blocks sound,
  // start muted and show a one-tap "Tap for sound" button so the user always hears the beat.
  useEffect(() => {
    if (status !== "ready" || !videoUrl || !isOpen) return;
    const vid = videoPreviewRef.current;
    if (!vid) return;

    vid.muted = false;
    vid.volume = 1;
    const playPromise = vid.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise
        .then(() => {
          setNeedsUnmuteTap(false);
        })
        .catch(() => {
          vid.muted = true;
          setNeedsUnmuteTap(true);
          vid.play().catch(() => {});
        });
    }
  }, [status, videoUrl, isOpen]);

  const handleEnablePreviewSound = useCallback(() => {
    const vid = videoPreviewRef.current;
    if (!vid) return;
    vid.muted = false;
    vid.volume = 1;
    vid.play().catch(() => {});
    setNeedsUnmuteTap(false);
  }, []);

  const handleClose = () => {
    if (status === "rendering") {
      abortRef.current?.abort();
    }
    onClose();
  };

  return (
    <>
      {/* Hidden In-Viewport 9:16 Capture Stage (iOS Safari safe) */}
      {captureIndex !== null && slideSpecs[captureIndex] && (
        <div
          aria-hidden="true"
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: 0,
            height: 0,
            overflow: "hidden",
            pointerEvents: "none",
            zIndex: -1,
          }}
        >
          <div
            ref={stageRef}
            style={{
              width: `${STAGE_WIDTH}px`,
              height: `${STAGE_HEIGHT}px`,
              overflow: "hidden",
              position: "relative",
              backgroundColor: slideSpecs[captureIndex].bgColor || "#06060a",
            }}
          >
            {slideSpecs[captureIndex].render()}
          </div>
        </div>
      )}

      {/* Modal Sheet Overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={(e) => {
              e.stopPropagation();
              handleClose();
            }}
            className="absolute inset-0 z-[70] bg-black/82 backdrop-blur-xl flex items-center justify-center p-5"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 14 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[330px] rounded-[26px] bg-[#0c0c14]/95 border border-white/15 shadow-[0_30px_90px_rgba(0,0,0,0.9)] p-5 flex flex-col gap-4"
            >
              {/* Header */}
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-mono text-[10px] tracking-[0.22em] uppercase text-white/45">
                    {status === "ready" && videoResult
                      ? `${Math.round(videoResult.durationSec)}S · ${videoResult.extension.toUpperCase()}`
                      : "STORY VIDEO"}
                  </p>
                  <h3 className="font-display font-bold text-base text-white mt-0.5">
                    {status === "ready"
                      ? "Ready to share"
                      : status === "error"
                      ? "Could not render"
                      : "Creating your video"}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={handleClose}
                  aria-label="Close video modal"
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/18 flex items-center justify-center text-white/80 hover:text-white transition-colors cursor-pointer"
                >
                  <IoClose size={16} />
                </button>
              </div>

              {/* Body */}
              {status === "rendering" && (
                <div className="py-8 flex flex-col items-center text-center gap-4">
                  <div className="relative w-16 h-16 flex items-center justify-center">
                    <div className="absolute inset-0 rounded-full border-2 border-white/10" />
                    <div className="absolute inset-0 rounded-full border-2 border-[#b8c4ff] border-t-transparent animate-spin" />
                    <IoFilmOutline size={22} className="text-white/90" />
                  </div>
                  <div className="w-full space-y-2">
                    <p className="text-xs font-medium text-white/85">{progress.detail}</p>
                    <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#7c4dff] via-[#b8c4ff] to-[#2eff8a] transition-[width] duration-200"
                        style={{ width: `${Math.max(4, progress.percent)}%` }}
                      />
                    </div>
                    <p className="font-mono text-[10px] text-white/40">
                      100% on-device · with sound effects
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleClose}
                    className="mt-1 font-mono text-[10px] tracking-[0.18em] uppercase text-white/50 hover:text-white transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              )}

              {status === "error" && (
                <div className="py-6 flex flex-col items-center text-center gap-4">
                  <p className="text-xs text-white/70 leading-relaxed">
                    {errorMsg || "Something went wrong while creating the video."}
                  </p>
                  <button
                    type="button"
                    onClick={buildVideo}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white text-[#06060a] font-semibold text-xs cursor-pointer hover:scale-[1.03] transition-transform"
                  >
                    <IoRefresh size={14} /> Try again
                  </button>
                </div>
              )}

              {status === "ready" && videoUrl && (
                <>
                  {/* Playable 9:16 Video Preview */}
                  <div className="relative w-full max-w-[215px] mx-auto aspect-[9/16] rounded-[18px] overflow-hidden border border-white/15 bg-black shadow-[0_18px_50px_rgba(0,0,0,0.75)]">
                    <video
                      ref={videoPreviewRef}
                      src={videoUrl}
                      controls
                      playsInline
                      loop
                      onVolumeChange={(e) => {
                        const v = e.currentTarget;
                        if (!v.muted && v.volume > 0) setNeedsUnmuteTap(false);
                      }}
                      className="w-full h-full object-cover"
                    />
                    {needsUnmuteTap && (
                      <button
                        type="button"
                        onClick={handleEnablePreviewSound}
                        className="absolute top-3 left-1/2 -translate-x-1/2 z-10 px-3 py-1.5 rounded-full bg-black/75 border border-white/25 backdrop-blur-md text-[11px] font-medium text-white inline-flex items-center gap-1.5 shadow-lg hover:bg-black/90 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <IoVolumeHigh size={13} className="text-[#2eff8a]" />
                        Tap for sound
                      </button>
                    )}
                  </div>

                  {/* Fresh-Gesture Share & Save Buttons */}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleShare}
                      disabled={isSharing}
                      className="flex-1 py-3 px-4 rounded-full bg-white text-[#06060a] font-semibold text-xs sm:text-sm flex items-center justify-center gap-1.5 hover:scale-[1.02] active:scale-[0.98] transition-transform shadow-[0_10px_28px_rgba(255,255,255,0.2)] cursor-pointer disabled:opacity-70"
                    >
                      <HiShare size={15} />
                      {isSharing ? "Opening..." : "Share video"}
                    </button>
                    <button
                      type="button"
                      onClick={handleDownload}
                      aria-label="Save video"
                      title="Save video"
                      className="w-11 h-11 rounded-full bg-white/10 hover:bg-white/18 border border-white/15 text-white flex items-center justify-center transition-colors cursor-pointer flex-shrink-0"
                    >
                      <IoDownloadOutline size={18} />
                    </button>
                  </div>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
