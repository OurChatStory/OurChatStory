"use client";

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { IoEyeOffOutline, IoEyeOutline } from "react-icons/io5";
import { ChatData } from "@/types/chat";
import { StoryCardShell } from "../v6/StoryCardShell";
import { formatCompactNumber, formatShortMonthDay } from "@/utils/parser";

interface PeakDayStoryProps {
  drawData: ChatData;
  forPDF?: boolean;
}

const SPEAKER_TINTS = ["#b8c4ff", "#2eff8a", "#ffb88c", "#d5b8ff"];

/**
 * The Day Everything Happened — single busiest calendar date of the year
 * paired with a 35mm screenplay dialogue excerpt from its most intense burst.
 */
const PeakDayStory: React.FC<PeakDayStoryProps> = ({ drawData, forPDF = false }) => {
  const [isBlurred, setIsBlurred] = useState(false);

  const story = drawData.peak_day_story;
  const dateStr = story?.date || drawData.most_active_date;
  const { month, day } = formatShortMonthDay(dateStr);
  const count = story?.count || 0;
  const clueWords = (story?.top_words || []).slice(0, 3);
  const snippet = useMemo(() => (story?.snippet || []).slice(0, 4), [story?.snippet]);
  const hasSnippet = snippet.length > 0;

  const speakerColors = useMemo(() => {
    const map = new Map<string, string>();
    let idx = 0;
    for (const line of snippet) {
      if (!map.has(line.sender)) {
        map.set(line.sender, SPEAKER_TINTS[idx % SPEAKER_TINTS.length]);
        idx += 1;
      }
    }
    return map;
  }, [snippet]);

  const burstCaption = useMemo(() => {
    if (!story?.burst_count || !story?.burst_minutes) return null;
    const minLabel = story.burst_minutes === 1 ? "minute" : "minutes";
    return `${story.burst_count} texts in ${story.burst_minutes} ${minLabel}`;
  }, [story?.burst_count, story?.burst_minutes]);

  return (
    <StoryCardShell bgColor="#07070b" forPDF={forPDF}>
      {/* Subtle Crimson-Violet Cinema Vignette */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 ${forPDF ? "" : "animate-aura-pulse"}`}
        style={{
          background:
            "radial-gradient(ellipse 80% 44% at 50% 34%, rgba(255,77,77,0.28) 0%, rgba(124,77,255,0.22) 48%, transparent 80%)",
          filter: "blur(24px)",
        }}
      />

      <div className="relative z-10 flex-1 flex flex-col justify-center pt-14 pb-20 px-7">
        <div className="w-full flex-1 max-h-[530px] flex flex-col justify-between">
          {/* Top Header: Eyebrow + Editorial Calendar Date */}
          <motion.div
            initial={forPDF ? false : { opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center"
          >
            <p className="font-mono text-[10px] tracking-[0.26em] uppercase text-white/50">
              THE DAY EVERYTHING HAPPENED
            </p>
            <div
              className={`font-condensed uppercase leading-[0.86] tracking-[-0.02em] text-white mt-3 ${
                hasSnippet ? "text-[66px]" : "text-[92px]"
              }`}
              style={{
                textShadow:
                  "0 0 28px rgba(255,255,255,0.24), 0 0 56px rgba(255,77,77,0.34)",
              }}
            >
              {month} {day}
            </div>
            {count > 0 && (
              <p className="font-sans text-sm text-white/65 mt-2">
                {formatCompactNumber(count)} messages in one day
              </p>
            )}
          </motion.div>

          {/* Center: 35mm Screenplay Excerpt from Peak Burst */}
          {hasSnippet ? (
            <motion.div
              initial={forPDF ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.14 }}
              className="w-full"
            >
              {/* Timestamp + Privacy Blur Toggle */}
              <div className="flex items-center justify-between mb-2.5">
                <span className="font-mono text-[10px] tracking-[0.22em] uppercase text-white/45">
                  {story?.burst_time || "PEAK MOMENT"}
                </span>
                <button
                  type="button"
                  data-no-export="true"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsBlurred((prev) => !prev);
                  }}
                  aria-label={isBlurred ? "Show message text" : "Blur message text"}
                  className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.16em] uppercase text-white/45 hover:text-white/85 transition-colors cursor-pointer py-1 px-2 -mr-2 rounded-full"
                >
                  {isBlurred ? <IoEyeOutline size={13} /> : <IoEyeOffOutline size={13} />}
                  <span>{isBlurred ? "Show" : "Hide"}</span>
                </button>
              </div>

              <div
                aria-hidden="true"
                className="h-px w-full bg-gradient-to-r from-white/22 via-white/10 to-transparent mb-4"
              />

              {/* Dialogue Lines */}
              <div className="border-l border-white/14 pl-4 space-y-3.5 text-left">
                {snippet.map((line, idx) => {
                  const tint = speakerColors.get(line.sender) || "#b8c4ff";
                  const firstName = line.sender.split(" ")[0];
                  return (
                    <motion.div
                      key={`${idx}-${line.sender}`}
                      initial={forPDF ? false : { opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.22 + idx * 0.12, duration: 0.4 }}
                    >
                      <div
                        className="font-mono text-[9.5px] font-semibold tracking-[0.2em] uppercase"
                        style={{ color: tint }}
                      >
                        {firstName}
                      </div>
                      <p
                        className={`font-sans text-[14.5px] leading-[1.38] text-white/92 mt-0.5 transition-[filter,opacity] duration-300 ${
                          isBlurred ? "blur-[6px] opacity-55 select-none" : ""
                        }`}
                      >
                        {line.text}
                      </p>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          ) : (
            <motion.div
              initial={forPDF ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.5 }}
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
          )}

          {/* Bottom Quiet Burst Stamp */}
          <motion.p
            initial={forPDF ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6, duration: 0.5 }}
            className="font-mono text-[10px] tracking-[0.22em] uppercase text-white/45 text-center"
          >
            {burstCaption || "Remember what happened that day?"}
          </motion.p>
        </div>
      </div>
    </StoryCardShell>
  );
};

export default PeakDayStory;
