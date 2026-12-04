"use client";

import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChatData } from "@/types/chat";
import { StoryCardShell } from "../v6/StoryCardShell";

interface FriendshipStatsProps {
  drawData: ChatData;
  forPDF?: boolean;
  onRevealSound?: () => void;
}

interface BondTheme {
  title: string;
  charm: string;
  headlineColor: string;
  auraColor: string;
  description: string;
}

function getBondTheme(type = ""): BondTheme {
  const norm = type.toLowerCase();
  if (norm.includes("romantic") || norm.includes("partnership")) {
    return {
      title: "Romantic Partners",
      charm: "/assets/v6/chrome-cherries.png",
      headlineColor: "#b8c4ff",
      auraColor: "rgba(124, 77, 255, 0.48)",
      description: "Happily locked in. Your rhythm, warmth, and consistency are unmistakable.",
    };
  }
  if (norm.includes("best")) {
    return {
      title: "Best Friends",
      charm: "/assets/v6/chrome-star.png",
      headlineColor: "#fde68a",
      auraColor: "rgba(255, 140, 59, 0.36)",
      description: "Certified ride-or-die energy. Golden frequency from start to finish.",
    };
  }
  if (norm.includes("close")) {
    return {
      title: "Close Friends",
      charm: "/assets/v6/chrome-heart-box.png",
      headlineColor: "#a7f3d0",
      auraColor: "rgba(46, 255, 138, 0.32)",
      description: "Always in each other's corner, no matter how busy the year gets.",
    };
  }
  if (norm.includes("work") || norm.includes("school")) {
    return {
      title: "Work / School",
      charm: "/assets/v6/chrome-dice.png",
      headlineColor: "#93c5fd",
      auraColor: "rgba(76, 141, 255, 0.38)",
      description: "Surviving deadlines and trading side-chats like seasoned pros.",
    };
  }
  if (norm.includes("casual")) {
    return {
      title: "Casual Friends",
      charm: "/assets/v6/chrome-dice.png",
      headlineColor: "#fda4af",
      auraColor: "rgba(255, 77, 77, 0.32)",
      description: "Effortless catch-ups and good vibes whenever you drop in.",
    };
  }
  if (norm.includes("acquaint")) {
    return {
      title: "New Orbit",
      charm: "/assets/v6/chrome-padlock.png",
      headlineColor: "#cbd5e1",
      auraColor: "rgba(148, 163, 184, 0.28)",
      description: "Just crossing paths—maybe 2027 unlocks the next chapter.",
    };
  }
  return {
    title: "True Friends",
    charm: "/assets/v6/chrome-star.png",
    headlineColor: "#c4b5fd",
    auraColor: "rgba(124, 77, 255, 0.4)",
    description: "A steady, authentic bond that kept growing all year.",
  };
}

/**
 * Slide 12 — Chemistry & Bond Status (Direct homage to Reference 4).
 * 2-Beat Interactive Reveal:
 *   Beat 1: Floating collage of 3D chrome charms + "You and your chat had chemistry" + tap-to-reveal.
 *   Beat 2: Wide periwinkle status headline + bespoke 3D liquid-chrome charm + Chemistry Score readout.
 */
