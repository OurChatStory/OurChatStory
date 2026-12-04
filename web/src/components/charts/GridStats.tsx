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
 * Editorial Swiss typographic poster (replaces the old 2x2 boxed grid).
 * Four spacious hairline bands with oversized condensed numerals and quiet labels.
 */
const GridStats: React.FC<GridStatsProps> = ({ drawData, forPDF = false }) => {
  const session = formatSessionDuration(drawData.longest_session?.total_time || 0);
  const avgReply = Math.round((drawData.longest_session?.avg_reply_time || 0) * 10) / 10;

  const rows = [
    {
      figure: String(drawData.total_days_talked ?? 0),
      unit: "d",
      label: "Days talked",
      accent: "#2eff8a",
    },
    {
      figure: (drawData.most_active_day?.day || "FRI").substring(0, 3).toUpperCase(),
      unit: "",
      label: "Busiest day",
      accent: "#4c8dff",
    },
    {
      figure: String(session.value),
      unit: session.unit === "hrs" ? "h" : "m",
      label: "Longest streak",
      accent: "#b8c4ff",
    },
    {
      figure: String(avgReply),
      unit: "s",
      label: "Avg reply",
      accent: "#ff6b4a",
    },
  ];

  return (
    <StoryCardShell bgColor="#07070c" forPDF={forPDF}>
      {/* Soft Diagonal Ambient Prism Wash */}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 18% 24%, rgba(124,77,255,0.24), transparent 52%), radial-gradient(circle at 86% 76%, rgba(46,255,138,0.16), transparent 52%)",
        }}
      />

      <div className="relative z-10 flex-1 flex flex-col justify-between pt-16 pb-24 px-7">
        {/* Quiet Top Header */}
        <motion.p
          initial={forPDF ? false : { opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="font-mono text-[10px] tracking-[0.26em] uppercase text-white/50"
        >
          BY THE NUMBERS
        </motion.p>

        {/* Airy Swiss Typographic Rows — Zero Boxes */}
        <div className="my-auto flex flex-col divide-y divide-white/10">
          {rows.map((row, idx) => (
            <motion.div
              key={row.label}
              initial={forPDF ? false : { opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 + idx * 0.1, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="py-4.5 flex items-baseline justify-between gap-4"
            >
              <div className="flex items-baseline gap-1">
                <span className="font-condensed text-[56px] leading-[0.86] text-white tracking-tight">
                  {row.figure}
                </span>
                {row.unit && (
                  <span
                    className="font-mono text-base font-semibold"
                    style={{ color: row.accent }}
                  >
                    {row.unit}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2 text-right">
                <span className="text-sm font-medium text-white/75">
                  {row.label}
                </span>
                <span
                  aria-hidden="true"
                  className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                  style={{ backgroundColor: row.accent }}
                />
              </div>
            </motion.div>
          ))}
        </div>

        <div className="h-1" />
      </div>
    </StoryCardShell>
  );
};

export default GridStats;
