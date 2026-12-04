"use client";

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ChatData } from "@/types/chat";
import { StoryCardShell } from "../v6/StoryCardShell";
import { ThermalWaveform } from "../v6/ThermalWaveform";
import { activeTime, activeTimeType, normalizeHourlyData } from "@/utils/parser";

interface HourlyGraphProps {
  drawData: ChatData;
  isShared?: boolean;
  forPDF?: boolean;
}

/**
 * Slide 04 — Peak Rhythm (Direct homage to Reference 2, Card 3).
 * Ultra-clean, uncrowded obsidian poster with giant condensed hour,
 * edge-to-edge symmetric thermal waveform, and crisp two-word bottom label.
 */
const HourlyGraph: React.FC<HourlyGraphProps> = ({ drawData, forPDF = false }) => {
  const peakHour = drawData.most_active_hour?.hour ?? 14;
  const peakLabel = activeTime(peakHour);
  const persona = activeTimeType(peakHour);

  const normalized = useMemo(
    () => normalizeHourlyData(drawData.hourly_count || drawData.hourly_chats_count || []),
    [drawData.hourly_count, drawData.hourly_chats_count]
  );

  const values = useMemo(() => normalized.map((h) => h.count), [normalized]);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const displayTime =
    hoveredIdx !== null ? activeTime(normalized[hoveredIdx].hour) : peakLabel;

  return (
    <StoryCardShell bgColor="#06060b" forPDF={forPDF}>
      <div className="relative z-10 flex-1 flex flex-col justify-center pt-14 pb-20 px-6">
        <div className="w-full flex-1 max-h-[520px] flex flex-col justify-between">
        {/* Split Editorial Header */}
        <motion.div
          initial={forPDF ? false : { opacity: 0, y: -14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
          className="flex items-start justify-between gap-4"
        >
          <div>
            <h2 className="font-condensed uppercase text-[68px] leading-[0.84] tracking-tight text-white">
              {displayTime}
            </h2>
            {hoveredIdx !== null && (
              <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#ff8c3b] mt-2">
                {normalized[hoveredIdx].count} messages
              </p>
            )}
          </div>
          <div className="text-right font-mono text-[10px] tracking-[0.22em] uppercase text-white/60 leading-relaxed pt-1">
            PEAK
            <br />
            RHYTHM
          </div>
        </motion.div>

        {/* Full-Bleed Symmetric Thermal Waveform (does not swallow Back/Next taps) */}
        <div className="-mx-6">
          <ThermalWaveform
            values={values}
            height={240}
            interactive={!forPDF}
            forPDF={forPDF}
            onPointHover={setHoveredIdx}
          />
        </div>

        {/* Clean Minimal Bottom Title */}
        <motion.p
          initial={forPDF ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35, duration: 0.5 }}
          className="text-center font-display font-semibold text-xl text-white"
        >
          {persona}
        </motion.p>
        </div>
      </div>
    </StoryCardShell>
  );
};

export default HourlyGraph;
