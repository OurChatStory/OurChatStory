"use client";

import React from "react";
import { ChatData } from "@/types/chat";
import { BrandLogo } from "./BrandLogo";
import { FilmGrain } from "./FilmGrain";
import {
  activeTime,
  formatCompactNumber,
  formatSessionDuration,
  getMemberShares,
  months,
} from "@/utils/parser";

export type SummaryThemeId = "thermal" | "prism" | "obsidian" | "slate";

export interface SummaryTheme {
  id: SummaryThemeId;
  label: string;
  swatch: string;
  bg: string;
  isLightInk: boolean;
  accent: string;
  muted: string;
  hairline: string;
  backdropStyle: React.CSSProperties;
}

export const SUMMARY_THEMES: SummaryTheme[] = [
  {
    id: "thermal",
    label: "Thermal",
    swatch: "linear-gradient(135deg, #ff4d4d, #2eff8a, #4c8dff)",
    bg: "#07070c",
    isLightInk: true,
    accent: "#2eff8a",
    muted: "rgba(255,255,255,0.58)",
    hairline: "rgba(255,255,255,0.14)",
    backdropStyle: {
      background:
        "radial-gradient(ellipse 95% 48% at 78% 18%, rgba(76,141,255,0.55) 0%, rgba(46,255,138,0.34) 36%, rgba(255,77,77,0.24) 64%, transparent 90%), radial-gradient(ellipse 80% 42% at 18% 82%, rgba(124,77,255,0.45) 0%, transparent 78%), #07070c",
    },
  },
  {
    id: "prism",
    label: "Prism",
    swatch: "linear-gradient(135deg, #b8e1ff, #2eff8a, #ff7b7b)",
    bg: "#b8d0ff",
    isLightInk: false,
    accent: "#06060a",
    muted: "rgba(6,6,10,0.62)",
    hairline: "rgba(6,6,10,0.16)",
    backdropStyle: {
      background:
        "linear-gradient(142deg, #7c4dff 0%, #5c98ff 20%, #cde6ff 38%, #54ff9d 58%, #ff7a70 78%, #a68aff 100%)",
    },
  },
  {
    id: "obsidian",
    label: "Obsidian",
    swatch: "linear-gradient(135deg, #1b1834, #7c4dff, #b8c4ff)",
    bg: "#08080e",
    isLightInk: true,
    accent: "#b8c4ff",
    muted: "rgba(255,255,255,0.54)",
    hairline: "rgba(255,255,255,0.12)",
    backdropStyle: {
      background:
        "radial-gradient(circle at 50% 28%, rgba(124,77,255,0.42), rgba(76,141,255,0.12) 48%, transparent 76%), #08080e",
    },
  },
  {
    id: "slate",
    label: "Midnight",
    swatch: "linear-gradient(135deg, #0b232a, #245763, #b8f2d0)",
    bg: "#091c22",
    isLightInk: true,
    accent: "#b8f2d0",
    muted: "rgba(184,242,208,0.62)",
    hairline: "rgba(184,242,208,0.16)",
    backdropStyle: {
      background:
        "radial-gradient(ellipse 85% 50% at 50% 18%, rgba(42,118,128,0.52), rgba(11,35,42,0.85) 56%, #07151a 100%)",
    },
  },
];

interface SummaryPosterProps {
  drawData: ChatData;
  theme: SummaryTheme;
  compact?: boolean;
}

/**
 * Spotify-Wrapped-style 9:16 Summary Poster designed specifically to be shared as a crisp PNG.
 * Contains zero interactive buttons so exports look like authentic gallery-grade share cards.
 */
