"use client";

import React from "react";
import { motion } from "framer-motion";
import CountUp from "react-countup";
import { ChatData } from "@/types/chat";
import { StoryCardShell } from "../v6/StoryCardShell";
import { formatCompactNumber, formatTopPercent } from "@/utils/parser";

interface TotalChatProps {
  drawData: ChatData;
  forPDF?: boolean;
}

/**
 * Slide 02 — Total Messages.
 * Minimalist artistic poster: deep obsidian void + radiant thermal bloom behind
 * monumental condensed typography. Zero boxes, zero rings.
 */
const TotalChat: React.FC<TotalChatProps> = ({ drawData, forPDF = false }) => {
  const total = drawData.total_no_of_chats || 0;
  const topPercentStr = formatTopPercent(drawData.top_percent);
  const digits = String(total).length;
  const numberSize =
    digits >= 6
      ? "text-[74px]"
      : digits >= 5
      ? "text-[88px]"
      : digits >= 4
      ? "text-[106px]"
      : "text-[132px]";

  return (
    <StoryCardShell bgColor="#07070b" forPDF={forPDF}>
      {/* Sculpted Thermal Heat Bloom behind the number */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 ${forPDF ? "" : "animate-aura-pulse"}`}
        style={{
          background:
            "radial-gradient(ellipse 78% 42% at 50% 48%, rgba(255,94,87,0.42) 0%, rgba(46,255,138,0.24) 36%, rgba(76,141,255,0.22) 60%, rgba(124,77,255,0.14) 76%, transparent 92%)",
          filter: "blur(26px)",
        }}
      />

      <div className="relative z-10 flex-1 flex flex-col items-center justify-center pt-14 pb-20 px-7 text-center">
        <div className="w-full flex-1 max-h-[480px] flex flex-col items-center justify-between">
        {/* Quiet top label */}
        <motion.p
          initial={forPDF ? false : { opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="font-mono text-[10px] tracking-[0.28em] uppercase text-white/55"
        >
          TOTAL MESSAGES
        </motion.p>

        {/* Monumental Typographic Centerpiece */}
        <motion.div
          initial={forPDF ? false : { scale: 0.86, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.75, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col items-center"
        >
          <span
            className={`font-condensed leading-[0.86] tracking-[-0.02em] text-white ${numberSize}`}
            style={{
              textShadow:
                "0 0 32px rgba(255,255,255,0.32), 0 0 70px rgba(76,141,255,0.45)",
            }}
          >
            {forPDF ? (
              formatCompactNumber(total)
            ) : (
              <CountUp end={total} duration={1.7} separator="," />
            )}
          </span>
          <span className="font-display font-medium text-base tracking-wide text-white/80 mt-4">
            messages in 2026
          </span>
        </motion.div>

        {/* Single quiet unboxed line */}
        <motion.p
          initial={forPDF ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45, duration: 0.55 }}
          className="text-sm text-white/75 max-w-[240px] leading-relaxed"
        >
          Top{" "}
          <span className="font-semibold text-white">{topPercentStr}%</span> of
          texters worldwide.
        </motion.p>
        </div>
      </div>
    </StoryCardShell>
  );
};

export default TotalChat;
