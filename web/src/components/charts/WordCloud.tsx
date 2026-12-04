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

interface PlacedWord extends TopWord {
  rank: number;
  x: number;
  y: number;
  w: number;
  h: number;
  fontSize: number;
  rotated: boolean;
  color: string;
  opacity: number;
  isDisplay: boolean;
}

function hashWord(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

/**
 * Estimates rendered glyph width accurately for Anton condensed uppercase vs Plus Jakarta Sans.
 */
function measureWordBox(
  word: string,
  fontSize: number,
  isDisplay: boolean
): { w: number; h: number } {
  const upper = isDisplay ? word.toUpperCase() : word;
  let units = 0;
  for (let i = 0; i < upper.length; i++) {
    const ch = upper[i];
    if ("IJL1'!|.,".includes(ch)) {
      units += isDisplay ? 0.3 : 0.34;
    } else if ("MW".includes(ch)) {
      units += isDisplay ? 0.68 : 0.88;
    } else if ("FTYP".includes(ch)) {
      units += isDisplay ? 0.45 : 0.56;
    } else {
      units += isDisplay ? 0.51 : 0.62;
    }
  }
  const w = Math.max(fontSize * 0.9, units * fontSize + fontSize * 0.16);
  const h = fontSize * (isDisplay ? 0.92 : 1.05);
  return { w, h };
}

function getPaletteForRank(rank: number, hash: number): { color: string; opacity: number } {
  if (rank === 0) return { color: "#ffffff", opacity: 1 };
  const highlights = ["#c8f7df", "#d6ddff", "#ffd0c7", "#ffffff", "#b8c4ff"];
  if (rank <= 5) {
    return { color: highlights[(rank - 1) % highlights.length], opacity: 0.95 };
  }
  if (rank <= 14) {
    const mids = ["#e8ebf6", "#cfd5e8", "#b8c4ff", "#d9e4f5"];
    return { color: mids[hash % mids.length], opacity: 0.82 };
  }
  if (rank <= 26) {
    return { color: hash % 3 === 0 ? "#aeb6d4" : "#9aa0ba", opacity: 0.64 };
  }
  return { color: "#797f9c", opacity: 0.46 };
}

/**
 * Deterministic 2D elliptical Archimedean-spiral collision packer.
 * Produces an authentic, tightly-nested portrait word cloud with organic size
 * mixing and crisp vertical tuck-ins.
 */
function packWordCloud(words: TopWord[]): {
  placed: PlacedWord[];
  viewBox: string;
} {
  const list = words.slice(0, 44);
  if (list.length === 0) {
    return { placed: [], viewBox: "0 0 360 520" };
  }

  const maxCount = Math.max(...list.map((w) => w.count), 1);
  const minCount = Math.min(...list.map((w) => w.count), maxCount);
  const span = Math.max(1, maxCount - minCount);

  const placed: PlacedWord[] = [];
  const boxes: Array<{ x1: number; y1: number; x2: number; y2: number }> = [];

  const padX = 5.5;
  const padY = 4.5;

  const collides = (cx: number, cy: number, bw: number, bh: number) => {
    const x1 = cx - bw / 2 - padX;
    const x2 = cx + bw / 2 + padX;
    const y1 = cy - bh / 2 - padY;
    const y2 = cy + bh / 2 + padY;
    for (let i = 0; i < boxes.length; i++) {
      const b = boxes[i];
      if (x1 < b.x2 && x2 > b.x1 && y1 < b.y2 && y2 > b.y1) {
        return true;
      }
    }
    return false;
  };

  for (let rank = 0; rank < list.length; rank++) {
    const item = list[rank];
    const h = hashWord(`${item.word}-${rank}`);

    // Blend frequency score & rank curve so size distribution stays visually rich even with flat counts
    const freqNorm = (item.count - minCount) / span;
    const rankNorm = 1 - rank / Math.max(1, list.length - 1);
    const weight = freqNorm * 0.55 + Math.pow(rankNorm, 1.55) * 0.45;

    let fontSize = Math.round(14 + Math.pow(weight, 1.25) * 48);
    if (rank === 0) fontSize = Math.max(fontSize, 62);
    if (rank === 1) fontSize = Math.max(fontSize, 48);
    if (rank === 2) fontSize = Math.max(fontSize, 42);

    const isDisplay = rank <= 20;

    // Prevent very long words from exploding width
    const lenFactor = Math.max(1, item.word.length / 7.5);
    if (item.word.length > 8) {
      fontSize = Math.max(14, Math.round(fontSize / Math.pow(lenFactor, 0.55)));
    }

    // Mix ~22% vertical tuck-ins for non-hero words that are reasonably short
    const preferVertical = rank >= 3 && item.word.length <= 9 && h % 4 === 0;
    const orientations: boolean[] = preferVertical ? [true, false] : [false, true];

    let placedThis = false;

    for (const rotated of orientations) {
      if (placedThis) break;
      // Never rotate the top 3 hero words
      if (rotated && rank < 3) continue;

      const rawBox = measureWordBox(item.word, fontSize, isDisplay);
      const bw = rotated ? rawBox.h : rawBox.w;
      const bh = rotated ? rawBox.w : rawBox.h;

      // Start angle seeded deterministically per word so cloud mixes organically around all quadrants
      const startAngle = (h % 360) * (Math.PI / 180);
      const maxSteps = 540;

      for (let step = 0; step < maxSteps; step++) {
        const t = step * 0.28;
        const angle = startAngle + t;
        // Portrait 9:16 elliptical spiral (taller vertically than horizontally)
        const radius = step === 0 ? 0 : 3.2 * Math.sqrt(step) * 3.4;
        const cx = Math.cos(angle) * radius * 0.72;
        const cy = Math.sin(angle) * radius * 1.18;

        // Keep horizontal spread neatly inside portrait envelope
        if (Math.abs(cx) + bw / 2 > 175) continue;

        if (!collides(cx, cy, bw, bh)) {
          const { color, opacity } = getPaletteForRank(rank, h);
          placed.push({
            ...item,
            rank,
            x: cx,
            y: cy,
            w: bw,
            h: bh,
            fontSize,
            rotated,
            color,
            opacity,
            isDisplay,
          });
          boxes.push({
            x1: cx - bw / 2,
            x2: cx + bw / 2,
            y1: cy - bh / 2,
            y2: cy + bh / 2,
          });
          placedThis = true;
          break;
        }
      }
    }
  }

  // Compute tight bounding box with balanced padding so the cloud fills the portrait card nicely
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;

  for (const b of boxes) {
    if (b.x1 < minX) minX = b.x1;
    if (b.x2 > maxX) maxX = b.x2;
    if (b.y1 < minY) minY = b.y1;
    if (b.y2 > maxY) maxY = b.y2;
  }

  if (!Number.isFinite(minX)) {
    return { placed, viewBox: "-180 -260 360 520" };
  }

  const margin = 14;
  const vbX = minX - margin;
  const vbY = minY - margin;
  const vbW = Math.max(120, maxX - minX + margin * 2);
  const vbH = Math.max(160, maxY - minY + margin * 2);

  return {
    placed,
    viewBox: `${vbX.toFixed(1)} ${vbY.toFixed(1)} ${vbW.toFixed(1)} ${vbH.toFixed(1)}`,
  };
}

/**
 * Slide 09 — Your Words.
 * Authentic 2D spiral-packed word cloud with organic size/orientation mixing,
 * filling the portrait canvas cleanly and supporting tap/hover inspection.
 */
const WordCloud: React.FC<WordCloudProps> = ({ drawData, forPDF = false, onPop }) => {
  const topWords = useMemo(() => drawData.top_words || [], [drawData.top_words]);
  const { placed, viewBox } = useMemo(() => packWordCloud(topWords), [topWords]);

  const [hoveredWord, setHoveredWord] = useState<PlacedWord | null>(null);
  const [pinnedWord, setPinnedWord] = useState<PlacedWord | null>(null);
  const selectedWord = hoveredWord ?? pinnedWord;

  const heroWord = topWords[0];
  const hasPackedWords = placed.length > 0;

  return (
    <StoryCardShell bgColor="#06060b" forPDF={forPDF}>
      {/* Soft Thermal Ambient Glow behind cloud center */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 ${forPDF ? "" : "animate-aura-pulse"}`}
        style={{
          background:
            "radial-gradient(ellipse 84% 58% at 50% 52%, rgba(124,77,255,0.34) 0%, rgba(76,141,255,0.18) 38%, rgba(46,255,138,0.1) 64%, transparent 88%)",
          filter: "blur(24px)",
        }}
      />

      <div className="relative z-10 flex-1 flex flex-col pt-16 pb-20 px-4">
        {/* Compact Editorial Header */}
        <motion.div
          initial={forPDF ? false : { opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex items-start justify-between gap-3 mb-2 px-2"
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

          {hasPackedWords && heroWord && (
            <div className="text-right font-mono text-[10px] tracking-[0.18em] uppercase text-[#b8c4ff] pt-0.5">
              #{selectedWord ? selectedWord.rank + 1 : 1}
              <span className="block text-white/45 mt-0.5">
                {selectedWord ? `${selectedWord.count}×` : `${heroWord.count}×`}
              </span>
            </div>
          )}
        </motion.div>

        {/* True Packed 2D Spiral Word Cloud */}
        {hasPackedWords ? (
          <div className="flex-1 w-full flex items-center justify-center overflow-hidden">
            <svg
              viewBox={viewBox}
              preserveAspectRatio="xMidYMid meet"
              className="w-full h-full max-h-full overflow-visible"
            >
              <defs>
                <filter id="wc-glow" x="-30%" y="-30%" width="160%" height="160%">
                  <feGaussianBlur stdDeviation="4.5" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {placed.map((item, idx) => {
                const isSelected = selectedWord?.word === item.word;
                const isDimmed = selectedWord !== null && !isSelected;
                const displayText = item.isDisplay ? item.word.toUpperCase() : item.word;
                const transform = item.rotated
                  ? `translate(${item.x.toFixed(1)}, ${item.y.toFixed(1)}) rotate(-90)`
                  : `translate(${item.x.toFixed(1)}, ${item.y.toFixed(1)})`;

                return (
                  <g
                    key={item.word}
                    transform={transform}
                    className={forPDF ? "" : "cursor-pointer"}
                    onMouseEnter={() => !forPDF && setHoveredWord(item)}
                    onMouseLeave={() => !forPDF && setHoveredWord(null)}
                    onClick={(e) => {
                      if (forPDF) return;
                      e.stopPropagation();
                      setPinnedWord((prev) => (prev?.word === item.word ? null : item));
                      onPop?.();
                    }}
                  >
                    <motion.text
                      x={0}
                      y={0}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fill={isSelected ? "#ffffff" : item.color}
                      filter={isSelected || item.rank === 0 ? "url(#wc-glow)" : undefined}
                      initial={forPDF ? false : { opacity: 0, scale: 0.7 }}
                      animate={{
                        opacity: isSelected ? 1 : isDimmed ? 0.16 : item.opacity,
                        scale: isSelected ? 1.08 : 1,
                      }}
                      transition={{
                        opacity: { duration: 0.24 },
                        scale: { type: "spring", stiffness: 300, damping: 20 },
                        delay: forPDF ? 0 : Math.min(idx * 0.015, 0.42),
                      }}
                      style={{
                        fontFamily: item.isDisplay
                          ? "var(--font-condensed), Impact, sans-serif"
                          : "var(--font-sans), system-ui, sans-serif",
                        fontSize: `${item.fontSize}px`,
                        fontWeight: item.isDisplay ? 400 : 600,
                        letterSpacing: item.isDisplay ? "-0.015em" : "-0.01em",
                        userSelect: "none",
                      }}
                    >
                      {displayText}
                    </motion.text>
                  </g>
                );
              })}
            </svg>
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
