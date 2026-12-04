"use client";

import React, { useMemo } from "react";
import { motion } from "framer-motion";
import { ChatData } from "@/types/chat";
import { StoryCardShell } from "../v6/StoryCardShell";
import { resolveChatPlace } from "@/utils/chatPlace";

interface ChatPlaceProps {
  drawData: ChatData;
  forPDF?: boolean;
}

/**
 * Slide 11 — NEW "Your Chat Place" (Direct homage to Reference 5).
 * Deterministically assigns one of 6 bespoke 35mm film photographs & color-graded worlds
 * based on peak hour, reply speed, group dynamics, and bond chemistry.
 */
const ChatPlace: React.FC<ChatPlaceProps> = ({ drawData, forPDF = false }) => {
  const place = useMemo(() => resolveChatPlace(drawData), [drawData]);

  return (
    <StoryCardShell bgColor={place.bottomTint} forPDF={forPDF} grainOpacity={0.11}>
      {/* Full-Bleed 35mm Atmospheric Photograph */}
      <motion.div
        initial={forPDF ? false : { scale: 1.08 }}
        animate={{ scale: 1 }}
        transition={{ duration: 6.5, ease: "easeOut" }}
        className="absolute inset-0 z-0"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={place.image}
          alt={place.title}
          className="w-full h-full object-cover"
        />
      </motion.div>

      {/* Editorial Color-Graded Top & Bottom Vignette */}
      <div
        aria-hidden="true"
        className="absolute inset-0 z-10"
        style={{
          background: `linear-gradient(180deg, ${place.topTint}f2 0%, ${place.topTint}99 28%, transparent 50%, ${place.bottomTint}cc 78%, ${place.bottomTint}fa 100%)`,
        }}
      />

      {/* Typography Framed Above & Below Photo */}
      <div className="relative z-20 flex-1 flex flex-col items-center justify-between pt-24 pb-28 px-6 text-center">
        <motion.div
          initial={forPDF ? false : { opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-[310px]"
        >
          <p
            className="text-xs font-medium tracking-wide opacity-90"
            style={{ color: place.accentColor }}
          >
            Your chat place
          </p>
          <h2
            className="font-display font-bold text-2xl sm:text-[26px] leading-[1.15] tracking-tight mt-2"
            style={{ color: place.accentColor }}
          >
            {place.title}
          </h2>
        </motion.div>

        <motion.div
          initial={forPDF ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45, duration: 0.55 }}
          className="max-w-[285px]"
        >
          <p className="text-xs sm:text-sm text-white/90 leading-relaxed">
            {place.captionLead}
            <span className="font-bold text-white">{place.captionHighlight}</span>
            {place.captionEnd}
          </p>
        </motion.div>
      </div>
    </StoryCardShell>
  );
};

export default ChatPlace;
