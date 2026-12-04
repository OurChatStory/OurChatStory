"use client";

import React from "react";
import { motion } from "framer-motion";
import { ChatData } from "@/types/chat";
import { StoryCardShell } from "../v6/StoryCardShell";
import { formatSessionDuration } from "@/utils/parser";

interface GridStatsProps {
  drawData: ChatData;
  forPDF?: boolean;
}

/**
 * Slide 06 — Chat Highlights.
 * Minimal Swiss typographic poster with subtle monochrome hairline dividers.
 */
const GridStats: React.FC<GridStatsProps> = ({ drawData, forPDF = false }) => {
  const session = formatSessionDuration(drawData.longest_session?.total_time || 0);
  const avgReply = Math.round((drawData.longest_session?.avg_reply_time || 0) * 10) / 10;

  const rows = [
    {
      figure: String(drawData.total_days_talked ?? 0),
      unit: "d",
      label: "Days talked",
    },
    {
      figure: (drawData.most_active_day?.day || "FRI").substring(0, 3).toUpperCase(),
      unit: "",
      label: "Busiest day",
    },
    {
      figure: String(session.value),
      unit: session.unit === "hrs" ? "h" : "m",
      label: "Longest streak",
    },
    {
      figure: String(avgReply),
      unit: "s",
      label: "Avg reply",
    },
  ];

  return (
    <StoryCardShell bgColor="#07070c" forPDF={forPDF}>
      {/* Subtle Studio Violet-Silver Ambient Wash */}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 22% 24%, rgba(124,77,255,0.2), transparent 55%), radial-gradient(circle at 82% 78%, rgba(184,196,255,0.1), transparent 52%)",
        }}
      />

      <div className="relative z-10 flex-1 flex flex-col justify-center pt-14 pb-20 px-7">
        <div className="w-full flex-1 max-h-[510px] flex flex-col justify-between">
        {/* Quiet Top Header */}
        <motion.p
          initial={forPDF ? false : { opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="font-mono text-[10px] tracking-[0.26em] uppercase text-white/50"
        >
          BY THE NUMBERS
        </motion.p>

        {/* Airy Swiss Typographic Rows — Subtle Monochrome Hairline Dividers */}
        <div className="flex flex-col">
          {rows.map((row, idx) => (
            <motion.div
              key={row.label}
              initial={forPDF ? false : { opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{
                delay: 0.1 + idx * 0.1,
                duration: 0.5,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="py-5 flex items-baseline justify-between gap-4 relative"
            >
              {idx > 0 && (
                <div
                  aria-hidden="true"
                  className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-white/18 via-white/10 to-transparent"
                />
              )}

              <div className="flex items-baseline gap-1.5">
                <span className="font-condensed text-[56px] leading-[0.86] text-white tracking-tight">
                  {row.figure}
                </span>
                {row.unit && (
                  <span className="font-mono text-sm font-medium text-white/45">
                    {row.unit}
                  </span>
                )}
              </div>

              <span className="text-sm font-medium text-white/70 text-right">
                {row.label}
              </span>
            </motion.div>
          ))}
        </div>

        <div className="h-1" />
        </div>
      </div>
    </StoryCardShell>
  );
};

export default GridStats;
