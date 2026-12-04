"use client";

import React from "react";
import { motion } from "framer-motion";
import { ChatData } from "@/types/chat";
import { StoryCardShell } from "../v6/StoryCardShell";
import { formatCompactNumber, formatShortMonthDay } from "@/utils/parser";

interface PeakDayStoryProps {
  drawData: ChatData;
}

/**
 * The Day Everything Happened — single busiest calendar date of the year
 * paired with the top 3 clue words from that exact day.
 */
const PeakDayStory: React.FC<PeakDayStoryProps> = ({ drawData }) => {
  const story = drawData.peak_day_story;
  const dateStr = story?.date || drawData.most_active_date;
  const { month, day } = formatShortMonthDay(dateStr);
  const count = story?.count || 0;
  const clueWords = (story?.top_words || []).slice(0, 3);

  return (
    <StoryCardShell bgColor="#07070b">
      {/* Dramatic Crimson-Violet Thermal Spotlight */}
      <div
        aria-hidden="true"
        className="absolute inset-0 animate-aura-pulse"
        style={{
          background:
            "radial-gradient(ellipse 78% 46% at 50% 48%, rgba(255,77,77,0.34) 0%, rgba(124,77,255,0.24) 44%, transparent 78%)",
          filter: "blur(24px)",
        }}
      />

      <div className="relative z-10 flex-1 flex flex-col items-center justify-center pt-14 pb-20 px-7 text-center">
        <div className="w-full flex-1 max-h-[500px] flex flex-col items-center justify-between">
          {/* Top Eyebrow */}
          <motion.p
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="font-mono text-[10px] tracking-[0.26em] uppercase text-white/55"
          >
            THE DAY EVERYTHING HAPPENED
          </motion.p>

          {/* Giant Editorial Calendar Date */}
          <motion.div
            initial={{ scale: 0.88, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-center"
          >
            <span
              className="font-condensed uppercase text-[92px] leading-[0.84] tracking-[-0.02em] text-white"
              style={{
                textShadow:
                  "0 0 32px rgba(255,255,255,0.28), 0 0 65px rgba(255,77,77,0.38)",
              }}
            >
              {month} {day}
            </span>
            {count > 0 && (
              <p className="font-display font-medium text-base text-white/85 mt-4">
                {formatCompactNumber(count)} messages in one day
              </p>
            )}
          </motion.div>

          {/* Bottom Mystery Clue Words from That Exact Day */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.38, duration: 0.55 }}
            className="flex flex-col items-center gap-3"
          >
            {clueWords.length > 0 && (
              <div className="flex flex-wrap items-center justify-center gap-2">
                {clueWords.map((word) => (
                  <span
                    key={word}
                    className="px-3.5 py-1 rounded-full bg-white/[0.07] border border-white/14 font-mono text-xs text-white/90"
                  >
                    &ldquo;{word}&rdquo;
                  </span>
                ))}
              </div>
            )}
            <p className="text-xs sm:text-sm text-white/60">
              Remember what happened that day?
            </p>
          </motion.div>
        </div>
      </div>
    </StoryCardShell>
  );
};

export default PeakDayStory;