export const SummaryPoster: React.FC<SummaryPosterProps> = ({
  drawData,
  theme,
  compact = false,
}) => {
  const isGroup = Boolean(drawData.group);
  const members = drawData.members || [];
  const member1 = (members[0] || "YOU").split(" ")[0];
  const member2 = (members[1] || "THEM").split(" ")[0];

  const totalMsgs = formatCompactNumber(drawData.total_no_of_chats || 0);
  const peakHour = activeTime(drawData.most_active_hour?.hour ?? 14);
  const peakMonth =
    months[drawData.most_active_month?.month || "Jan"] ||
    drawData.most_active_month?.month ||
    "—";
  const firstSpark = (drawData.who_texts_first || member1).split(" ")[0];
  const session = formatSessionDuration(drawData.longest_session?.total_time || 0);
  const topEmojis = (
    drawData.top_emojis && drawData.top_emojis.length > 0
      ? drawData.top_emojis
      : ["✨", "❤️", "😂", "🔥", "😭"]
  ).slice(0, 5);

  const topWords = (drawData.top_words || []).slice(0, 5);
  const memberShares = getMemberShares(drawData.no_of_messages_per_member || []).slice(0, 5);

  // Left ranked list: Top Words if present (1:1 or group), otherwise Top Voices for groups
  const leftListTitle =
    topWords.length > 0 ? "TOP WORDS" : isGroup ? "TOP VOICES" : "HIGHLIGHTS";
  const leftListItems =
    topWords.length > 0
      ? topWords.map((w) => ({ label: w.word, meta: `${w.count}×` }))
      : memberShares.map((m) => ({ label: m.firstName, meta: `${m.percent}%` }));

  const inkPrimary = theme.isLightInk ? "#ffffff" : "#06060a";
  const inkSubtle = theme.isLightInk ? "rgba(255,255,255,0.82)" : "rgba(6,6,10,0.82)";

  return (
    <div
      className={`relative w-full h-full overflow-hidden flex flex-col justify-between select-none ${
        compact ? "p-4 rounded-[22px]" : "p-6 rounded-[28px]"
      }`}
      style={theme.backdropStyle}
    >
      <FilmGrain opacity={theme.isLightInk ? 0.08 : 0.1} className="z-10" />

      {/* Top Brand + Year Header */}
      <div className="relative z-20 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <BrandLogo size={compact ? 18 : 22} />
          <span
            className="font-sans font-semibold tracking-tight"
            style={{
              color: inkPrimary,
              fontSize: compact ? "11px" : "13px",
            }}
          >
            ourchatstory
          </span>
        </div>
        <span
          className="font-mono uppercase tracking-[0.2em] font-semibold"
          style={{
            color: theme.muted,
            fontSize: compact ? "8px" : "9.5px",
          }}
        >
          WHATSAPP WRAPPED 2026
        </span>
      </div>

      {/* Hero Title Lockup + 3D Chrome Bubbles */}
      <div className="relative z-20 flex items-center justify-between gap-2 my-1">
        <div className="min-w-0 flex-1 text-left">
          <p
            className="font-mono uppercase tracking-[0.22em]"
            style={{
              color: theme.muted,
              fontSize: compact ? "8px" : "9px",
            }}
          >
            {isGroup ? `${members.length} VOICES` : drawData.friendship_type || "2026 STORY"}
          </p>
          <h3
            className="font-condensed uppercase leading-[0.88] tracking-tight break-words mt-1"
            style={{
              color: inkPrimary,
              fontSize: compact ? "34px" : "42px",
            }}
          >
            {isGroup ? (
              "THE GROUP"
            ) : (
              <>
                {member1}
                <br />
                {member2}
              </>
            )}
          </h3>
        </div>

        {/* Floating 3D Liquid-Chrome Bubbles */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/assets/v6/chrome-bubbles.png"
          alt="3D chrome bubbles"
          loading="eager"
          decoding="sync"
          className={`object-contain flex-shrink-0 drop-shadow-[0_14px_22px_rgba(0,0,0,0.4)] ${
            compact ? "w-[88px] h-[88px]" : "w-[116px] h-[116px]"
          }`}
        />
      </div>

      {/* Spotify-Style Two-Column Ranked Summary Grid */}
      <div
        className="relative z-20 grid grid-cols-2 gap-4 py-3.5"
        style={{
          borderTop: `1px solid ${theme.hairline}`,
          borderBottom: `1px solid ${theme.hairline}`,
        }}
      >
        {/* Left Column: Ranked Top Words / Voices */}
        <div className="text-left">
          <p
            className="font-mono uppercase tracking-[0.2em] mb-2"
            style={{ color: theme.muted, fontSize: compact ? "8px" : "9px" }}
          >
            {leftListTitle}
          </p>
          <ol className={compact ? "space-y-1" : "space-y-1.5"}>
            {leftListItems.map((item, i) => (
              <li
                key={`${item.label}-${i}`}
                className="flex items-baseline justify-between gap-1.5"
              >
                <span
                  className="font-sans font-bold truncate"
                  style={{
                    color: inkPrimary,
                    fontSize: compact ? "11.5px" : "13px",
                  }}
                >
                  <span
                    className="font-mono font-normal mr-1.5"
                    style={{ color: theme.muted, fontSize: compact ? "9px" : "10px" }}
                  >
                    {i + 1}
                  </span>
                  {item.label}
                </span>
                <span
                  className="font-mono flex-shrink-0"
                  style={{ color: theme.muted, fontSize: compact ? "8.5px" : "9.5px" }}
                >
                  {item.meta}
                </span>
              </li>
            ))}
          </ol>
        </div>

        {/* Right Column: Key Stats Stack */}
        <div className="text-left flex flex-col justify-between gap-2">
          <div>
            <p
              className="font-mono uppercase tracking-[0.2em]"
              style={{ color: theme.muted, fontSize: compact ? "8px" : "9px" }}
            >
              MESSAGES
            </p>
            <p
              className="font-condensed leading-[0.95] mt-0.5"
              style={{
                color: inkPrimary,
                fontSize: compact ? "26px" : "32px",
              }}
            >
              {totalMsgs}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <p
                className="font-mono uppercase tracking-[0.16em]"
                style={{ color: theme.muted, fontSize: compact ? "7.5px" : "8.5px" }}
              >
                PEAK HOUR
              </p>
              <p
                className="font-display font-bold mt-0.5"
                style={{ color: inkPrimary, fontSize: compact ? "12px" : "14px" }}
              >
                {peakHour}
              </p>
            </div>
            <div>
              <p
                className="font-mono uppercase tracking-[0.16em]"
                style={{ color: theme.muted, fontSize: compact ? "7.5px" : "8.5px" }}
              >
                FIRST SPARK
              </p>
              <p
                className="font-display font-bold truncate mt-0.5"
                style={{ color: inkPrimary, fontSize: compact ? "12px" : "14px" }}
              >
                {firstSpark}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <p
                className="font-mono uppercase tracking-[0.16em]"
                style={{ color: theme.muted, fontSize: compact ? "7.5px" : "8.5px" }}
              >
                PEAK MONTH
              </p>
              <p
                className="font-sans font-bold truncate mt-0.5"
                style={{ color: inkSubtle, fontSize: compact ? "11px" : "12.5px" }}
              >
                {peakMonth}
              </p>
            </div>
            <div>
              <p
                className="font-mono uppercase tracking-[0.16em]"
                style={{ color: theme.muted, fontSize: compact ? "7.5px" : "8.5px" }}
              >
                {isGroup ? "STREAK" : "BOND SCORE"}
              </p>
              <p
                className="font-sans font-bold mt-0.5"
                style={{ color: theme.accent, fontSize: compact ? "11px" : "12.5px" }}
              >
                {isGroup
                  ? `${session.value}${session.unit === "hrs" ? "h" : "m"}`
                  : `${Math.round(drawData.friendship_score ?? 75)} / 100`}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Emojis + Watermark Strip */}
      <div className="relative z-20 flex items-center justify-between gap-2 pt-1">
        <div className="flex items-center gap-1.5">
          {topEmojis.map((emoji, idx) => (
            <span
              key={`${emoji}-${idx}`}
              style={{ fontSize: compact ? "16px" : "20px", lineHeight: 1 }}
            >
              {emoji}
            </span>
          ))}
        </div>

        <span
          className="font-mono uppercase tracking-[0.2em]"
          style={{
            color: theme.muted,
            fontSize: compact ? "8px" : "9px",
          }}
        >
          OURCHATSTORY.CO
        </span>
      </div>
    </div>
  );
};
