"use client";

import React from "react";
import { motion } from "framer-motion";
import { ChatData } from "@/types/chat";
import { StoryCardShell } from "../v6/StoryCardShell";
import { formatReplySpeed } from "@/utils/parser";

interface ReplyDuelProps {
  drawData: ChatData;
  forPDF?: boolean;
}

/**
 * Reply Speed Duel & Longest Uninterrupted Double-Text Streak.
 * Unboxed editorial poster with balanced golden-ratio spacing.
 */
const ReplyDuel: React.FC<ReplyDuelProps> = ({ drawData, forPDF = false }) => {
  const style = drawData.reply_and_style;
  const replyTimes = style?.reply_times || [];
  const fastest = replyTimes[0];
  const second = replyTimes[1];
  const monologue = style?.longest_monologue;
  const isOneOnOne = !drawData.group && replyTimes.length >= 2;

  const fastFmt = fastest ? formatReplySpeed(fastest.median_seconds) : { value: "1", unit: "min" };
  const slowFmt = second ? formatReplySpeed(second.median_seconds) : { value: "5", unit: "min" };

  return (
    <StoryCardShell bgColor="#07070c" forPDF={forPDF}>
      {/* Subtle Dual Cool/Warm Studio Halo */}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 26% 38%, rgba(46,255,138,0.18), transparent 52%), radial-gradient(circle at 76% 64%, rgba(124,77,255,0.24), transparent 54%)",
        }}
      />

      <div className="relative z-10 flex-1 flex flex-col justify-center pt-14 pb-20 px-7">
        <div className="w-full flex-1 max-h-[510px] flex flex-col justify-between">
          {/* Top Header */}
          <motion.div
            initial={forPDF ? false : { opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center"
          >
            <p className="font-mono text-[10px] tracking-[0.26em] uppercase text-white/50">
              REPLY SPEED
            </p>
            <h2 className="font-display font-bold text-2xl text-white mt-2 leading-tight">
              {fastest ? `${fastest.member.split(" ")[0]} replies fastest` : "Reply speed"}
            </h2>
          </motion.div>

          {/* Middle: 1:1 Side-by-Side Speed Duel OR Group Top 3 Fastest */}
          {isOneOnOne && fastest && second ? (
            <motion.div
              initial={forPDF ? false : { opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
              className="grid grid-cols-2 items-center text-center relative py-2"
            >
              {/* Subtle vertical divider */}
              <div
                aria-hidden="true"
                className="absolute top-3 bottom-3 left-1/2 w-px bg-gradient-to-b from-transparent via-white/18 to-transparent"
              />

              <div className="pr-3">
                <div className="flex items-baseline justify-center gap-1">
                  <span
                    className="font-condensed text-[68px] leading-[0.86] text-white"
                    style={{ textShadow: "0 0 28px rgba(46,255,138,0.35)" }}
                  >
                    {fastFmt.value}
                  </span>
                  <span className="font-mono text-xs text-[#2eff8a] font-semibold">
                    {fastFmt.unit}
                  </span>
                </div>
                <p className="font-sans text-sm font-semibold text-white/90 mt-2 truncate">
                  {fastest.member.split(" ")[0]}
                </p>
                <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-white/40 mt-0.5">
                  MEDIAN
                </p>
              </div>

              <div className="pl-3">
                <div className="flex items-baseline justify-center gap-1">
                  <span className="font-condensed text-[68px] leading-[0.86] text-white/75">
                    {slowFmt.value}
                  </span>
                  <span className="font-mono text-xs text-white/45 font-semibold">
                    {slowFmt.unit}
                  </span>
                </div>
                <p className="font-sans text-sm font-semibold text-white/75 mt-2 truncate">
                  {second.member.split(" ")[0]}
                </p>
                <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-white/40 mt-0.5">
                  MEDIAN
                </p>
              </div>
            </motion.div>
          ) : (
            <div className="flex flex-col">
              {replyTimes.slice(0, 3).map((entry, idx) => {
                const fmt = formatReplySpeed(entry.median_seconds);
                return (
                  <motion.div
                    key={entry.member}
                    initial={forPDF ? false : { opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.12 + idx * 0.08 }}
                    className="py-3 flex items-baseline justify-between relative"
                  >
                    {idx > 0 && (
                      <div
                        aria-hidden="true"
                        className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-white/15 via-white/8 to-transparent"
                      />
                    )}
                    <span className="font-display font-semibold text-base text-white truncate pr-3">
                      {entry.member.split(" ")[0]}
                    </span>
                    <span className="font-condensed text-3xl text-white flex-shrink-0">
                      {fmt.value}
                      <span className="font-mono text-xs text-white/50 ml-1">
                        {fmt.unit}
                      </span>
                    </span>
                  </motion.div>
                );
              })}
            </div>
          )}

          {/* Bottom: Longest Uninterrupted Double-Text Monologue */}
          {monologue && monologue.count >= 2 && (
            <motion.div
              initial={forPDF ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35, duration: 0.55 }}
              className="pt-5 relative text-center"
            >
              <div
                aria-hidden="true"
                className="absolute top-0 left-6 right-6 h-px bg-gradient-to-r from-transparent via-white/18 to-transparent"
              />
              <p className="font-mono text-[9.5px] tracking-[0.24em] uppercase text-white/45">
                LONGEST MONOLOGUE
              </p>
              <p className="text-sm sm:text-base text-white/85 mt-2 leading-relaxed">
                <span className="font-semibold text-white">
                  {monologue.member.split(" ")[0]}
                </span>{" "}
                once sent{" "}
                <span className="font-display font-bold text-[#b8c4ff]">
                  {monologue.count} texts in a row
                </span>{" "}
                without waiting.
              </p>
            </motion.div>
          )}
        </div>
      </div>
    </StoryCardShell>
  );
};

export default ReplyDuel;
