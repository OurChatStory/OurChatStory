"use client";

import React, { useMemo, useId } from "react";
import { motion } from "framer-motion";

interface ThermalWaveformProps {
  values: number[];
  labels?: string[];
  height?: number;
  interactive?: boolean;
  forPDF?: boolean;
  className?: string;
  onPointHover?: (index: number | null) => void;
}

/**
 * Generates a smooth closed symmetric audio-style SVG path mirrored vertically around cy.
 */
function buildSymmetricPath(
  values: number[],
  width: number,
  height: number,
  ampScale: number
): string {
  const cy = height / 2;
  const maxVal = Math.max(...values, 1);
  const count = Math.max(values.length, 2);
  const stepX = width / (count - 1);

  const topPoints: Array<[number, number]> = values.map((v, i) => {
    const norm = Math.pow(v / maxVal, 0.72);
    // Give even silent slots a slight living hairline pulse
    const amp = Math.max(2.5, norm * (height * 0.44) * ampScale);
    return [i * stepX, cy - amp];
  });

  const bottomPoints: Array<[number, number]> = values
    .map((v, i) => {
      const norm = Math.pow(v / maxVal, 0.72);
      const amp = Math.max(2.5, norm * (height * 0.44) * ampScale);
      return [i * stepX, cy + amp] as [number, number];
    })
    .reverse();

  const smoothLine = (pts: Array<[number, number]>, moveFirst: boolean) => {
    let d = moveFirst ? `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}` : "";
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)];
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const p3 = pts[Math.min(pts.length - 1, i + 2)];
      const cp1x = p1[0] + (p2[0] - p0[0]) / 6;
      const cp1y = p1[1] + (p2[1] - p0[1]) / 6;
      const cp2x = p2[0] - (p3[0] - p1[0]) / 6;
      const cp2y = p2[1] - (p3[1] - p1[1]) / 6;
      d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
    }
    return d;
  };

  return `${smoothLine(topPoints, true)} L ${bottomPoints[0][0].toFixed(1)} ${bottomPoints[0][1].toFixed(1)} ${smoothLine(bottomPoints, false)} Z`;
}

/**
 * Signature References 1 & 2 symmetric glowing thermal waveform.
 * Multi-layered spectral bloom: outer ultraviolet aura -> mid emerald/cyan -> hot coral/amber core.
 */
