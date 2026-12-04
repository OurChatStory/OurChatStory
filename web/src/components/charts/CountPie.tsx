"use client";

import React from "react";
import { motion } from "framer-motion";
import { ChatData } from "@/types/chat";
import { StoryCardShell } from "../v6/StoryCardShell";
import { formatCompactNumber, getMemberShares } from "@/utils/parser";

interface CountPieProps {
  drawData: ChatData;
  forPDF?: boolean;
}

const BEAM_COLORS = [
  "linear-gradient(90deg, rgba(255,255,255,0.95), rgba(216,222,255,0.72))",
  "linear-gradient(90deg, rgba(184,196,255,0.85), rgba(140,152,216,0.52))",
  "linear-gradient(90deg, rgba(154,166,220,0.72), rgba(114,124,176,0.4))",
  "linear-gradient(90deg, rgba(130,140,188,0.58), rgba(92,100,146,0.32))",
  "linear-gradient(90deg, rgba(108,116,158,0.46), rgba(76,82,118,0.24))",
];

/**
 * Slide 07 — Who Texts More.
 * 1:1 chats render two proportionally-scaled luminous thermal heat-signature orbs
 * floating in obsidian space; group chats render unboxed glowing thermal light ribbons.
 */
const CountPie: React.FC<CountPieProps> = ({ drawData, forPDF = false }) => {
  const shares = getMemberShares(drawData.no_of_messages_per_member || []);
  const topLeader = shares[0];
  const isOneOnOne = !drawData.group && shares.length === 2;

  // Proportional orb diameters for 1:1
  const orb1Size = isOneOnOne ? Math.round(145 + (shares[0].percent / 100) * 105) : 200;
  const orb2Size = isOneOnOne ? Math.round(125 + (shares[1].percent / 100) * 95) : 160;

  return (
    <StoryCardShell bgColor="#07070c" forPDF={forPDF}>
      <div className="relative z-10 flex-1 flex flex-col justify-center pt-14 pb-20 px-6">
        <div className="w-full flex-1 max-h-[520px] flex flex-col justify-between">
        {/* Clean Minimal Header */}
        <motion.div
          initial={forPDF ? false : { opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center"
        >
          <p className="font-mono text-[10px] tracking-[0.26em] uppercase text-white/50">
            WHO TEXTS MORE
          </p>
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-white mt-2 break-words leading-tight">
            {topLeader?.firstName || "—"}
          </h2>
        </motion.div>

        {/* Artistic Visualization */}
        {isOneOnOne ? (
          <div className="relative w-full h-[300px] flex items-center justify-center">
            {/* Primary Glowing Thermal Sphere (Top Texter) */}
            <motion.div
              initial={forPDF ? false : { scale: 0.4, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              style={{ width: orb1Size, height: orb1Size }}
              className="relative -mr-10 -mt-14 rounded-full flex flex-col items-center justify-center text-center"
            >
              <div
                aria-hidden="true"
                className="absolute inset-0 rounded-full"
                style={{
                  background:
                    "radial-gradient(circle at 42% 40%, rgba(255,140,59,0.92) 0%, rgba(255,77,77,0.82) 38%, rgba(124,77,255,0.55) 70%, transparent 100%)",
                  filter: "blur(10px)",
                }}
              />
              <span className="relative z-10 font-condensed text-[54px] leading-none text-white drop-shadow-[0_4px_18px_rgba(0,0,0,0.45)]">
                {shares[0].percent}%
              </span>
              <span className="relative z-10 font-sans text-xs font-semibold text-white/95 mt-1">
                {shares[0].firstName}
              </span>
              <span className="relative z-10 font-mono text-[9px] text-white/75 mt-0.5">
                {formatCompactNumber(shares[0].count)}
              </span>
            </motion.div>

            {/* Secondary Glowing Cool-Prism Sphere */}
            <motion.div
              initial={forPDF ? false : { scale: 0.4, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.85, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
              style={{ width: orb2Size, height: orb2Size }}
              className="relative -ml-6 mt-24 rounded-full flex flex-col items-center justify-center text-center"
            >
              <div
                aria-hidden="true"
                className="absolute inset-0 rounded-full"
                style={{
                  background:
                    "radial-gradient(circle at 55% 45%, rgba(46,255,138,0.85) 0%, rgba(76,141,255,0.78) 44%, rgba(124,77,255,0.45) 74%, transparent 100%)",
                  filter: "blur(10px)",
                }}
              />
              <span className="relative z-10 font-condensed text-[44px] leading-none text-white drop-shadow-[0_4px_18px_rgba(0,0,0,0.45)]">
                {shares[1].percent}%
              </span>
              <span className="relative z-10 font-sans text-xs font-semibold text-white/95 mt-1">
                {shares[1].firstName}
              </span>
              <span className="relative z-10 font-mono text-[9px] text-white/75 mt-0.5">
                {formatCompactNumber(shares[1].count)}
              </span>
            </motion.div>
          </div>
        ) : (
          /* Group Chat: Airy Unboxed Luminous Thermal Light Ribbons */
          <div className="flex flex-col gap-5 py-2">
            {shares.slice(0, 5).map((item, idx) => {
              const relWidth = Math.max(
                14,
                Math.round((item.count / Math.max(1, shares[0].count)) * 100)
              );
              return (
                <div key={item.member} className="flex flex-col gap-1.5">
                  <div className="flex items-baseline justify-between">
                    <span className="font-display font-semibold text-sm text-white truncate pr-3">
                      {item.firstName}
                    </span>
                    <span className="font-mono text-[11px] text-white/65 flex-shrink-0">
                      {item.percent}% · {formatCompactNumber(item.count)}
                    </span>
                  </div>
                  <div className="relative h-3 w-full">
                    <motion.div
                      initial={forPDF ? { width: `${relWidth}%` } : { width: "0%" }}
                      animate={{ width: `${relWidth}%` }}
                      transition={{
                        duration: 0.85,
                        delay: 0.12 + idx * 0.08,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="h-full rounded-full"
                      style={{
                        background: BEAM_COLORS[idx % BEAM_COLORS.length],
                        boxShadow: "0 0 18px rgba(124,77,255,0.4)",
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Quiet Single Editorial Line */}
        <motion.p
          initial={forPDF ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45, duration: 0.5 }}
          className="text-center text-sm text-white/70 max-w-[250px] mx-auto"
        >
          {drawData.group
            ? `${topLeader?.firstName || "They"} kept this group alive.`
            : Math.abs((shares[0]?.percent ?? 50) - (shares[1]?.percent ?? 50)) <= 6
            ? "Almost an exact 50/50 split."
            : `${topLeader?.firstName || "One of you"} had a little more to say.`}
        </motion.p>
        </div>
      </div>
    </StoryCardShell>
  );
};

export default CountPie;
