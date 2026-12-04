"use client";

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ChatData } from "@/types/chat";
import { StoryCardShell } from "../v6/StoryCardShell";

interface EmojiChartProps {
  drawData: ChatData;
  forPDF?: boolean;
  onPop?: () => void;
}

/**
 * Slide 10 — Top Emojis.
 * Completely unboxed, spacious poster layout: giant #1 emoji floating over a warm
 * thermal aura, with #2–#5 arranged cleanly underneath.
 */
const EmojiChart: React.FC<EmojiChartProps> = ({ drawData, forPDF = false, onPop }) => {
  const topEmojis = useMemo(() => {
    if (drawData.top_emojis && drawData.top_emojis.length > 0) {
      return drawData.top_emojis;
    }
    if (drawData.most_used_emoji && drawData.most_used_emoji.length > 0) {
      return drawData.most_used_emoji.map((e) => e.emoji);
    }
    return ["✨", "❤️", "😂", "🔥", "😭"];
  }, [drawData.top_emojis, drawData.most_used_emoji]);

  const [burstCount, setBurstCount] = useState(0);

  return (
    <StoryCardShell bgColor="#08080e" forPDF={forPDF}>
      {/* Warm Coral-to-Violet Thermal Spotlight */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 ${forPDF ? "" : "animate-aura-pulse"}`}
        style={{
          background:
            "radial-gradient(circle at 50% 45%, rgba(255,140,59,0.34), rgba(255,77,77,0.16) 36%, rgba(124,77,255,0.16) 62%, transparent 84%)",
        }}
      />

      <div className="relative z-10 flex-1 flex flex-col items-center justify-center pt-14 pb-20 px-6 text-center">
        <div className="w-full flex-1 max-h-[480px] flex flex-col items-center justify-between">
        {/* Minimal Header */}
        <motion.p
          initial={forPDF ? false : { opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="font-mono text-[10px] tracking-[0.26em] uppercase text-white/55"
        >
          TOP EMOJIS
        </motion.p>

        {/* Unboxed Giant Floating #1 Emoji */}
        <motion.button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setBurstCount((c) => c + 1);
            onPop?.();
          }}
          initial={forPDF ? false : { scale: 0.45, opacity: 0, rotate: -14 }}
          animate={{ scale: 1, opacity: 1, rotate: 0 }}
          whileHover={forPDF ? undefined : { scale: 1.08 }}
          whileTap={forPDF ? undefined : { scale: 0.9 }}
          transition={{ type: "spring", stiffness: 230, damping: 16, delay: 0.14 }}
          className="flex flex-col items-center cursor-pointer focus:outline-none"
          aria-label="Tap your top emoji"
        >
          <motion.span
            key={burstCount}
            initial={burstCount > 0 ? { scale: 1.35, rotate: -10 } : false}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 320, damping: 14 }}
            className="text-[116px] leading-none drop-shadow-[0_22px_36px_rgba(0,0,0,0.55)]"
          >
            {topEmojis[0]}
          </motion.span>
          <span className="font-mono text-[10px] tracking-[0.24em] uppercase text-[#ff8c3b] mt-4">
            #1 MOST USED
          </span>
        </motion.button>

        {/* Unboxed Airy Runner-Up Row */}
        <div className="flex items-center justify-center gap-6">
          {topEmojis.slice(1, 5).map((emoji, idx) => (
            <motion.div
              key={`${emoji}-${idx}`}
              initial={forPDF ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1 - idx * 0.1, y: 0 }}
              transition={{ delay: 0.3 + idx * 0.08 }}
              className="flex flex-col items-center"
            >
              <span className="text-3xl leading-none">{emoji}</span>
              <span className="font-mono text-[9px] text-white/35 mt-2">
                0{idx + 2}
              </span>
            </motion.div>
          ))}
        </div>
        </div>
      </div>
    </StoryCardShell>
  );
};

export default EmojiChart;
