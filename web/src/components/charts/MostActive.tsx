"use client";

import React from "react";
import { motion } from "framer-motion";
import { ChatData } from "@/types/chat";
import { StoryCardShell } from "../v6/StoryCardShell";

interface MostActiveProps {
  drawData: ChatData;
  forPDF?: boolean;
  onPop?: () => void;
}

/**
 * Slide 03 — First Spark / Conversation Starter (Direct homage to Reference 2, Card 2).
 * Deep obsidian studio backdrop, ultraviolet radial aura, glowing wide display name,
 * and interactive levitating 3D liquid-chrome lightning bolt.
 */
const MostActive: React.FC<MostActiveProps> = ({ drawData, forPDF = false, onPop }) => {
  const starter = drawData.who_texts_first || drawData.members?.[0] || "Someone";
  const pct =
    typeof drawData.who_texts_first_percent === "number" &&
    drawData.who_texts_first_percent > 0 &&
    drawData.who_texts_first_percent <= 100
      ? Math.round(drawData.who_texts_first_percent)
      : null;

  return (
    <StoryCardShell bgColor="#0a0a11" forPDF={forPDF}>
      {/* Ultraviolet Studio Spotlight */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 bg-[radial-gradient(circle_at_50%_48%,rgba(124,77,255,0.52),rgba(76,141,255,0.16)_46%,transparent_74%)] ${
          forPDF ? "" : "animate-aura-pulse"
        }`}
      />

      <div className="relative z-10 flex-1 flex flex-col items-center justify-center pt-14 pb-20 px-6 text-center">
        <div className="w-full flex-1 max-h-[500px] flex flex-col items-center justify-between">
        {/* Top Eyebrow & Wide Glowing Name */}
        <motion.div
          initial={forPDF ? false : { opacity: 0, y: -14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
          className="w-full"
        >
          <p className="font-mono text-[11px] tracking-[0.26em] uppercase text-[#b8c4ff]">
            FIRST SPARK
          </p>
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight text-violet-glow mt-2 break-words leading-tight">
            {starter}
          </h2>
        </motion.div>

        {/* Centerpiece: Interactive 3D Liquid-Chrome Lightning Bolt */}
        <motion.button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onPop?.();
          }}
          initial={forPDF ? false : { scale: 0.55, opacity: 0, rotate: -14 }}
          animate={{ scale: 1, opacity: 1, rotate: 0 }}
          whileHover={forPDF ? undefined : { scale: 1.09, rotate: 4 }}
          whileTap={forPDF ? undefined : { scale: 0.9, rotate: -8 }}
          transition={{ type: "spring", stiffness: 220, damping: 15, delay: 0.18 }}
          className="relative w-[48%] max-w-[178px] cursor-pointer focus:outline-none"
          aria-label="Interactive 3D chrome lightning bolt"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/assets/v6/chrome-bolt.png"
            alt="3D chrome lightning bolt"
            className={`w-full h-auto object-contain drop-shadow-[0_24px_38px_rgba(124,77,255,0.45)] ${
              forPDF ? "" : "animate-chrome-float"
            }`}
          />
        </motion.button>

        {/* Bottom Statement */}
        <motion.div
          initial={forPDF ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.55 }}
          className="max-w-[270px]"
        >
          {pct ? (
            <p className="text-xl font-medium text-white leading-snug">
              Texted first <span className="font-display font-bold text-[#b8c4ff]">{pct}%</span>
              <br />
              of the time
            </p>
          ) : (
            <p className="text-lg font-medium text-white leading-snug">
              Broke the silence first,
              <br />
              <span className="text-[#b8c4ff]">more than anyone else.</span>
            </p>
          )}
        </motion.div>
        </div>
      </div>
    </StoryCardShell>
  );
};

export default MostActive;
