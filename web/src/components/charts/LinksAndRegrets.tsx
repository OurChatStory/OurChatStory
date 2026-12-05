"use client";

import React from "react";
import { motion } from "framer-motion";
import { ChatData } from "@/types/chat";
import { StoryCardShell } from "../v6/StoryCardShell";
import { formatCompactNumber } from "@/utils/parser";

interface LinksAndRegretsProps {
  drawData: ChatData;
  forPDF?: boolean;
}

/**
 * The Reel / Link Dealer & Deleted Messages ("Links & Regrets").
 * Dynamically renders only non-zero platform links, media drops, and deleted texts
 * in an uncrowded Swiss typographic poster.
 */
const LinksAndRegrets: React.FC<LinksAndRegretsProps> = ({ drawData, forPDF = false }) => {
  const m = drawData.media_and_regrets;
  const platforms = m?.platforms || {};

  const rows: Array<{ figure: string; label: string; sub?: string }> = [];

  if ((platforms.instagram || 0) > 0) {
    rows.push({
      figure: formatCompactNumber(platforms.instagram || 0),
      label: "Instagram links",
    });
  }
  if ((platforms.youtube || 0) > 0) {
    rows.push({
      figure: formatCompactNumber(platforms.youtube || 0),
      label: "YouTube links",
    });
  }
  if ((platforms.spotify || 0) > 0) {
    rows.push({
      figure: formatCompactNumber(platforms.spotify || 0),
      label: "Spotify tracks",
    });
  }
  if ((platforms.tiktok || 0) > 0) {
    rows.push({
      figure: formatCompactNumber(platforms.tiktok || 0),
      label: "TikToks shared",
    });
  }
  if ((platforms.twitter || 0) > 0) {
    rows.push({
      figure: formatCompactNumber(platforms.twitter || 0),
      label: "X / Twitter links",
    });
  }

  // If links exist from other domains not listed above, show Total Links
  const namedSum =
    (platforms.instagram || 0) +
    (platforms.youtube || 0) +
    (platforms.spotify || 0) +
    (platforms.tiktok || 0) +
    (platforms.twitter || 0);
  if (rows.length === 0 && (m?.total_links || 0) > 0) {
    rows.push({
      figure: formatCompactNumber(m?.total_links || 0),
      label: "Links shared",
      sub: m?.top_link_dealer
        ? `mostly ${m.top_link_dealer.member.split(" ")[0]}`
        : undefined,
    });
  } else if (namedSum > 0 && rows.length < 3 && (m?.total_media || 0) > 0) {
    rows.push({
      figure: formatCompactNumber(m?.total_media || 0),
      label: "Media drops",
      sub: m?.top_media_sender
        ? `mostly ${m.top_media_sender.member.split(" ")[0]}`
        : undefined,
    });
  }

  // Always prioritize Deleted Messages if > 0 (hilarious & exposing!)
  if ((m?.total_deleted || 0) > 0) {
    rows.push({
      figure: formatCompactNumber(m?.total_deleted || 0),
      label: "Deleted texts",
      sub: m?.top_deleter
        ? `${m.top_deleter.member.split(" ")[0]} (${m.top_deleter.count})`
        : undefined,
    });
  }

  // Fallback to media if still fewer than 2 rows
  if (rows.length < 2 && (m?.total_media || 0) > 0 && !rows.some((r) => r.label === "Media drops")) {
    rows.push({
      figure: formatCompactNumber(m?.total_media || 0),
      label: "Media drops",
      sub: m?.top_media_sender
        ? `mostly ${m.top_media_sender.member.split(" ")[0]}`
        : undefined,
    });
  }

  const displayRows = rows.slice(0, 4);

  const headline = m?.top_link_dealer
    ? `${m.top_link_dealer.member.split(" ")[0]} is the link dealer`
    : m?.top_deleter
    ? `${m.top_deleter.member.split(" ")[0]} had second thoughts`
    : m?.top_media_sender
    ? `${m.top_media_sender.member.split(" ")[0]} spammed the media`
    : "Shared & deleted";

  const footerNote = m?.top_deleter
    ? `${m.top_deleter.member.split(" ")[0]} deleted ${m.top_deleter.count} messages before you could read them.`
    : m?.top_link_dealer
    ? `${m.top_link_dealer.member.split(" ")[0]} dropped ${m.top_link_dealer.count} links this year.`
    : "Receipts from your 2026 chat history.";

  return (
    <StoryCardShell bgColor="#07070c" forPDF={forPDF}>
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 80% 22%, rgba(76,141,255,0.22), transparent 52%), radial-gradient(circle at 20% 80%, rgba(124,77,255,0.18), transparent 54%)",
        }}
      />

      <div className="relative z-10 flex-1 flex flex-col justify-center pt-14 pb-20 px-7">
        <div className="w-full flex-1 max-h-[520px] flex flex-col justify-between">
          {/* Header */}
          <motion.div
            initial={forPDF ? false : { opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <p className="font-mono text-[10px] tracking-[0.26em] uppercase text-white/50">
              LINKS &amp; REGRETS
            </p>
            <h2 className="font-display font-bold text-2xl text-white mt-2 leading-tight">
              {headline}
            </h2>
          </motion.div>

          {/* Clean Hairline Rows */}
          <div className="flex flex-col">
            {displayRows.map((row, idx) => (
              <motion.div
                key={row.label}
                initial={forPDF ? false : { opacity: 0, x: -14 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 + idx * 0.09, duration: 0.45 }}
                className="py-4 flex items-baseline justify-between gap-4 relative"
              >
                {idx > 0 && (
                  <div
                    aria-hidden="true"
                    className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-white/18 via-white/10 to-transparent"
                  />
                )}
                <span className="font-condensed text-[50px] leading-[0.86] text-white">
                  {row.figure}
                </span>
                <div className="text-right">
                  <span className="text-sm font-medium text-white/80 block">
                    {row.label}
                  </span>
                  {row.sub && (
                    <span className="font-mono text-[10px] text-white/45 block mt-0.5">
                      {row.sub}
                    </span>
                  )}
                </div>
              </motion.div>
            ))}
          </div>

          {/* Quiet Footer Line */}
          <motion.p
            initial={forPDF ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45, duration: 0.5 }}
            className="text-xs sm:text-sm text-white/65 leading-relaxed"
          >
            {footerNote}
          </motion.p>
        </div>
      </div>
    </StoryCardShell>
  );
};

export default LinksAndRegrets;
