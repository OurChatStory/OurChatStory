"use client";

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ChatData, TopWord } from "@/types/chat";
import { StoryCardShell } from "../v6/StoryCardShell";

interface WordCloudProps {
  drawData: ChatData;
  forPDF?: boolean;
  onPop?: () => void;
}

/**
 * Arranges ranked words into a balanced optical-center diamond flow
 * (smaller smoky words at top/bottom edges, largest radiant words at the heart).
 */
function buildEditorialOrder(words: TopWord[]): Array<TopWord & { rank: number }> {
  const ranked = words.slice(0, 18).map((w, idx) => ({ ...w, rank: idx }));
  if (ranked.length <= 4) return ranked;

  // Deterministic editorial composition order (indices into ranked)
  const layoutPattern = [
    14, 10, 16,
    7, 4, 12,
    5, 1, 8,
    0, 2,
    6, 3, 11,
    9, 13, 15, 17,
  ];

  const ordered: Array<TopWord & { rank: number }> = [];
  const used = new Set<number>();

  for (const idx of layoutPattern) {
    if (idx < ranked.length && !used.has(idx)) {
      ordered.push(ranked[idx]);
      used.add(idx);
    }
  }
  for (let i = 0; i < ranked.length; i++) {
    if (!used.has(i)) ordered.push(ranked[i]);
  }
  return ordered;
}

function getWordStyle(rank: number) {
  if (rank === 0) {
    return {
      className: "font-condensed uppercase tracking-[-0.02em] text-[56px] leading-[0.88] text-white",
      color: "#ffffff",
      shadow: "0 0 28px rgba(184,196,255,0.62), 0 0 60px rgba(124,77,255,0.45)",
      baseOpacity: 1,
    };
  }
  if (rank === 1) {
    return {
      className: "font-condensed uppercase tracking-[-0.015em] text-[42px] leading-[0.9] text-[#d9f9e6]",
      color: "#c8f7df",
      shadow: "0 0 22px rgba(46,255,138,0.34)",
      baseOpacity: 0.96,
    };
  }
  if (rank === 2) {
    return {
      className: "font-condensed uppercase tracking-[-0.015em] text-[38px] leading-[0.92] text-[#d6ddff]",
      color: "#d6ddff",
      shadow: "0 0 20px rgba(76,141,255,0.38)",
      baseOpacity: 0.94,
    };
  }
  if (rank === 3) {
    return {
      className: "font-condensed uppercase tracking-[-0.01em] text-[33px] leading-[0.94] text-[#ffd4cc]",
      color: "#ffd0c7",
      shadow: "0 0 18px rgba(255,94,87,0.32)",
      baseOpacity: 0.9,
    };
  }
  if (rank <= 6) {
    return {
      className: "font-display font-bold tracking-tight text-[21px] leading-[1.15]",
      color: "#e2e5f2",
      shadow: "none",
      baseOpacity: 0.8,
    };
  }
  if (rank <= 10) {
    return {
      className: "font-sans font-semibold tracking-tight text-[17px] leading-[1.2]",
      color: "#b4b9cf",
      shadow: "none",
      baseOpacity: 0.62,
    };
  }
  return {
    className: "font-mono font-medium tracking-wide text-[12px] uppercase leading-[1.3]",
    color: "#8b90a8",
    shadow: "none",
    baseOpacity: 0.44,
  };
}

/**
 * Slide 09 — Your Words.
 * Renders an interactive, art-directed horizontal typographic cloud when `top_words`
 * is present, with a cohesive monochrome-thermal fallback for legacy PNG wordclouds.
 */
