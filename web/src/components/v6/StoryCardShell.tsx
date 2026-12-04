"use client";

import React from "react";
import { FilmGrain } from "./FilmGrain";

interface StoryCardShellProps {
  children: React.ReactNode;
  className?: string;
  bgColor?: string;
  grainOpacity?: number;
  forPDF?: boolean;
  hideWatermark?: boolean;
  lightWatermark?: boolean;
}

/**
 * Unified 9:16 editorial story slide frame used across interactive playback,
 * single-card PNG export, and full-deck PDF rendering.
 */
export const StoryCardShell: React.FC<StoryCardShellProps> = ({
  children,
  className = "",
  bgColor = "#0a0a10",
  grainOpacity = 0.08,
  forPDF = false,
  hideWatermark = false,
  lightWatermark = true,
}) => {
  return (
    <div
      className={`relative w-full h-full overflow-hidden flex flex-col select-none ${
        forPDF ? "rounded-none" : "rounded-[28px]"
      } ${className}`}
      style={{ backgroundColor: bgColor }}
    >
      {children}

      {/* Analog 35mm film grain */}
      <FilmGrain opacity={forPDF ? 0.03 : grainOpacity} className="z-20" />

      {/* Subtle brand watermark at very bottom */}
      {!hideWatermark && (
        <div className="pointer-events-none absolute bottom-3 left-0 right-0 flex justify-center z-30">
          <span
            className={`font-mono text-[9px] tracking-[0.22em] uppercase ${
              lightWatermark ? "text-white/40" : "text-black/50"
            }`}
          >
            OURCHATSTORY.CO // 2026
          </span>
        </div>
      )}
    </div>
  );
};
