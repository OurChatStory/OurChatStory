"use client";

import React from "react";

interface FilmGrainProps {
  opacity?: number;
  className?: string;
}

/**
 * Tactile 35mm analog film grain overlay.
 * Uses an inline SVG fractal noise data-URI so it stays crisp and GPU-cheap.
 */
const NOISE_SVG = `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='1'/%3E%3C/svg%3E")`;

export const FilmGrain: React.FC<FilmGrainProps> = ({
  opacity = 0.085,
  className = "",
}) => {
  return (
    <div
      aria-hidden="true"
      data-no-export="true"
      className={`pointer-events-none select-none absolute inset-0 ${className}`}
      style={{
        backgroundImage: NOISE_SVG,
        backgroundRepeat: "repeat",
        backgroundSize: "180px 180px",
        opacity,
        mixBlendMode: "overlay",
      }}
    />
  );
};
