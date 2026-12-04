"use client";

import React from "react";
import { motion } from "framer-motion";
import { ChatData } from "@/types/chat";
import { StoryCardShell } from "../v6/StoryCardShell";
import { formatDate } from "@/utils/parser";

interface NoTalkProps {
  drawData: ChatData;
  forPDF?: boolean;
}

/**
 * Slide 08 — Longest Silence / Days of Static (Direct homage to Reference 2, Card 4).
 * Moody 35mm rain-streaked window photograph with deep slate-teal vignette
 * and mint-sage editorial headline ("73 days of static").
 */
const NoTalk: React.FC<NoTalkProps> = ({ drawData, forPDF = false }) => {
  const gapLength = drawData.longest_gap?.length || 0;
  const startDate = formatDate(drawData.longest_gap?.start_date);
  const endDate = formatDate(drawData.longest_gap?.end_date);
  const hasGap = gapLength > 0;

  return (
    <StoryCardShell
      bgColor={hasGap ? "#0b1f25" : "#111f1a"}
      forPDF={forPDF}
      grainOpacity={0.11}
    >
      {/* Full-Bleed 35mm Editorial Photograph with subtle slow drift */}
      <motion.div
        initial={forPDF ? false : { scale: 1.07 }}
        animate={{ scale: 1 }}
        transition={{ duration: 6, ease: "easeOut" }}
        className="absolute inset-0 z-0"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={
            hasGap
              ? "/assets/v6/place-rainy-window.jpg"
              : "/assets/v6/place-morning-cafe.jpg"
          }
          alt={hasGap ? "Rainy night window" : "Sunlit morning cafe"}
          className="w-full h-full object-cover"
        />
      </motion.div>

      {/* Atmospheric Dark Slate-Teal Vignette Top & Bottom */}
      <div
        aria-hidden="true"
        className="absolute inset-0 z-10"
        style={{
          background: hasGap
            ? "linear-gradient(180deg, rgba(11,34,41,0.94) 0%, rgba(11,34,41,0.52) 30%, rgba(9,24,30,0.08) 54%, rgba(9,24,30,0.88) 84%, rgba(8,20,25,0.97) 100%)"
            : "linear-gradient(180deg, rgba(16,32,26,0.92) 0%, rgba(16,32,26,0.4) 32%, rgba(12,24,20,0.1) 55%, rgba(10,18,15,0.94) 86%, rgba(10,18,15,0.98) 100%)",
        }}
      />

      {/* Editorial Content */}
      <div className="relative z-20 flex-1 flex flex-col items-center justify-between pt-24 pb-28 px-6 text-center">
        {hasGap ? (
          <>
            <motion.div
              initial={forPDF ? false : { opacity: 0, y: -14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <p className="font-mono text-[10px] tracking-[0.24em] uppercase text-[#b8f2d0]/70 mb-2">
                LONGEST SILENCE
              </p>
              <h2 className="font-display font-bold text-3xl sm:text-[34px] leading-[1.08] tracking-tight text-[#b8f2d0]">
                {gapLength} {gapLength === 1 ? "day" : "days"}
                <br />
                of static
              </h2>
              {startDate && endDate && (
                <p className="font-mono text-xs text-[#b8f2d0]/80 mt-3 tracking-wide">
                  {startDate} – {endDate}
                </p>
              )}
            </motion.div>

            <motion.p
              initial={forPDF ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.45, duration: 0.55 }}
              className="text-xs sm:text-sm text-white/80 max-w-[260px] leading-relaxed"
            >
              {gapLength < 5
                ? "Even the closest chats need a breather."
                : "Quiet stretches only make the comeback louder."}
            </motion.p>
          </>
        ) : (
          <>
            <motion.div
              initial={forPDF ? false : { opacity: 0, y: -14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <p className="font-mono text-[10px] tracking-[0.24em] uppercase text-[#bbf7d0]/75 mb-2">
                UNBROKEN SIGNAL
              </p>
              <h2 className="font-display font-bold text-3xl sm:text-[34px] leading-[1.08] tracking-tight text-[#bbf7d0]">
                Zero days
                <br />
                of static
              </h2>
              <p className="font-mono text-xs text-[#bbf7d0]/80 mt-3 tracking-wide">
                365 / 365 · Not a single day missed
              </p>
            </motion.div>

            <motion.p
              initial={forPDF ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.45, duration: 0.55 }}
              className="text-xs sm:text-sm text-white/85 max-w-[260px] leading-relaxed"
            >
              {drawData.group
                ? "This group chat literally never sleeps."
                : "Inseparable from January to December."}
            </motion.p>
          </>
        )}
      </div>
    </StoryCardShell>
  );
};

export default NoTalk;
