"use client";

import React, { useCallback, useRef, useState } from "react";
import { motion } from "framer-motion";
import { HiShare } from "react-icons/hi";
import { FaTwitter, FaInstagram, FaCoffee } from "react-icons/fa";
import { IoFilmOutline, IoRefresh, IoSparkles } from "react-icons/io5";
import { ChatData } from "@/types/chat";
import { StoryCardShell } from "../v6/StoryCardShell";
import {
  SUMMARY_THEMES,
  SummaryPoster,
  SummaryThemeId,
} from "../v6/SummaryPoster";
import { VideoExportModal } from "../v6/VideoExportModal";
import SupportersModal from "../SupportersModal";
import { BMC_TOKEN } from "@/lib/constants";
import { BMCSupporterData, BMCSubscriptionData, Supporter } from "@/types/supporters";
import { sendEvent } from "@/lib/analytics";
import { exportNodeToPngBlob } from "@/utils/exportPng";
import { createUnlockedAudioContext } from "@/utils/exportStoryVideo";

interface ThankCardProps {
  drawData: ChatData;
  isDemo?: boolean;
  onUnwrapAnother?: () => void;
  onPop?: () => void;
  onNotify?: (msg: string) => void;
  onVideoModalChange?: (open: boolean) => void;
}

/**
 * Slide 13 — Spotify-Wrapped-Style Shareable Summary Finale.
 * Displays a crisp, theme-switchable 9:16 Summary Poster that exports cleanly as a PNG,
 * with tactile theme swatches and quiet support/social actions underneath.
 */
