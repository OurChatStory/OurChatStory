"use client";

import React, { useId } from "react";

interface BrandLogoProps {
  size?: number;
  className?: string;
}

/**
 * OurChatStory v6 Brand Mark:
 * Subtle matte-obsidian squircle with interlocking brushed-platinum & smoked-pearl
 * dialogue rings ("OC" conversation knot). Understated, minimal, editorial.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 28,
  className = "",
}) => {
  const uid = useId().replace(/:/g, "");

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 512 512"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <radialGradient id={`ocs-matte-${uid}`} cx="35%" cy="22%" r="82%">
          <stop offset="0%" stopColor="#171722" />
          <stop offset="55%" stopColor="#0b0b10" />
          <stop offset="100%" stopColor="#050508" />
        </radialGradient>
        <linearGradient
          id={`ocs-border-${uid}`}
          x1="48"
          y1="24"
          x2="464"
          y2="488"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.28" />
          <stop offset="48%" stopColor="#b8c4ff" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.06" />
        </linearGradient>
        <linearGradient
          id={`ocs-silver-${uid}`}
          x1="112"
          y1="112"
          x2="360"
          y2="380"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="55%" stopColor="#e4e6f0" />
          <stop offset="100%" stopColor="#9ca2b8" />
        </linearGradient>
        <linearGradient
          id={`ocs-pearl-${uid}`}
          x1="190"
          y1="160"
          x2="404"
          y2="396"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#dce4ff" stopOpacity="0.92" />
          <stop offset="55%" stopColor="#a8b4d8" stopOpacity="0.62" />
          <stop offset="100%" stopColor="#7c86a8" stopOpacity="0.45" />
        </linearGradient>
      </defs>

      <rect
        x="16"
        y="16"
        width="480"
        height="480"
        rx="118"
        fill={`url(#ocs-matte-${uid})`}
        stroke={`url(#ocs-border-${uid})`}
        strokeWidth="12"
      />
      <path
        d="M366 206C352 178 322 158 288 158C239.4 158 200 197.4 200 246C200 294.6 239.4 334 288 334C320 334 348.2 316.8 363.6 291.2L398 310C375.8 349.6 334.6 376 287 376C215.8 376 158 318.2 158 247C158 175.8 215.8 118 287 118C337.2 118 380.6 146.8 401.6 189L366 206Z"
        fill={`url(#ocs-pearl-${uid})`}
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M224 136C153.3 136 96 193.3 96 264C96 295.4 107.3 324.2 126.1 346.5L108.5 391.2C106.2 397 111.7 402.8 117.6 400.7L166.4 383.4C184 391.5 203.5 396 224 396C294.7 396 352 338.7 352 268C352 197.3 294.7 136 224 136ZM224 180C177.6 180 140 217.6 140 264C140 310.4 177.6 348 224 348C270.4 348 308 310.4 308 264C308 217.6 270.4 180 224 180Z"
        fill={`url(#ocs-silver-${uid})`}
      />
      <circle cx="294" cy="247" r="14" fill="#d6e2ff" opacity="0.92" />
    </svg>
  );
};
