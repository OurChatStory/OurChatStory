"use client";

import React, { useRef } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";

interface InteractiveTiltCardProps {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
  glare?: boolean;
  onClick?: () => void;
}

/**
 * Spring-physics 3D perspective card with subtle iridescent hover glare.
 */
export const InteractiveTiltCard: React.FC<InteractiveTiltCardProps> = ({
  children,
  className = "",
  maxTilt = 10,
  glare = true,
  onClick,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);

  const smoothX = useSpring(mx, { stiffness: 220, damping: 22 });
  const smoothY = useSpring(my, { stiffness: 220, damping: 22 });

  const rotateX = useTransform(smoothY, [0, 1], [maxTilt, -maxTilt]);
  const rotateY = useTransform(smoothX, [0, 1], [-maxTilt, maxTilt]);
  const glareBg = useTransform(
    [smoothX, smoothY],
    ([x, y]: number[]) =>
      `radial-gradient(circle at ${Math.round(x * 100)}% ${Math.round(
        y * 100
      )}%, rgba(255,255,255,0.22), rgba(124,77,255,0.08) 38%, transparent 72%)`
  );

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    mx.set(Math.max(0, Math.min(1, x)));
    my.set(Math.max(0, Math.min(1, y)));
  };

  const handleMouseLeave = () => {
    mx.set(0.5);
    my.set(0.5);
  };

  return (
    <div style={{ perspective: 1100 }} className="inline-block">
      <motion.div
        ref={ref}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onClick={onClick}
        style={{
          rotateX,
          rotateY,
          transformStyle: "preserve-3d",
        }}
        whileHover={{ scale: 1.03, y: -6 }}
        transition={{ type: "spring", stiffness: 260, damping: 22 }}
        className={`relative ${className}`}
      >
        {children}
        {glare && (
          <motion.div
            aria-hidden="true"
            style={{ background: glareBg }}
            className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 hover:opacity-100 transition-opacity duration-300 z-30"
          />
        )}
      </motion.div>
    </div>
  );
};
