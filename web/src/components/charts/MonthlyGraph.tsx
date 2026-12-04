"use client";

import React, { useId, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ChatData } from "@/types/chat";
import { StoryCardShell } from "../v6/StoryCardShell";
import { formatCompactNumber, months } from "@/utils/parser";

interface MonthlyGraphProps {
  drawData: ChatData;
  isShared?: boolean;
  forPDF?: boolean;
}

/**
 * Slide 05 — Your Year, Month by Month.
 * Artistic mirrored thermal spectrum pillars (matching the glowing infrared language
 * of the Peak Rhythm card). Hover or tap any month column to inspect it.
 */
const MonthlyGraph: React.FC<MonthlyGraphProps> = ({ drawData, forPDF = false }) => {
  const uid = useId().replace(/:/g, "");

  const data = useMemo(
    () =>
      (drawData.monthly_chats_count || []).map((m) => ({
        month: m.month,
        fullMonth: months[m.month] || m.month,
        count: m.count || 0,
      })),
    [drawData.monthly_chats_count]
  );

  const [activeIdx, setActiveIdx] = useState<number | null>(null);

  const { safeData, maxVal, peakIdx } = useMemo(() => {
    const safe =
      data.length > 0
        ? data
        : [{ month: "Jan", fullMonth: "January", count: 1 }];
    let max = 1;
    let pIdx = 0;
    safe.forEach((d, i) => {
      if (d.count > max) max = d.count;
      if (d.count > safe[pIdx].count) pIdx = i;
    });
    return { safeData: safe, maxVal: max, peakIdx: pIdx };
  }, [data]);

  const focusedIdx = activeIdx !== null ? activeIdx : peakIdx;
  const focused = safeData[focusedIdx] || safeData[0];

  const corr = drawData.month_correlation ?? 0;
  const verdict =
    corr > 0.35
      ? "Closer every month."
      : corr < -0.35
      ? "Started loud, settled quiet."
      : "Steady all year round.";

  const W = 360;
  const H = 260;
  const cy = H / 2;
  const padX = 18;
  const slotW = (W - padX * 2) / safeData.length;

  return (
    <StoryCardShell bgColor="#06060b" forPDF={forPDF}>
      <div className="relative z-10 flex-1 flex flex-col justify-between pt-16 pb-24 px-6">
        {/* Editorial Split Header (echoing Peak Rhythm poster grammar) */}
        <motion.div
          initial={forPDF ? false : { opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex items-start justify-between gap-4"
        >
          <div>
            <h2 className="font-condensed uppercase text-[62px] leading-[0.86] tracking-tight text-white">
              {focused.month}
            </h2>
            <p className="font-mono text-[11px] tracking-[0.16em] uppercase text-[#b8c4ff] mt-2">
              {formatCompactNumber(focused.count)} messages
            </p>
          </div>
          <div className="text-right font-mono text-[10px] tracking-[0.22em] uppercase text-white/55 leading-relaxed pt-1">
            {activeIdx !== null ? "SELECTED" : "PEAK"}
            <br />
            MONTH
          </div>
        </motion.div>

        {/* Artistic Mirrored Thermal Spectrum Pillars */}
        <div
          className="-mx-3 my-auto"
          onClick={(e) => e.stopPropagation()}
        >
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto overflow-visible">
            <defs>
              {/* Hot thermal gradient for active/peak pillars */}
              <linearGradient id={`mp-hot-${uid}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#7c4dff" stopOpacity="0.95" />
                <stop offset="22%" stopColor="#4c8dff" stopOpacity="0.95" />
                <stop offset="40%" stopColor="#2eff8a" stopOpacity="1" />
                <stop offset="50%" stopColor="#ff5e57" stopOpacity="1" />
                <stop offset="60%" stopColor="#2eff8a" stopOpacity="1" />
                <stop offset="78%" stopColor="#4c8dff" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#7c4dff" stopOpacity="0.95" />
              </linearGradient>

              {/* Soft glow gradient for quieter months */}
              <linearGradient id={`mp-cool-${uid}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#7c4dff" stopOpacity="0.4" />
                <stop offset="50%" stopColor="#4c8dff" stopOpacity="0.82" />
                <stop offset="100%" stopColor="#7c4dff" stopOpacity="0.4" />
              </linearGradient>

              <filter id={`mp-blur-${uid}`} x="-80%" y="-25%" width="260%" height="150%">
                <feGaussianBlur stdDeviation="8" />
              </filter>
            </defs>

            {/* Hairline center horizon */}
            <line
              x1={padX}
              y1={cy}
              x2={W - padX}
              y2={cy}
              stroke="rgba(255,255,255,0.14)"
              strokeWidth="1"
            />

            {safeData.map((d, i) => {
              const norm = d.count > 0 ? Math.pow(d.count / maxVal, 0.72) : 0;
              const halfH = Math.max(5, norm * (H * 0.43));
              const cx = padX + i * slotW + slotW / 2;
              const isFocus = i === focusedIdx;
              const isHigh = norm > 0.32 || isFocus;
              const barW = isFocus ? 13 : 9;

              return (
                <g
                  key={d.month}
                  className={forPDF ? "" : "cursor-pointer"}
                  onMouseEnter={() => !forPDF && setActiveIdx(i)}
                  onMouseLeave={() => !forPDF && setActiveIdx(null)}
                  onClick={() => !forPDF && setActiveIdx(i)}
                >
                  {/* Soft Outer Thermal Bloom */}
                  {d.count > 0 && (
                    <motion.rect
                      x={cx - (barW + 6) / 2}
                      y={cy - halfH}
                      width={barW + 6}
                      height={halfH * 2}
                      rx={(barW + 6) / 2}
                      fill={isHigh ? `url(#mp-hot-${uid})` : `url(#mp-cool-${uid})`}
                      filter={`url(#mp-blur-${uid})`}
                      opacity={isFocus ? 0.95 : 0.48}
                      initial={forPDF ? false : { scaleY: 0, opacity: 0 }}
                      animate={{ scaleY: 1, opacity: isFocus ? 0.95 : 0.48 }}
                      transition={{
                        duration: 0.75,
                        delay: i * 0.04,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      style={{ transformOrigin: `${cx}px ${cy}px` }}
                    />
                  )}

                  {/* Crisp Luminous Core Pillar */}
                  <motion.rect
                    x={cx - barW / 2}
                    y={cy - halfH}
                    width={barW}
                    height={halfH * 2}
                    rx={barW / 2}
                    fill={
                      d.count === 0
                        ? "rgba(255,255,255,0.16)"
                        : isHigh
                        ? `url(#mp-hot-${uid})`
                        : `url(#mp-cool-${uid})`
                    }
                    opacity={isFocus ? 1 : d.count === 0 ? 0.45 : 0.8}
                    initial={forPDF ? false : { scaleY: 0 }}
                    animate={{ scaleY: 1 }}
                    transition={{
                      duration: 0.75,
                      delay: i * 0.04,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    style={{ transformOrigin: `${cx}px ${cy}px` }}
                  />

                  {/* Invisible generous hit zone */}
                  <rect
                    x={cx - slotW / 2}
                    y={0}
                    width={slotW}
                    height={H}
                    fill="transparent"
                  />
                </g>
              );
            })}
          </svg>

          {/* Subtle minimal month initials */}
          <div className="flex justify-between px-6 mt-2 font-mono text-[9px] uppercase">
            {safeData.map((d, i) => (
              <span
                key={d.month}
                className={
                  i === focusedIdx ? "text-white font-bold" : "text-white/35"
                }
              >
                {d.month.slice(0, 1)}
              </span>
            ))}
          </div>
        </div>

        {/* Clean Unboxed Editorial Line */}
        <motion.p
          initial={forPDF ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.5 }}
          className="text-center font-display font-semibold text-lg text-white"
        >
          {verdict}
        </motion.p>
      </div>
    </StoryCardShell>
  );
};

export default MonthlyGraph;