const FriendshipStats: React.FC<FriendshipStatsProps> = ({
  drawData,
  forPDF = false,
  onRevealSound,
}) => {
  const score = Math.round(drawData.friendship_score ?? 75);
  const theme = useMemo(
    () => getBondTheme(drawData.friendship_type || "Friends"),
    [drawData.friendship_type]
  );

  const [revealed, setRevealed] = useState(forPDF);
  const [displayScore, setDisplayScore] = useState(forPDF ? score : 0);

  // Auto-transition from Beat 1 teaser to Beat 2 grand reveal after 2.6s (or instant tap)
  useEffect(() => {
    if (forPDF || revealed) return;
    const timer = setTimeout(() => {
      setRevealed(true);
      onRevealSound?.();
    }, 2600);
    return () => clearTimeout(timer);
  }, [forPDF, revealed, onRevealSound]);

  // Smooth count-up once revealed
  useEffect(() => {
    if (forPDF || !revealed) return;
    const start = performance.now();
    const duration = 1200;
    let raf = 0;

    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const ease = 1 - Math.pow(1 - p, 3);
      setDisplayScore(Math.round(score * ease));
      if (p < 1) raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [revealed, score, forPDF]);

  const handleManualReveal = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!revealed) {
      setRevealed(true);
      onRevealSound?.();
    }
  };

  return (
    <StoryCardShell bgColor="#0a0a12" forPDF={forPDF}>
      {/* Studio Ultraviolet Aura */}
      <motion.div
        aria-hidden="true"
        animate={{
          opacity: revealed ? 1 : 0.55,
        }}
        transition={{ duration: 0.8 }}
        className="absolute inset-0 z-0"
        style={{
          background: `radial-gradient(circle at 50% 48%, ${theme.auraColor}, rgba(76,141,255,0.12) 50%, transparent 78%)`,
        }}
      />

      <div className="relative z-10 flex-1 flex flex-col items-center justify-center pt-14 pb-20 px-6 text-center">
        <AnimatePresence mode="wait">
          {!revealed ? (
            /* BEAT 1 — FLOATING 3D CHROME CHARMS TEASER (Reference 4 Left Panel) */
            <motion.div
              key="teaser"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, scale: 1.08 }}
              transition={{ duration: 0.45 }}
              onClick={handleManualReveal}
              className="flex-1 w-full flex flex-col items-center justify-center relative cursor-pointer"
            >
              {/* Floating Peripheral Charms */}
              <motion.img
                src="/assets/v6/chrome-dice.png"
                alt=""
                animate={{ y: [-6, 6, -6], rotate: [-8, -2, -8] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
                className="w-20 h-20 object-contain absolute top-2 right-2 opacity-90"
              />
              <motion.img
                src="/assets/v6/chrome-padlock.png"
                alt=""
                animate={{ y: [6, -6, 6], rotate: [6, 12, 6] }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                className="w-20 h-20 object-contain absolute top-8 left-1 opacity-90"
              />
              <motion.img
                src="/assets/v6/chrome-star.png"
                alt=""
                animate={{ y: [-5, 7, -5], rotate: [-4, 5, -4] }}
                transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
                className="w-20 h-20 object-contain absolute bottom-10 left-2 opacity-90"
              />
              <motion.img
                src="/assets/v6/chrome-cherries.png"
                alt=""
                animate={{ y: [5, -7, 5], rotate: [4, -4, 4] }}
                transition={{ duration: 4.8, repeat: Infinity, ease: "easeInOut" }}
                className="w-20 h-20 object-contain absolute bottom-8 right-2 opacity-90"
              />

              {/* Center Teaser Copy */}
              <div className="relative z-10 max-w-[260px]">
                <h2 className="font-display font-bold text-xl sm:text-2xl text-[#b8c4ff] leading-snug">
                  You and your chat
                  <br />
                  had chemistry
                </h2>
                <p className="text-xs sm:text-sm text-white/75 mt-3">
                  So, what&apos;s your bond status?
                </p>
                <span className="inline-block mt-6 px-4 py-1.5 rounded-full bg-white/10 border border-white/20 font-mono text-[10px] tracking-[0.2em] uppercase text-white/90 animate-pulse">
                  Tap to reveal
                </span>
              </div>
            </motion.div>
          ) : (
            /* BEAT 2 — GRAND BOND STATUS REVEAL (Reference 4 Right Panel) */
            <motion.div
              key="reveal"
              initial={forPDF ? false : { opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="flex-1 w-full max-h-[520px] my-auto flex flex-col items-center justify-between"
            >
              <div>
                <p className="text-xs font-medium text-white/75">Your bond status</p>
                <h2
                  className="font-display font-black text-2xl sm:text-3xl tracking-tight mt-1.5 leading-tight"
                  style={{ color: theme.headlineColor }}
                >
                  {theme.title}
                </h2>
              </div>

              {/* Hero 3D Liquid-Chrome Charm */}
              <motion.div
                initial={forPDF ? false : { scale: 0.55, rotate: -14, opacity: 0 }}
                animate={{ scale: 1, rotate: 0, opacity: 1 }}
                transition={{ type: "spring", stiffness: 190, damping: 16, delay: 0.1 }}
                className="relative w-[62%] max-w-[215px]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={theme.charm}
                  alt={theme.title}
                  className={`w-full h-auto object-contain drop-shadow-[0_24px_38px_rgba(0,0,0,0.65)] ${
                    forPDF ? "" : "animate-chrome-float"
                  }`}
                />
              </motion.div>

              {/* Score Pill + Editorial Summary */}
              <div className="flex flex-col items-center gap-2.5 max-w-[285px]">
                <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/[0.08] border border-white/15 font-mono text-xs text-white">
                  <span className="text-[#2eff8a] font-bold">{displayScore}/100</span>
                  <span className="text-white/40">·</span>
                  <span className="text-white/75 text-[10px] tracking-widest uppercase">
                    CHEMISTRY
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-white/80 leading-relaxed">
                  {theme.description}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </StoryCardShell>
  );
};

export default FriendshipStats;