export const ThermalWaveform: React.FC<ThermalWaveformProps> = ({
  values,
  labels,
  height = 220,
  interactive = false,
  forPDF = false,
  className = "",
  onPointHover,
}) => {
  const uid = useId().replace(/:/g, "");
  const viewW = 400;
  const viewH = height;

  // Resample / smooth input data so it always renders richly
  const safeValues = useMemo(() => {
    if (!values || values.length === 0) {
      return [4, 8, 12, 22, 16, 42, 68, 95, 100, 74, 38, 52, 64, 30, 18, 10];
    }
    return values;
  }, [values]);

  const outerPath = useMemo(
    () => buildSymmetricPath(safeValues, viewW, viewH, 1.0),
    [safeValues, viewH]
  );
  const midPath = useMemo(
    () => buildSymmetricPath(safeValues, viewW, viewH, 0.72),
    [safeValues, viewH]
  );
  const corePath = useMemo(
    () => buildSymmetricPath(safeValues, viewW, viewH, 0.42),
    [safeValues, viewH]
  );

  return (
    <div className={`relative w-full select-none ${className}`}>
      <motion.svg
        viewBox={`0 0 ${viewW} ${viewH}`}
        className="w-full h-auto overflow-visible"
        initial={forPDF ? false : { opacity: 0, scaleY: 0.2 }}
        animate={{ opacity: 1, scaleY: 1 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      >
        <defs>
          {/* Outer violet-blue-mint gradient */}
          <linearGradient id={`wf-outer-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7c4dff" stopOpacity="0.95" />
            <stop offset="22%" stopColor="#4c8dff" stopOpacity="0.95" />
            <stop offset="50%" stopColor="#2eff8a" stopOpacity="1" />
            <stop offset="78%" stopColor="#4c8dff" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#7c4dff" stopOpacity="0.95" />
          </linearGradient>

          {/* Mid emerald-gold-coral gradient */}
          <linearGradient id={`wf-mid-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2eff8a" stopOpacity="0.92" />
            <stop offset="30%" stopColor="#ffe156" stopOpacity="0.95" />
            <stop offset="50%" stopColor="#ff5e57" stopOpacity="1" />
            <stop offset="70%" stopColor="#ffe156" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#2eff8a" stopOpacity="0.92" />
          </linearGradient>

          {/* Hot infrared coral-pink core */}
          <linearGradient id={`wf-core-${uid}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#ff6b6b" stopOpacity="0.85" />
            <stop offset="35%" stopColor="#ff5678" stopOpacity="1" />
            <stop offset="50%" stopColor="#ff9472" stopOpacity="1" />
            <stop offset="65%" stopColor="#ff5678" stopOpacity="1" />
            <stop offset="100%" stopColor="#ff6b6b" stopOpacity="0.85" />
          </linearGradient>

          <filter id={`wf-blur-lg-${uid}`} x="-20%" y="-35%" width="140%" height="170%">
            <feGaussianBlur stdDeviation="14" />
          </filter>
          <filter id={`wf-blur-md-${uid}`} x="-15%" y="-25%" width="130%" height="150%">
            <feGaussianBlur stdDeviation="6" />
          </filter>
          <filter id={`wf-blur-sm-${uid}`} x="-10%" y="-20%" width="120%" height="140%">
            <feGaussianBlur stdDeviation="2.5" />
          </filter>
        </defs>

        {/* Layer 1: Wide diffused ultraviolet/blue thermal aura */}
        <path
          d={outerPath}
          fill={`url(#wf-outer-${uid})`}
          filter={`url(#wf-blur-lg-${uid})`}
          opacity="0.72"
        />

        {/* Layer 2: Crisp glowing emerald/cerulean body */}
        <motion.path
          d={outerPath}
          fill={`url(#wf-outer-${uid})`}
          filter={`url(#wf-blur-md-${uid})`}
          opacity="0.9"
          animate={forPDF ? undefined : { opacity: [0.82, 0.96, 0.82] }}
          transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
        />

        {/* Layer 3: Mid warm amber-coral-mint spectrum */}
        <path
          d={midPath}
          fill={`url(#wf-mid-${uid})`}
          filter={`url(#wf-blur-sm-${uid})`}
          opacity="0.95"
        />

        {/* Layer 4: Radiant infrared core */}
        <path d={corePath} fill={`url(#wf-core-${uid})`} opacity="0.98" />

        {/* Subtle center horizontal laser filament */}
        <line
          x1="0"
          y1={viewH / 2}
          x2={viewW}
          y2={viewH / 2}
          stroke="rgba(255,220,210,0.45)"
          strokeWidth="1"
        />

        {/* Optional interactive hit strips */}
        {interactive &&
          safeValues.map((_, idx) => {
            const sliceW = viewW / safeValues.length;
            return (
              <rect
                key={idx}
                x={idx * sliceW}
                y={0}
                width={sliceW}
                height={viewH}
                fill="transparent"
                className="cursor-crosshair"
                onMouseEnter={() => onPointHover?.(idx)}
                onMouseLeave={() => onPointHover?.(null)}
              />
            );
          })}
      </motion.svg>

      {labels && labels.length > 0 && (
        <div className="flex justify-between items-center px-1 mt-3 font-mono text-[10px] tracking-wider text-[#8c90a8] uppercase">
          {labels.map((label, i) => (
            <span key={i}>{label}</span>
          ))}
        </div>
      )}
    </div>
  );
};