const WordCloud: React.FC<WordCloudProps> = ({ drawData, forPDF = false, onPop }) => {
  const topWords = useMemo(() => drawData.top_words || [], [drawData.top_words]);
  const orderedWords = useMemo(() => buildEditorialOrder(topWords), [topWords]);
  const [hoveredWord, setHoveredWord] = useState<(TopWord & { rank: number }) | null>(null);
  const [pinnedWord, setPinnedWord] = useState<(TopWord & { rank: number }) | null>(null);
  const selectedWord = hoveredWord ?? pinnedWord;

  const heroWord = topWords[0];
  const hasEditorialWords = orderedWords.length > 0;

  return (
    <StoryCardShell bgColor="#06060b" forPDF={forPDF}>
      {/* Sculpted Soft Thermal Halo behind the focal center */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 ${forPDF ? "" : "animate-aura-pulse"}`}
        style={{
          background:
            "radial-gradient(ellipse 76% 46% at 50% 50%, rgba(124,77,255,0.34) 0%, rgba(76,141,255,0.2) 38%, rgba(46,255,138,0.1) 62%, transparent 86%)",
          filter: "blur(24px)",
        }}
      />

      <div className="relative z-10 flex-1 flex flex-col justify-between pt-16 pb-24 px-6">
        {/* Clean Minimal Editorial Header */}
        <motion.div
          initial={forPDF ? false : { opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex items-start justify-between gap-3"
        >
          <div>
            <p className="font-mono text-[10px] tracking-[0.26em] uppercase text-white/50">
              YOUR WORDS
            </p>
            <p className="text-sm text-white/80 mt-1.5 min-h-[20px]">
              {selectedWord ? (
                <>
                  <span className="font-semibold text-white">
                    &ldquo;{selectedWord.word}&rdquo;
                  </span>{" "}
                  · {selectedWord.count} times
                </>
              ) : heroWord ? (
                <>
                  Most said:{" "}
                  <span className="font-semibold text-white">
                    &ldquo;{heroWord.word}&rdquo;
                  </span>
                </>
              ) : (
                "Most said in 2026"
              )}
            </p>
          </div>

          {hasEditorialWords && heroWord && (
            <div className="text-right font-mono text-[10px] tracking-[0.18em] uppercase text-[#b8c4ff] pt-0.5">
              #{selectedWord ? selectedWord.rank + 1 : 1}
              <span className="block text-white/45 mt-0.5">
                {selectedWord ? `${selectedWord.count}×` : `${heroWord.count}×`}
              </span>
            </div>
          )}
        </motion.div>

        {/* Centerpiece: Editorial Typographic Constellation OR Polished Legacy PNG */}
        {hasEditorialWords ? (
          <div
            className="my-auto flex flex-wrap items-baseline justify-center content-center gap-x-4 gap-y-2.5 px-1"
            onClick={(e) => e.stopPropagation()}
          >
            {orderedWords.map((item, idx) => {
              const style = getWordStyle(item.rank);
              const isSelected = selectedWord?.word === item.word;
              const isDimmed = selectedWord !== null && !isSelected;

              return (
                <motion.button
                  key={item.word}
                  type="button"
                  onMouseEnter={() => !forPDF && setHoveredWord(item)}
                  onMouseLeave={() => !forPDF && setHoveredWord(null)}
                  onClick={() => {
                    if (forPDF) return;
                    setPinnedWord((prev) => (prev?.word === item.word ? null : item));
                    onPop?.();
                  }}
                  initial={
                    forPDF
                      ? false
                      : { opacity: 0, y: 12, scale: 0.92 }
                  }
                  animate={{
                    opacity: isSelected ? 1 : isDimmed ? 0.22 : style.baseOpacity,
                    y: 0,
                    scale: isSelected ? 1.1 : 1,
                  }}
                  transition={{
                    opacity: { duration: 0.25 },
                    scale: { type: "spring", stiffness: 320, damping: 20 },
                    y: { duration: 0.55, delay: Math.min(idx * 0.03, 0.45) },
                  }}
                  className={`${style.className} cursor-pointer focus:outline-none select-none transition-colors`}
                  style={{
                    color: isSelected ? "#ffffff" : style.color,
                    textShadow: isSelected
                      ? "0 0 26px rgba(46,255,138,0.65), 0 0 48px rgba(124,77,255,0.55)"
                      : style.shadow,
                  }}
                >
                  {item.word}
                </motion.button>
              );
            })}
          </div>
        ) : (
          <motion.div
            initial={forPDF ? false : { opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.14 }}
            className="relative w-full max-w-[330px] flex-1 max-h-[410px] my-auto flex items-center justify-center"
          >
            {drawData.wordcloud ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={`data:image/png;base64,${drawData.wordcloud}`}
                alt="Chat Word Cloud"
                className="w-full h-full object-contain"
                style={{
                  mixBlendMode: forPDF ? "normal" : "screen",
                  filter: "saturate(0.65) contrast(1.25) brightness(1.12)",
                  maskImage:
                    "radial-gradient(ellipse 86% 86% at 50% 50%, black 62%, transparent 100%)",
                  WebkitMaskImage:
                    "radial-gradient(ellipse 86% 86% at 50% 50%, black 62%, transparent 100%)",
                }}
              />
            ) : (
              <p className="font-mono text-xs text-white/40 uppercase">
                Word cloud unavailable
              </p>
            )}
          </motion.div>
        )}

        {/* Quiet Bottom Hint */}
        <motion.p
          initial={forPDF ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.5 }}
          className="text-center font-mono text-[10px] tracking-[0.2em] uppercase text-white/35"
        >
          {hasEditorialWords && !forPDF ? "TAP ANY WORD TO INSPECT" : ""}
        </motion.p>
      </div>
    </StoryCardShell>
  );
};

export default WordCloud;
