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
 * Arranges up to 42 ranked words into a full-height optical-center editorial layout:
 * subtle smaller words frame top & bottom while the highest-ranked words command the center.
 */
function buildEditorialOrder(words: TopWord[]): Array<TopWord & { rank: number }> {
  const ranked = words.slice(0, 42).map((w, idx) => ({ ...w, rank: idx }));
  if (ranked.length <= 6) return ranked;

  const layoutPattern = [
    36, 28, 40, 32, 24,
    38, 22, 30, 18, 34,
    26, 14, 20, 12, 29,
    16, 8, 11, 19,
    7, 4, 10, 15,
    5, 1, 9,
    0, 2,
    6, 3, 13,
    17, 21, 25, 23,
    31, 27, 35, 33,
    39, 37, 41,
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
      className:
        "font-condensed uppercase tracking-[-0.02em] text-[58px] leading-[0.86] text-white",
      color: "#ffffff",
      shadow: "0 0 28px rgba(184,196,255,0.62), 0 0 60px rgba(124,77,255,0.45)",
      baseOpacity: 1,
    };
  }
  if (rank === 1) {
    return {
      className:
        "font-condensed uppercase tracking-[-0.015em] text-[44px] leading-[0.88]",
      color: "#c8f7df",
      shadow: "0 0 22px rgba(46,255,138,0.34)",
      baseOpacity: 0.96,
    };
  }
  if (rank === 2) {
    return {
      className:
        "font-condensed uppercase tracking-[-0.015em] text-[40px] leading-[0.9]",
      color: "#d6ddff",
      shadow: "0 0 20px rgba(76,141,255,0.38)",
      baseOpacity: 0.94,
    };
  }
  if (rank === 3) {
    return {
      className:
        "font-condensed uppercase tracking-[-0.01em] text-[36px] leading-[0.92]",
      color: "#ffd0c7",
      shadow: "0 0 18px rgba(255,94,87,0.32)",
      baseOpacity: 0.9,
    };
  }
  if (rank <= 7) {
    return {
      className:
        "font-condensed uppercase tracking-[-0.01em] text-[28px] leading-[0.98]",
      color: "#e6e8f5",
      shadow: "none",
      baseOpacity: 0.84,
    };
  }
  if (rank <= 14) {
    return {
      className: "font-display font-bold tracking-tight text-[19px] leading-[1.12]",
      color: "#cfd4e6",
      shadow: "none",
      baseOpacity: 0.72,
    };
  }
  if (rank <= 25) {
    return {
      className: "font-sans font-semibold tracking-tight text-[15px] leading-[1.2]",
      color: "#a7adc4",
      shadow: "none",
      baseOpacity: 0.56,
    };
  }
  return {
    className: "font-mono font-medium tracking-wider text-[11px] uppercase leading-[1.25]",
    color: "#8086a0",
    shadow: "none",
    baseOpacity: 0.38,
  };
}

/**
 * Slide 09 — Your Words.
 * Full-height editorial typographic constellation filling the vertical canvas cleanly.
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
      {/* Sculpted Soft Thermal Halo */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 ${forPDF ? "" : "animate-aura-pulse"}`}
        style={{
          background:
            "radial-gradient(ellipse 84% 58% at 50% 52%, rgba(124,77,255,0.34) 0%, rgba(76,141,255,0.2) 38%, rgba(46,255,138,0.1) 64%, transparent 88%)",
          filter: "blur(24px)",
        }}
      />

      <div className="relative z-10 flex-1 flex flex-col pt-16 pb-20 px-5">
        {/* Compact Editorial Header */}
        <motion.div
          initial={forPDF ? false : { opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex items-start justify-between gap-3 mb-3 px-1"
        >
          <div>
            <p className="font-mono text-[10px] tracking-[0.26em] uppercase text-white/50">
              YOUR WORDS
            </p>
            <p className="text-sm text-white/80 mt-1 min-h-[20px]">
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

        {/* Full-Height Typographic Constellation */}
        {hasEditorialWords ? (
          <div className="flex-1 flex flex-wrap items-center justify-center content-evenly gap-x-3.5 gap-y-1 py-1">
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
                  onClick={(e) => {
                    if (forPDF) return;
                    e.stopPropagation();
                    setPinnedWord((prev) => (prev?.word === item.word ? null : item));
                    onPop?.();
                  }}
                  initial={forPDF ? false : { opacity: 0, y: 10, scale: 0.92 }}
                  animate={{
                    opacity: isSelected ? 1 : isDimmed ? 0.2 : style.baseOpacity,
                    y: 0,
                    scale: isSelected ? 1.08 : 1,
                  }}
                  transition={{
                    opacity: { duration: 0.22 },
                    scale: { type: "spring", stiffness: 320, damping: 20 },
                    y: { duration: 0.45, delay: Math.min(idx * 0.015, 0.45) },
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
            className="relative w-full flex-1 my-auto flex items-center justify-center"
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
                    "radial-gradient(ellipse 88% 88% at 50% 50%, black 62%, transparent 100%)",
                  WebkitMaskImage:
                    "radial-gradient(ellipse 88% 88% at 50% 50%, black 62%, transparent 100%)",
                }}
              />
            ) : (
              <p className="font-mono text-xs text-white/40 uppercase">
                Word cloud unavailable
              </p>
            )}
          </motion.div>
        )}
      </div>
    </StoryCardShell>
  );
};

export default WordCloud;
