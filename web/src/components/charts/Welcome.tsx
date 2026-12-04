"use client";

import React from "react";
import { motion } from "framer-motion";
import { ChatData } from "@/types/chat";
import { StoryCardShell } from "../v6/StoryCardShell";
import { ThermalAurora } from "../v6/ThermalAurora";
import { formatCompactNumber } from "@/utils/parser";

interface WelcomeProps {
  drawData: ChatData;
  forPDF?: boolean;
  onPop?: () => void;
}

/**
 * Slide 01 — Cover / Starring Card (Direct homage to Reference 2, Card 1).
 * Full-bleed vertical holographic prism wash, towering condensed ink-black display names,
 * and levitating 3D liquid-chrome chat bubbles.
 */
const Welcome: React.FC<WelcomeProps> = ({ drawData, forPDF = false, onPop }) => {
  const isGroup = Boolean(drawData.group);
  const member1 = (drawData.members?.[0] || "YOU").split(" ")[0];
  const member2 = (drawData.members?.[1] || "THEM").split(" ")[0];
  const totalFormatted = formatCompactNumber(drawData.total_no_of_chats || 0);

  return (
    <StoryCardShell
      bgColor="#191638"
      forPDF={forPDF}
      grainOpacity={0.11}
      lightWatermark={false}
    >
      {/* Full-bleed Vertical Holographic Aurora */}
      <div className="absolute inset-0 z-0">
        <ThermalAurora variant="cover" interactive={!forPDF} staticMode={forPDF} />
      </div>

      {/* Content Layout */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center pt-14 pb-20 px-5 text-center">
        <div className="w-full flex-1 max-h-[530px] flex flex-col items-center justify-between">
        {/* Top Towering Condensed Name */}
        <motion.div
          initial={forPDF ? false : { opacity: 0, y: -24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="w-full"
        >
          <p className="font-mono text-[10px] tracking-[0.26em] uppercase text-black/65 font-semibold mb-1">
            {isGroup ? "GROUP WHATSAPP WRAPPED 2026" : "WHATSAPP WRAPPED 2026"}
          </p>
          <h1 className="font-condensed uppercase text-[#06060a] leading-[0.86] tracking-[-0.02em] text-[clamp(3.3rem,14vw,5.1rem)] break-words">
            {isGroup ? "THE SQUAD" : member1}
          </h1>
        </motion.div>

        {/* Centerpiece: 3D Liquid-Chrome Speech Bubbles */}
        <motion.button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onPop?.();
          }}
          initial={forPDF ? false : { scale: 0.65, opacity: 0, rotate: -10 }}
          animate={{ scale: 1, opacity: 1, rotate: 0 }}
          whileHover={forPDF ? undefined : { scale: 1.07, rotate: 2 }}
          whileTap={forPDF ? undefined : { scale: 0.94, rotate: -4 }}
          transition={{ type: "spring", stiffness: 210, damping: 16, delay: 0.15 }}
          className="relative w-[68%] max-w-[245px] cursor-pointer focus:outline-none"
          aria-label="Interactive 3D chrome bubbles"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/assets/v6/chrome-bubbles.png"
            alt="3D chrome chat bubbles"
            className={`w-full h-auto object-contain drop-shadow-[0_22px_28px_rgba(0,0,0,0.45)] ${
              forPDF ? "" : "animate-chrome-float"
            }`}
          />
        </motion.button>

        {/* Bottom Towering Condensed Name + Message Count */}
        <motion.div
          initial={forPDF ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="w-full"
        >
          <h2 className="font-condensed uppercase text-[#06060a] leading-[0.86] tracking-[-0.02em] text-[clamp(3rem,13vw,4.7rem)] break-words">
            {isGroup ? `${drawData.members?.length || 0} VOICES` : member2}
          </h2>
          <p className="font-mono text-[11px] tracking-[0.22em] uppercase text-black/80 font-bold mt-2.5">
            {totalFormatted} MESSAGES
          </p>
        </motion.div>
        </div>
      </div>
    </StoryCardShell>
  );
};

export default Welcome;
