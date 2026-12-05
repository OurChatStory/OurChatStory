"use client";

import React, { useEffect, useRef } from "react";

interface ThermalAuroraProps {
  variant?: "hero" | "cover" | "subtle" | "finale";
  interactive?: boolean;
  staticMode?: boolean;
  className?: string;
}

/**
 * Real-time HTML5 Canvas thermal-prism fluid aurora renderer.
 * Produces the signature References 1 & 3 look: deep obsidian void pierced by
 * organic flowing infrared-coral -> acid-mint -> electric-blue -> ice-periwinkle ribbons.
 * Uses a low internal render buffer scaled with smooth bilinear upsampling for silky 60fps.
 */
export const ThermalAurora: React.FC<ThermalAuroraProps> = ({
  variant = "hero",
  interactive = true,
  staticMode = false,
  className = "",
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointerRef = useRef({ x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 });

  useEffect(() => {
    if (staticMode) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Low-res procedural field upscaled via CSS for ultra-smooth organic thermal bloom & low CPU
    const W = variant === "cover" ? 110 : 160;
    const H = variant === "cover" ? 190 : 100;
    canvas.width = W;
    canvas.height = H;
    const imgData = ctx.createImageData(W, H);
    const pixels = imgData.data;

    // Thermal spectral LUT (256 stops): obsidian -> crimson -> coral -> mint -> cyan -> blue -> ice periwinkle
    const lut = new Uint8Array(256 * 3);
    const stops: Array<[number, number, number, number]> =
      variant === "cover"
        ? [
            [0.0, 26, 20, 58],
            [0.14, 124, 77, 255],
            [0.3, 76, 141, 255],
            [0.48, 194, 214, 255],
            [0.64, 46, 255, 142],
            [0.8, 255, 102, 74],
            [0.92, 165, 118, 255],
            [1.0, 232, 238, 255],
          ]
        : [
            [0.0, 6, 6, 10],
            [0.34, 8, 8, 13],
            [0.45, 72, 18, 24],
            [0.54, 255, 76, 66],
            [0.63, 46, 255, 138],
            [0.74, 62, 146, 255],
            [0.87, 152, 166, 255],
            [1.0, 224, 232, 255],
          ];

    for (let i = 0; i < 256; i++) {
      const t = i / 255;
      let s0 = stops[0];
      let s1 = stops[stops.length - 1];
      for (let j = 0; j < stops.length - 1; j++) {
        if (t >= stops[j][0] && t <= stops[j + 1][0]) {
          s0 = stops[j];
          s1 = stops[j + 1];
          break;
        }
      }
      const span = Math.max(0.0001, s1[0] - s0[0]);
      const f = (t - s0[0]) / span;
      // Smoothstep interpolation
      const sf = f * f * (3 - 2 * f);
      lut[i * 3] = Math.round(s0[1] + (s1[1] - s0[1]) * sf);
      lut[i * 3 + 1] = Math.round(s0[2] + (s1[2] - s0[2]) * sf);
      lut[i * 3 + 2] = Math.round(s0[3] + (s1[3] - s0[3]) * sf);
    }

    const onPointerMove = (e: PointerEvent) => {
      if (!interactive) return;
      pointerRef.current.tx = e.clientX / Math.max(1, window.innerWidth);
      pointerRef.current.ty = e.clientY / Math.max(1, window.innerHeight);
    };

    if (interactive) {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
    }

    let rafId = 0;
    const startTime = performance.now();
    const intensity = variant === "subtle" ? 0.42 : variant === "finale" ? 0.78 : 1.0;

    const render = (now: number) => {
      const elapsed = prefersReduced ? 4.2 : (now - startTime) * 0.00038;
      const ptr = pointerRef.current;
      ptr.x += (ptr.tx - ptr.x) * 0.04;
      ptr.y += (ptr.ty - ptr.y) * 0.04;

      const mx = (ptr.x - 0.5) * 0.65;
      const my = (ptr.y - 0.5) * 0.55;

      let p = 0;
      for (let y = 0; y < H; y++) {
        const ny = (y / H) * 2 - 1;
        for (let x = 0; x < W; x++) {
          const nx = (x / W) * 2 - 1;

          // Domain-warped organic liquid folds
          const wx =
            nx +
            0.38 * Math.sin(ny * 2.3 + elapsed * 1.15 + mx) +
            0.22 * Math.cos(nx * 1.9 - ny * 1.5 + elapsed * 0.75);
          const wy =
            ny +
            0.35 * Math.cos(nx * 2.1 - elapsed * 0.95 + my) +
            0.2 * Math.sin(ny * 2.6 + nx * 1.2 - elapsed * 0.65);

          let field = 0;
          if (variant === "cover") {
            // Sweeping vertical holographic ribbons for Cover Card (Ref 2 Card 1)
            field =
              0.5 +
              0.32 * Math.sin(wx * 2.8 + wy * 0.9 + elapsed * 1.2) +
              0.24 * Math.cos(wx * 4.1 - wy * 1.4 - elapsed * 0.85);
          } else {
            // Diagonal sweeping thermal loop across center-right & lower-left (Refs 1 & 3)
            const wave1 = Math.sin(wx * 1.85 + wy * 1.35 + elapsed);
            const wave2 = Math.cos(wx * 2.5 - wy * 2.05 - elapsed * 0.82);
            const distCenter = Math.sqrt((wx - 0.12) * (wx - 0.12) * 0.7 + (wy + 0.04) * (wy + 0.04));
            const envelope = Math.max(0, 1.18 - distCenter * 0.72);
            field = (0.48 + 0.34 * wave1 + 0.24 * wave2) * envelope;
          }

          const clamped = Math.max(0, Math.min(1, field));
          const lutIdx = Math.min(255, Math.max(0, Math.floor(clamped * 255))) * 3;

          if (intensity < 1) {
            pixels[p] = Math.round(6 + (lut[lutIdx] - 6) * intensity);
            pixels[p + 1] = Math.round(6 + (lut[lutIdx + 1] - 6) * intensity);
            pixels[p + 2] = Math.round(10 + (lut[lutIdx + 2] - 10) * intensity);
          } else {
            pixels[p] = lut[lutIdx];
            pixels[p + 1] = lut[lutIdx + 1];
            pixels[p + 2] = lut[lutIdx + 2];
          }
          pixels[p + 3] = 255;
          p += 4;
        }
      }

      ctx.putImageData(imgData, 0, 0);

      if (!prefersReduced) {
        rafId = requestAnimationFrame(render);
      }
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      if (interactive) {
        window.removeEventListener("pointermove", onPointerMove);
      }
    };
  }, [variant, interactive, staticMode]);

  if (staticMode) {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none select-none w-full h-full ${
          variant === "cover" ? "aurora-static-cover" : "aurora-static-hero"
        } ${className}`}
      />
    );
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none select-none block w-full h-full object-cover ${className}`}
      style={{ filter: variant === "cover" ? "blur(14px) saturate(1.2)" : "blur(18px) saturate(1.18)" }}
    />
  );
};