const ThankCard: React.FC<ThankCardProps> = ({
  drawData,
  isDemo = false,
  onUnwrapAnother,
  onPop,
  onNotify,
  onVideoModalChange,
}) => {
  const [themeId, setThemeId] = useState<SummaryThemeId>("thermal");
  const [isExporting, setIsExporting] = useState(false);
  const [showVideoModal, setShowVideoModal] = useState(false);
  const [showSupporters, setShowSupporters] = useState(false);
  const [supporters, setSupporters] = useState<Supporter[]>([]);
  const [loadingSupporters, setLoadingSupporters] = useState(false);

  const exportPosterRef = useRef<HTMLDivElement>(null);
  const unlockedAudioCtxRef = useRef<AudioContext | null>(null);

  const handleOpenVideoModal = useCallback(() => {
    if (!unlockedAudioCtxRef.current || unlockedAudioCtxRef.current.state === "closed") {
      unlockedAudioCtxRef.current = createUnlockedAudioContext();
    } else if (unlockedAudioCtxRef.current.state === "suspended") {
      unlockedAudioCtxRef.current.resume().catch(() => {});
    }
    onPop?.();
    onVideoModalChange?.(true);
    setShowVideoModal(true);
  }, [onPop, onVideoModalChange]);

  const handleCloseVideoModal = useCallback(() => {
    setShowVideoModal(false);
    onVideoModalChange?.(false);
  }, [onVideoModalChange]);

  const activeTheme =
    SUMMARY_THEMES.find((t) => t.id === themeId) || SUMMARY_THEMES[0];

  const handleSharePNG = useCallback(async () => {
    if (!exportPosterRef.current || isExporting) return;
    setIsExporting(true);

    try {
      const blob = await exportNodeToPngBlob(exportPosterRef.current, {
        pixelRatio: 3,
        width: 360,
        height: 540,
        backgroundColor: activeTheme.bg,
      });

      if (!blob) throw new Error("Could not generate summary image");

      const memberSlug = (drawData.members || ["chat"])
        .slice(0, 2)
        .join("-")
        .replace(/[^a-zA-Z0-9-]/g, "");
      const filename = `whatsapp-wrapped-${memberSlug || "summary"}-2026.png`;
      const file = new File([blob], filename, { type: "image/png" });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: "WhatsApp Wrapped 2026 | OurChatStory",
          text: "Check out our 2026 #WhatsAppWrapped made with OurChatStory.co!",
          files: [file],
        });
      } else {
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        onNotify?.("Saved summary");
      }

      sendEvent("summary_png_share", {
        theme: themeId,
        members_count: drawData.members?.length ?? 0,
        is_group: drawData.group,
      });
    } catch (err) {
      console.error("Error sharing summary:", err);
      onNotify?.("Could not share summary");
    } finally {
      setIsExporting(false);
    }
  }, [
    activeTheme.bg,
    drawData.group,
    drawData.members,
    isExporting,
    onNotify,
    themeId,
  ]);

  const fetchSupporters = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (supporters.length > 0) {
      setShowSupporters(true);
      return;
    }

    setLoadingSupporters(true);
    try {
      const headers = { Authorization: `Bearer ${BMC_TOKEN}` };
      const [supportersRes, subscriptionsRes] = await Promise.all([
        fetch("https://developers.buymeacoffee.com/api/v1/supporters", { headers }),
        fetch("https://developers.buymeacoffee.com/api/v1/subscriptions?status=active", {
          headers,
        }),
      ]);
      const supportersData = await supportersRes.json();
      const subscriptionsData = await subscriptionsRes.json();

      const mappedSupporters = (supportersData.data || []).map((s: BMCSupporterData) => ({
        supporter_name: s.supporter_name || s.payer_name || "Anonymous",
        support_coffees: s.support_coffees,
        support_note: s.support_note,
        support_amount: (parseFloat(s.support_coffee_price || "5") || 5) * s.support_coffees,
      }));

      const mappedSubscriptions = (subscriptionsData.data || []).map(
        (s: BMCSubscriptionData) => ({
          supporter_name: s.payer_name || "Anonymous",
          support_coffees: s.subscription_coffee_num,
          support_note: s.subscription_message,
          support_amount:
            (parseFloat(s.subscription_coffee_price || "5") || 5) *
            s.subscription_coffee_num,
        })
      );

      const allSupporters = [...mappedSupporters, ...mappedSubscriptions];
      if (allSupporters.length > 0) setSupporters(allSupporters);
    } catch (error) {
      console.error("Error fetching supporters:", error);
    } finally {
      setLoadingSupporters(false);
      setShowSupporters(true);
    }
  };

  return (
    <StoryCardShell bgColor="#06060a" hideWatermark>
      {/* Subtle Ambient Backdrop Matching Selected Theme */}
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-30 transition-all duration-500"
        style={activeTheme.backdropStyle}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-[#06060a]/80 via-[#06060a]/72 to-[#06060a]/96"
      />

      <div
        className="relative z-10 flex-1 flex flex-col items-center justify-center pt-14 pb-6 px-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-full flex-1 max-h-[600px] flex flex-col items-center justify-between gap-3.5">
          {/* Interactive Shareable Summary Poster Preview */}
          <motion.div
            key={themeId}
            initial={{ opacity: 0.75, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-[300px] aspect-[2/3] max-h-[385px] rounded-[22px] shadow-[0_24px_60px_rgba(0,0,0,0.75)] border border-white/15 overflow-hidden"
          >
            <SummaryPoster drawData={drawData} theme={activeTheme} compact />
          </motion.div>

          {/* Spotify-Style Theme Switcher Dots */}
          <div className="flex items-center gap-3">
            {SUMMARY_THEMES.map((t) => {
              const selected = t.id === themeId;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setThemeId(t.id);
                    onPop?.();
                  }}
                  aria-label={`${t.label} theme`}
                  title={t.label}
                  className={`w-6 h-6 rounded-full p-[2px] transition-transform cursor-pointer ${
                    selected
                      ? "scale-115 ring-2 ring-white ring-offset-2 ring-offset-[#06060a]"
                      : "opacity-70 hover:opacity-100 hover:scale-105"
                  }`}
                >
                  <span
                    className="block w-full h-full rounded-full"
                    style={{ background: t.swatch }}
                  />
                </button>
              );
            })}
          </div>

          {/* Primary Share / Video / Demo CTAs */}
          <div className="w-full max-w-[310px] flex flex-col gap-2">
            {isDemo && onUnwrapAnother ? (
              <>
                <button
                  type="button"
                  onClick={onUnwrapAnother}
                  className="w-full py-2.5 px-4 rounded-full bg-white text-[#06060a] font-semibold text-xs sm:text-sm flex items-center justify-center gap-1.5 hover:scale-[1.02] active:scale-[0.98] transition-transform shadow-[0_10px_28px_rgba(255,255,255,0.2)] cursor-pointer"
                >
                  <IoSparkles size={14} className="text-[#7c4dff]" />
                  Make your own
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSharePNG}
                    disabled={isExporting}
                    className="flex-1 py-2.5 px-3 rounded-full bg-white/10 hover:bg-white/16 border border-white/15 text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60"
                  >
                    <HiShare size={13} />
                    {isExporting ? "..." : "Share card"}
                  </button>
                  <button
                    type="button"
                    onClick={handleOpenVideoModal}
                    className="flex-1 py-2.5 px-3 rounded-full bg-white/10 hover:bg-white/16 border border-white/15 text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <IoFilmOutline size={14} className="text-[#b8c4ff]" />
                    Share video
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleSharePNG}
                  disabled={isExporting}
                  className="flex-1 py-3 px-3.5 rounded-full bg-white text-[#06060a] font-semibold text-xs sm:text-sm flex items-center justify-center gap-1.5 hover:scale-[1.02] active:scale-[0.98] transition-transform shadow-[0_10px_28px_rgba(255,255,255,0.2)] cursor-pointer disabled:opacity-70 whitespace-nowrap"
                >
                  {isExporting ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-[#06060a] border-t-transparent rounded-full animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <HiShare size={14} />
                      Share card
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleOpenVideoModal}
                  className="flex-1 py-3 px-3.5 rounded-full bg-white/12 hover:bg-white/18 border border-white/20 text-white font-semibold text-xs sm:text-sm flex items-center justify-center gap-1.5 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
                >
                  <IoFilmOutline size={15} className="text-[#b8c4ff]" />
                  Share video
                </button>
                {onUnwrapAnother && (
                  <button
                    type="button"
                    onClick={onUnwrapAnother}
                    aria-label="Unwrap another chat"
                    title="Unwrap another chat"
                    className="w-11 h-11 rounded-full bg-white/10 hover:bg-white/16 border border-white/15 text-white flex items-center justify-center transition-colors cursor-pointer flex-shrink-0"
                  >
                    <IoRefresh size={16} />
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Quiet Support + Social Strip */}
          <div className="flex items-center gap-3 text-[11px] text-white/65">
            <a
              href="https://www.buymeacoffee.com/whatsappwrapped"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 hover:text-[#ffdd00] transition-colors"
            >
              <FaCoffee size={11} /> Support
            </a>
            <span className="text-white/25">·</span>
            <button
              type="button"
              onClick={fetchSupporters}
              disabled={loadingSupporters}
              className="hover:text-white transition-colors cursor-pointer disabled:opacity-50"
            >
              {loadingSupporters ? "Loading..." : "Supporters"}
            </button>
            <span className="text-white/25">·</span>
            <a
              href="https://twitter.com/ourchatstory"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Twitter"
              className="hover:text-white transition-colors"
            >
              <FaTwitter size={12} />
            </a>
            <a
              href="https://www.instagram.com/ourchatstory.co/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="hover:text-white transition-colors"
            >
              <FaInstagram size={12} />
            </a>
          </div>
        </div>
      </div>

      {/* In-Viewport Hidden Full-Resolution (360x540 @ 3x = 1080x1620) Export Node
          Kept inside viewport bounds (zero-size overflow clip) so iOS Safari decodes & paints all graphics */}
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
          ref={exportPosterRef}
          style={{
            width: "360px",
            height: "540px",
            overflow: "hidden",
            backgroundColor: activeTheme.bg,
          }}
        >
          <SummaryPoster drawData={drawData} theme={activeTheme} />
        </div>
      </div>

      <VideoExportModal
        isOpen={showVideoModal}
        onClose={handleCloseVideoModal}
        drawData={drawData}
        theme={activeTheme}
        unlockedAudioCtx={unlockedAudioCtxRef.current}
        onNotify={onNotify}
      />

      <SupportersModal
        isOpen={showSupporters}
        onClose={() => setShowSupporters(false)}
        supporters={supporters}
        loading={loadingSupporters}
      />
    </StoryCardShell>
  );
};

export default ThankCard;
