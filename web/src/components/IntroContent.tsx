"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  IoArrowForward,
  IoCloudUploadOutline,
  IoLogoAndroid,
  IoLogoApple,
  IoPlay,
  IoShieldCheckmarkOutline,
  IoSparkles,
  IoCodeSlash,
  IoClose,
  IoDownloadOutline,
} from "react-icons/io5";
import { FaTwitter, FaInstagram, FaGithub, FaCoffee } from "react-icons/fa";
import SupportersModal from "./SupportersModal";
import { BMC_TOKEN } from "@/lib/constants";
import { BMCSupporterData, BMCSubscriptionData, Supporter } from "@/types/supporters";
import { ThermalAurora } from "./v6/ThermalAurora";
import { FilmGrain } from "./v6/FilmGrain";
import { Navbar } from "./v6/Navbar";
import { BrandLogo } from "./v6/BrandLogo";
import { ThermalWaveform } from "./v6/ThermalWaveform";
import { InteractiveTiltCard } from "./v6/InteractiveTiltCard";
import { sample } from "@/data/sampleResponse";
import { normalizeHourlyData } from "@/utils/parser";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export interface IntroContentProps {
  onFileSelect: (file: File | File[]) => void;
  onLaunchDemo: (startSlide?: number) => void;
  onOpenUploader: () => void;
  uploadError: string | null;
  onDismissError: () => void;
  deferredPrompt: Event | null;
  isSuccessfulPWAInstall: boolean;
  setIsSuccessfulPWAInstall: (success: boolean) => void;
}

const SAMPLE_WAVE = normalizeHourlyData(sample.hourly_count).map((h) => h.count);

export const IntroContent: React.FC<IntroContentProps> = ({
  onFileSelect,
  onLaunchDemo,
  onOpenUploader,
  uploadError,
  onDismissError,
  deferredPrompt,
  isSuccessfulPWAInstall,
  setIsSuccessfulPWAInstall,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const guideRef = useRef<HTMLElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [showSupporters, setShowSupporters] = useState(false);
  const [supporters, setSupporters] = useState<Supporter[]>([]);
  const [loadingSupporters, setLoadingSupporters] = useState(false);
  const [hoveredHour, setHoveredHour] = useState<number | null>(null);

  const [osTab, setOsTab] = useState<"android" | "ios">(() => {
    if (typeof navigator === "undefined") return "ios";
    const isApple =
      /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.userAgent.includes("Mac") && "ontouchend" in document);
    return isApple ? "ios" : "android";
  });

  const triggerFilePicker = () => {
    fileInputRef.current?.click();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const files = e.dataTransfer?.files;
    if (files && files.length > 0) {
      onFileSelect(files[0]);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onFileSelect(file);
    }
    e.target.value = "";
  };

  const fetchSupporters = async () => {
    if (supporters.length > 0) {
      setShowSupporters(true);
      return;
    }

    setLoadingSupporters(true);
    try {
      const headers = {
        Authorization: `Bearer ${BMC_TOKEN}`,
      };
      const [supportersRes, subscriptionsRes] = await Promise.all([
        fetch("https://developers.buymeacoffee.com/api/v1/supporters", { headers }),
        fetch("https://developers.buymeacoffee.com/api/v1/subscriptions?status=active", {
          headers,
        }),
      ]);

      const supportersData = await supportersRes.json();
      const subscriptionsData = await subscriptionsRes.json();

      const mappedSupporters = (supportersData.data || []).map((s: BMCSupporterData) => ({
        supporter_name: s.supporter_name || s.payer_name || "Anonymous",
        support_coffees: s.support_coffees,
        support_note: s.support_note,
        support_amount: (parseFloat(s.support_coffee_price || "5") || 5) * s.support_coffees,
      }));

      const mappedSubscriptions = (subscriptionsData.data || []).map(
        (s: BMCSubscriptionData) => ({
          supporter_name: s.payer_name || "Anonymous",
          support_coffees: s.subscription_coffee_num,
          support_note: s.subscription_message,
          support_amount:
            (parseFloat(s.subscription_coffee_price || "5") || 5) *
            s.subscription_coffee_num,
        })
      );

      const allSupporters = [...mappedSupporters, ...mappedSubscriptions];
      if (allSupporters.length > 0) {
        setSupporters(allSupporters);
      }
    } catch (error) {
      console.error("Error fetching supporters:", error);
    } finally {
      setLoadingSupporters(false);
      setShowSupporters(true);
    }
  };

  const scrollToGuide = () => {
    guideRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const androidSteps = isSuccessfulPWAInstall
    ? [
        { num: "01", title: "Open any chat", desc: "Launch WhatsApp and pick a 1:1 or group conversation." },
        { num: "02", title: "Export Without Media", desc: "Tap the three dots (⋮) → More → Export chat → Without media." },
        { num: "03", title: "Share directly", desc: "Choose OurChatStory from Android's share sheet to unwrap instantly." },
      ]
    : [
        { num: "01", title: "Open any chat", desc: "Launch WhatsApp and pick a 1:1 or group conversation." },
        { num: "02", title: "Export Without Media", desc: "Tap the three dots (⋮) → More → Export chat → Without media." },
        { num: "03", title: "Drop .zip or .txt", desc: "Drop the exported archive into the bar above to unwrap your 2026 story." },
      ];

  const iosSteps = [
    { num: "01", title: "Open contact info", desc: "Open a WhatsApp chat and tap the contact or group name at the top." },
    { num: "02", title: "Export Without Media", desc: "Scroll down, tap Export Chat, and select Without Media." },
    { num: "03", title: "Save & Drop .zip", desc: "Tap Save to Files, then drop the .zip file right into OurChatStory." },
  ];

  const activeSteps = osTab === "ios" ? iosSteps : androidSteps;

  return (
    <div
      className="relative min-h-screen w-full overflow-x-clip bg-[#06060a]"
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={(e) => {
        if (e.currentTarget === e.target) setIsDragging(false);
      }}
      onDrop={handleDrop}
    >
      {/* Hidden global file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".zip,.txt,text/plain,application/zip"
        className="hidden"
        onChange={handleFileInput}
      />

      {/* ============================================================
          SECTION 1: FULL-BLEED THERMAL AURORA HERO (Reference 1)
         ============================================================ */}
      <section className="relative min-h-[100svh] flex flex-col justify-between overflow-hidden pb-0">
        {/* Live Canvas Thermal Aurora Backdrop */}
        <div className="absolute inset-0 z-0">
          <ThermalAurora variant="hero" interactive />
          {/* Vignette fade into obsidian bottom */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-[#06060a]/35 via-transparent to-[#06060a]"
          />
          <FilmGrain opacity={0.11} />
        </div>

        {/* Floating Obsidian Glass Navbar */}
        <Navbar onOpenSupport={fetchSupporters} onScrollToGuide={scrollToGuide} />

        {/* Center Hero Typography + Inline Drop Pill */}
        <div className="relative z-20 w-full max-w-6xl mx-auto px-5 pt-10 sm:pt-14 pb-4 text-center flex flex-col items-center">
          <motion.h1
            initial={{ opacity: 0, scale: 0.96, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
            className="font-display font-black uppercase tracking-[-0.04em] leading-[0.95] text-[clamp(1.75rem,5.2vw,4.5rem)] sm:whitespace-nowrap text-chromatic-halo select-none"
          >
            WHATSAPP WRAPPED
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.16 }}
            className="mt-4 max-w-md text-sm sm:text-base text-white/85 font-medium drop-shadow-[0_2px_12px_rgba(0,0,0,0.7)]"
          >
            Your year in texts, turned into a story.
          </motion.p>

          {/* Direct Inline Frosted Drop Pill (Reference 1 signature CTA) */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.25 }}
            className="mt-6 w-full max-w-xl"
          >
            <div
              role="button"
              tabIndex={0}
              onClick={triggerFilePicker}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") triggerFilePicker();
              }}
              className={`glass-pill rounded-full p-2 pl-5 sm:pl-7 flex items-center justify-between gap-3 transition-all duration-300 cursor-pointer group ${
                isDragging
                  ? "ring-2 ring-[#2eff8a] scale-[1.02] bg-[#121628]/85"
                  : "hover:border-white/30 hover:bg-[#141626]/75"
              }`}
            >
              <div className="flex items-center gap-3 min-w-0 text-left">
                <IoCloudUploadOutline
                  className={`w-5 h-5 flex-shrink-0 transition-colors ${
                    isDragging ? "text-[#2eff8a]" : "text-white/60 group-hover:text-white"
                  }`}
                />
                <span className="text-sm sm:text-base text-white/75 group-hover:text-white/95 truncate transition-colors">
                  {isDragging
                    ? "Release to unwrap your story..."
                    : "Drop your WhatsApp .zip or .txt export"}
                </span>
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  triggerFilePicker();
                }}
                className="flex-shrink-0 bg-white text-[#06060a] font-semibold text-xs sm:text-sm px-5 sm:px-6 py-3 rounded-full hover:scale-[1.03] active:scale-[0.98] transition-transform shadow-[0_6px_25px_rgba(255,255,255,0.28)] cursor-pointer"
              >
                Unwrap Story
              </button>
            </div>

            {/* Inline Upload Error Banner */}
            {uploadError && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-3 mx-auto max-w-lg px-4 py-2.5 rounded-2xl bg-[#2a0c12]/90 border border-[#ff4d4d]/40 backdrop-blur-md flex items-center justify-between gap-3 text-left"
              >
                <p className="text-xs sm:text-sm text-[#ffb4b4]">{uploadError}</p>
                <button
                  type="button"
                  onClick={onDismissError}
                  aria-label="Dismiss error"
                  className="text-white/60 hover:text-white p-1 cursor-pointer"
                >
                  <IoClose size={16} />
                </button>
              </motion.div>
            )}

            {/* Quick Secondary Actions */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-3 text-xs sm:text-sm">
              <button
                type="button"
                onClick={() => onLaunchDemo(0)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-black/45 hover:bg-black/65 border border-white/15 hover:border-white/30 text-white/90 backdrop-blur-md transition-all cursor-pointer"
              >
                <IoPlay size={12} className="text-[#2eff8a]" />
                Preview Demo Story
              </button>
              <button
                type="button"
                onClick={onOpenUploader}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-black/35 hover:bg-black/55 border border-white/10 hover:border-white/25 text-white/75 hover:text-white backdrop-blur-md transition-all cursor-pointer"
              >
                How to export?
                <IoArrowForward size={13} />
              </button>
            </div>
          </motion.div>
        </div>

        {/* ============================================================
            3-CARD FANNED HERO SHOWCASE (Reference 1 Composition)
           ============================================================ */}
        <motion.div
          initial={{ opacity: 0, y: 45 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-20 w-full max-w-4xl mx-auto px-4 pt-2 flex items-end justify-center"
        >
          <div className="relative flex items-end justify-center w-full max-w-[760px] h-[270px] sm:h-[325px]">
            {/* Left Tilted Card — 3D Chrome Bubbles */}
            <div
              onClick={() => onLaunchDemo(0)}
              className="hidden sm:block absolute left-4 md:left-10 bottom-[-26px] w-[220px] md:w-[240px] h-[285px] md:h-[310px] -rotate-[11deg] hover:-rotate-[6deg] hover:-translate-y-4 transition-all duration-500 cursor-pointer z-10"
            >
              <div className="w-full h-full rounded-[26px] bg-[#0b0a14] border border-white/15 shadow-[0_24px_60px_rgba(0,0,0,0.75)] overflow-hidden relative flex flex-col items-center justify-center p-5">
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-[radial-gradient(circle_at_60%_55%,rgba(124,77,255,0.52),rgba(76,141,255,0.2)_45%,transparent_75%)]"
                />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/assets/v6/chrome-bubbles.png"
                  alt="3D liquid chrome chat bubbles"
                  className="relative z-10 w-[86%] h-auto object-contain animate-chrome-float drop-shadow-[0_18px_28px_rgba(0,0,0,0.65)]"
                />
                <span className="relative z-10 mt-2 font-mono text-[9px] tracking-[0.22em] text-white/60 uppercase">
                  STARRING YOU
                </span>
                <FilmGrain opacity={0.09} />
              </div>
            </div>

            {/* Center Prominent Card — Live Interactive Thermal Waveform */}
            <div className="relative z-30">
              <InteractiveTiltCard
                maxTilt={7}
                onClick={() => onLaunchDemo(3)}
                className="w-[265px] sm:w-[285px] h-[295px] sm:h-[330px] rounded-[26px] bg-[#08080e] border border-white/18 shadow-[0_28px_80px_rgba(0,0,0,0.92)] overflow-hidden cursor-pointer flex flex-col justify-between p-5"
              >
                {/* Top Telemetry Bar */}
                <div className="flex items-start justify-between font-mono text-[10px] text-white/60">
                  <div>
                    <div className="text-[9px] tracking-widest uppercase text-white/45">
                      Waveform
                    </div>
                    <div className="text-white font-semibold text-xs mt-0.5">
                      {hoveredHour !== null
                        ? `${hoveredHour === 0 ? 12 : hoveredHour > 12 ? hoveredHour - 12 : hoveredHour} ${hoveredHour >= 12 ? "PM" : "AM"}`
                        : "Peak 2 PM"}
                    </div>
                  </div>
                  <div className="flex gap-4 text-right">
                    <div>
                      <div className="text-[9px] tracking-widest uppercase text-white/45">
                        Reply
                      </div>
                      <div className="text-white font-semibold text-xs mt-0.5">13.2s</div>
                    </div>
                    <div>
                      <div className="text-[9px] tracking-widest uppercase text-white/45">
                        Streak
                      </div>
                      <div className="text-white font-semibold text-xs mt-0.5">28d</div>
                    </div>
                  </div>
                </div>

                {/* Center Real-Data Thermal Waveform */}
                <div className="my-auto -mx-2">
                  <ThermalWaveform
                    values={SAMPLE_WAVE}
                    height={150}
                    interactive
                    onPointHover={setHoveredHour}
                  />
                </div>

                {/* Bottom Telemetry Readout */}
                <div className="flex items-end justify-between font-mono">
                  <div>
                    <div className="text-[9px] tracking-widest uppercase text-white/45">
                      Total Messages
                    </div>
                    <div className="text-white font-bold text-sm mt-0.5">
                      {hoveredHour !== null
                        ? `${SAMPLE_WAVE[hoveredHour] ?? 0} msgs`
                        : "22,328"}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[9px] tracking-widest uppercase text-white/45">
                      Chemistry
                    </div>
                    <div className="text-[#2eff8a] font-bold text-sm mt-0.5">79 / 100</div>
                  </div>
                </div>

                <FilmGrain opacity={0.07} />
              </InteractiveTiltCard>
            </div>

            {/* Right Tilted Card — Bold Condensed Editorial Poster */}
            <div
              onClick={() => onLaunchDemo(10)}
              className="hidden sm:block absolute right-4 md:right-10 bottom-[-26px] w-[220px] md:w-[240px] h-[285px] md:h-[310px] rotate-[11deg] hover:rotate-[6deg] hover:-translate-y-4 transition-all duration-500 cursor-pointer z-10"
            >
              <div className="w-full h-full rounded-[26px] bg-[#0b0a14] border border-white/15 shadow-[0_24px_60px_rgba(0,0,0,0.75)] overflow-hidden relative flex flex-col justify-between p-5">
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-[radial-gradient(circle_at_35%_65%,rgba(124,77,255,0.68),rgba(46,255,138,0.22)_52%,rgba(8,8,14,0.95)_88%)]"
                />
                <span className="relative z-10 font-mono text-[9px] tracking-[0.22em] text-white/75 uppercase">
                  2026 WRAPPED
                </span>
                <div className="relative z-10 font-condensed uppercase text-[34px] md:text-[38px] leading-[0.88] tracking-tight text-[#07070c] drop-shadow-[0_0_16px_rgba(184,196,255,0.65)]">
                  EVERY TEXT
                  <br />
                  EVERY SPARK
                  <br />
                  EVERY SILENCE
                  <br />
                  UNWRAPPED.
                </div>
                <div className="relative z-10 flex items-center justify-between text-[10px] font-mono text-white/80">
                  <span>13 CARDS</span>
                  <span>9:16 + PDF</span>
                </div>
                <FilmGrain opacity={0.09} />
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* ============================================================
          SECTION 2: INTERACTIVE STORY CARD SHOWCASE (Refs 2 & 5)
         ============================================================ */}
      <section className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 pt-24 pb-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <p className="font-mono text-xs tracking-[0.22em] uppercase text-white/45 mb-3">
              INSIDE YOUR STORY
            </p>
            <h2 className="font-display font-bold text-3xl sm:text-5xl tracking-tight text-white leading-[1.05]">
              See what&apos;s inside.
            </h2>
          </div>
          <div className="flex flex-col sm:items-end gap-3">
            <p className="text-sm sm:text-base text-[#9194aa] max-w-md md:text-right">
              13 story cards built from your actual chat history. Click any card to preview.
            </p>
            <button
              type="button"
              onClick={() => onLaunchDemo(0)}
              className="inline-flex items-center gap-2 text-xs font-mono tracking-widest uppercase text-white hover:text-[#2eff8a] transition-colors cursor-pointer"
            >
              Launch full demo <IoArrowForward />
            </button>
          </div>
        </div>

        {/* Horizontal Interactive Story Deck */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
          {/* Preview 1: Cover Card (Ref 2 Card 1) */}
          <InteractiveTiltCard
            onClick={() => onLaunchDemo(0)}
            className="w-full aspect-[9/15] rounded-[26px] overflow-hidden relative cursor-pointer border border-white/15 shadow-2xl aurora-static-cover flex flex-col items-center justify-between py-6 px-4"
          >
            <span className="font-condensed text-[52px] leading-[0.85] tracking-tight text-[#06060a] uppercase z-10">
              SHAYNE
            </span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/v6/chrome-bubbles.png"
              alt="Starring card preview"
              className="w-[74%] h-auto object-contain z-10 animate-chrome-float drop-shadow-[0_14px_24px_rgba(0,0,0,0.45)]"
            />
            <div className="text-center z-10">
              <div className="font-condensed text-[46px] leading-[0.85] tracking-tight text-[#06060a] uppercase">
                COURTNEY
              </div>
              <div className="font-mono text-[10px] tracking-[0.2em] text-[#06060a]/80 mt-2 uppercase font-semibold">
                443 MESSAGES
              </div>
            </div>
            <FilmGrain opacity={0.1} />
          </InteractiveTiltCard>

          {/* Preview 2: First Spark (Ref 2 Card 2) */}
          <InteractiveTiltCard
            onClick={() => onLaunchDemo(2)}
            className="w-full aspect-[9/15] rounded-[26px] overflow-hidden relative cursor-pointer border border-white/12 shadow-2xl bg-[#0a0a10] flex flex-col items-center justify-between py-7 px-5 text-center"
          >
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[radial-gradient(circle_at_50%_46%,rgba(124,77,255,0.48),rgba(76,141,255,0.14)_48%,transparent_76%)]"
            />
            <div className="relative z-10">
              <div className="font-mono text-[10px] tracking-[0.24em] text-[#b8c4ff] uppercase">
                FIRST SPARK
              </div>
              <div className="font-display font-bold text-3xl text-violet-glow mt-1.5">
                Shayne
              </div>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/v6/chrome-bolt.png"
              alt="First spark chrome lightning bolt"
              className="relative z-10 w-[52%] h-auto object-contain animate-chrome-float drop-shadow-[0_20px_30px_rgba(124,77,255,0.4)]"
            />
            <p className="relative z-10 text-base font-medium text-white/95 leading-snug">
              Texted first <span className="font-bold text-white">68%</span>
              <br />
              of the time
            </p>
            <FilmGrain opacity={0.09} />
          </InteractiveTiltCard>

          {/* Preview 3: Peak Rhythm (Ref 2 Card 3) */}
          <InteractiveTiltCard
            onClick={() => onLaunchDemo(3)}
            className="w-full aspect-[9/15] rounded-[26px] overflow-hidden relative cursor-pointer border border-white/12 shadow-2xl bg-[#07070c] flex flex-col justify-between py-7 px-5"
          >
            <div className="relative z-10 flex items-start justify-between">
              <span className="font-condensed text-[54px] leading-[0.88] text-white uppercase">
                2 PM
              </span>
              <span className="font-mono text-[10px] tracking-[0.2em] text-white/65 uppercase text-right leading-relaxed pt-1">
                PEAK
                <br />
                RHYTHM
              </span>
            </div>
            <div className="relative z-10 -mx-5 my-auto">
              <ThermalWaveform values={SAMPLE_WAVE} height={175} />
            </div>
            <div className="relative z-10 text-center">
              <p className="text-lg font-medium text-white leading-tight">
                Daytime
                <br />
                chatters
              </p>
            </div>
            <FilmGrain opacity={0.08} />
          </InteractiveTiltCard>

          {/* Preview 4: 73 Days of Static (Ref 2 Card 4) */}
          <InteractiveTiltCard
            onClick={() => onLaunchDemo(7)}
            className="w-full aspect-[9/15] rounded-[26px] overflow-hidden relative cursor-pointer border border-white/12 shadow-2xl bg-[#0b1f25] flex flex-col items-center justify-between py-7 px-5 text-center"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/v6/place-rainy-window.jpg"
              alt="Rainy window 35mm film photograph"
              className="absolute inset-0 w-full h-full object-cover opacity-80"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-b from-[#0b232a]/92 via-transparent to-[#091c22]/95"
            />
            <div className="relative z-10 mt-1">
              <div className="font-display font-bold text-2xl leading-tight text-[#b8f2d0]">
                73 days
                <br />
                of static
              </div>
              <div className="font-mono text-[11px] text-[#b8f2d0]/75 mt-2">
                March 20 – June 1
              </div>
            </div>
            <div className="relative z-10 bg-white text-[#06060a] font-semibold text-xs px-5 py-2.5 rounded-full shadow-lg">
              Share story
            </div>
            <FilmGrain opacity={0.1} />
          </InteractiveTiltCard>
        </div>

        {/* Mini Atmospheric Places Teaser Strip (Reference 5 Nod) */}
        <div className="mt-10 glass-panel rounded-3xl p-6 sm:p-8 flex flex-col lg:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="flex -space-x-4">
              {[
                "/assets/v6/place-golden-pool.jpg",
                "/assets/v6/place-midnight-diner.jpg",
                "/assets/v6/place-subway-midnight.jpg",
                "/assets/v6/place-london-library.jpg",
              ].map((src, i) => (
                <div
                  key={src}
                  className="w-12 h-16 rounded-xl overflow-hidden border border-white/25 shadow-lg"
                  style={{ transform: `rotate(${(i - 1.5) * 6}deg)` }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="Chat atmosphere" className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.22em] text-[#2eff8a] uppercase">
                <IoSparkles /> NEW
              </div>
              <h3 className="font-display font-bold text-lg sm:text-xl text-white mt-0.5">
                Bond Status & Chat Places
              </h3>
              <p className="text-xs sm:text-sm text-[#9194aa] mt-0.5">
                See what kind of friendship you actually have—and the place that matches your chat.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onLaunchDemo(10)}
            className="flex-shrink-0 bg-white text-[#06060a] font-semibold text-sm px-6 py-3 rounded-full hover:scale-[1.03] active:scale-[0.98] transition-transform cursor-pointer"
          >
            See Chemistry & Place
          </button>
        </div>
      </section>

      {/* ============================================================
          SECTION 3: 3-STEP EXPORT GUIDE (iOS / Android)
         ============================================================ */}
      <section
        ref={guideRef}
        id="how-it-works"
        className="relative z-10 max-w-6xl mx-auto px-5 sm:px-8 py-20"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-10">
          <div>
            <p className="font-mono text-xs tracking-[0.22em] uppercase text-white/45 mb-3">
              HOW IT WORKS
            </p>
            <h2 className="font-display font-bold text-3xl sm:text-4xl tracking-tight text-white">
              From WhatsApp to Story.
            </h2>
          </div>

          {/* iOS / Android Segmented Pill */}
          <div className="inline-flex p-1 rounded-full bg-white/[0.06] border border-white/10 self-start">
            <button
              type="button"
              onClick={() => setOsTab("ios")}
              className={`px-5 py-2 rounded-full text-xs sm:text-sm font-semibold flex items-center gap-2 transition-all cursor-pointer ${
                osTab === "ios"
                  ? "bg-white text-[#06060a] shadow-md"
                  : "text-white/65 hover:text-white"
              }`}
            >
              <IoLogoApple size={15} /> iOS
            </button>
            <button
              type="button"
              onClick={() => setOsTab("android")}
              className={`px-5 py-2 rounded-full text-xs sm:text-sm font-semibold flex items-center gap-2 transition-all cursor-pointer ${
                osTab === "android"
                  ? "bg-white text-[#06060a] shadow-md"
                  : "text-white/65 hover:text-white"
              }`}
            >
              <IoLogoAndroid size={15} /> Android
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {activeSteps.map((step, i) => (
            <motion.div
              key={`${osTab}-${step.num}`}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.45, delay: i * 0.08 }}
              className="glass-panel rounded-3xl p-6 sm:p-7 relative overflow-hidden group hover:border-white/25 transition-colors"
            >
              <div
                aria-hidden="true"
                className="absolute -top-12 -right-12 w-32 h-32 rounded-full opacity-25 blur-2xl transition-opacity group-hover:opacity-45"
                style={{
                  background:
                    i === 0 ? "#ff4d4d" : i === 1 ? "#2eff8a" : "#7c4dff",
                }}
              />
              <span className="font-mono text-xs tracking-[0.22em] text-white/50">
                STEP // {step.num}
              </span>
              <h3 className="font-display font-bold text-lg text-white mt-3">
                {step.title}
              </h3>
              <p className="text-sm text-[#9194aa] mt-2 leading-relaxed">
                {step.desc}
              </p>
            </motion.div>
          ))}
        </div>

        {/* PWA Install Shortcut (Android) + Upload CTA */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            onClick={triggerFilePicker}
            className="bg-white text-[#06060a] font-semibold text-sm px-7 py-3.5 rounded-full hover:scale-[1.03] active:scale-[0.98] transition-transform inline-flex items-center gap-2 shadow-[0_8px_30px_rgba(255,255,255,0.2)] cursor-pointer"
          >
            <IoCloudUploadOutline size={18} />
            Select .zip or .txt file
          </button>

          {osTab === "android" && deferredPrompt && !isSuccessfulPWAInstall && (
            <button
              type="button"
              onClick={async () => {
                const promptEvent = deferredPrompt as BeforeInstallPromptEvent;
                promptEvent.prompt();
                const { outcome } = await promptEvent.userChoice;
                if (outcome === "accepted") {
                  setIsSuccessfulPWAInstall(true);
                }
              }}
              className="glass-panel text-white font-semibold text-sm px-6 py-3.5 rounded-full hover:border-[#2eff8a]/50 transition-colors inline-flex items-center gap-2 cursor-pointer"
            >
              <IoDownloadOutline size={17} className="text-[#2eff8a]" />
              Install App for 1-Tap Share
            </button>
          )}
        </div>
      </section>

      {/* ============================================================
          SECTION 4: PRIVACY & OPEN-SOURCE BENTO
         ============================================================ */}
      <section className="relative z-10 max-w-6xl mx-auto px-5 sm:px-8 py-20">
        <p className="font-mono text-xs tracking-[0.22em] uppercase text-white/45 mb-3">
          PRIVACY
        </p>
        <h2 className="font-display font-bold text-3xl sm:text-4xl tracking-tight text-white mb-10">
          Your chats stay yours.
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Hero Padlock Card */}
          <div className="lg:col-span-7 glass-panel rounded-3xl p-7 sm:p-9 relative overflow-hidden flex flex-col sm:flex-row items-center gap-7">
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[radial-gradient(circle_at_25%_50%,rgba(124,77,255,0.32),transparent_65%)]"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/v6/chrome-padlock.png"
              alt="3D iridescent chrome padlock"
              className="relative z-10 w-36 sm:w-44 h-auto object-contain animate-chrome-float drop-shadow-[0_18px_32px_rgba(0,0,0,0.6)]"
            />
            <div className="relative z-10 text-center sm:text-left">
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.22em] text-[#2eff8a] uppercase">
                <IoShieldCheckmarkOutline size={14} /> ZERO DATABASE POLICY
              </span>
              <h3 className="font-display font-bold text-2xl text-white mt-2">
                We don&apos;t even own a database.
              </h3>
              <p className="text-sm text-[#9194aa] mt-3 leading-relaxed">
                Your chat export is analyzed transiently in memory and immediately discarded
                the moment your story renders. No accounts, no saved messages, no wordclouds
                stored.
              </p>
              <Link
                href="/privacy"
                className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-widest text-white mt-5 hover:text-[#2eff8a] transition-colors"
              >
                Read Privacy Policy <IoArrowForward />
              </Link>
            </div>
          </div>

          {/* Right Stacked Cards */}
          <div className="lg:col-span-5 flex flex-col gap-5">
            <div className="glass-panel rounded-3xl p-7 flex-1 flex flex-col justify-between">
              <div>
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.22em] text-[#b8c4ff] uppercase">
                  <IoCodeSlash size={14} /> VERIFIABLE CODE
                </span>
                <h3 className="font-display font-bold text-xl text-white mt-2">
                  100% Open Source
                </h3>
                <p className="text-sm text-[#9194aa] mt-2 leading-relaxed">
                  Audit every line of the FastAPI parser and Next.js story engine yourself on
                  GitHub.
                </p>
              </div>
              <a
                href="https://github.com/OurChatStory/OurChatStory"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-white mt-5 hover:text-[#b8c4ff] transition-colors"
              >
                <FaGithub size={15} /> Inspect Repository <IoArrowForward />
              </a>
            </div>

            <div className="glass-panel rounded-3xl p-7 flex-1 flex flex-col justify-between">
              <div>
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.22em] text-[#ff8c3b] uppercase">
                  <FaCoffee size={13} /> INDEPENDENTLY RUN
                </span>
                <h3 className="font-display font-bold text-xl text-white mt-2">
                  Free & Ad-Free Forever
                </h3>
                <p className="text-sm text-[#9194aa] mt-2 leading-relaxed">
                  Kept online by coffee-fueled community supporters.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-4 mt-5">
                <a
                  href="https://www.buymeacoffee.com/whatsappwrapped"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-white text-[#06060a] font-semibold text-xs px-4 py-2 rounded-full hover:scale-105 transition-transform"
                >
                  Buy us a coffee ☕
                </a>
                <button
                  type="button"
                  onClick={fetchSupporters}
                  disabled={loadingSupporters}
                  className="text-xs font-mono uppercase tracking-wider text-white/70 hover:text-white transition-colors cursor-pointer disabled:opacity-50"
                >
                  {loadingSupporters ? "Loading..." : "Meet supporters →"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 5: HORIZON FOOTER
         ============================================================ */}
      <footer className="relative z-10 border-t border-white/10 mt-10">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex flex-col items-center md:items-start gap-2">
            <div className="flex items-center gap-2.5">
              <BrandLogo size={24} />
              <span className="font-semibold text-white tracking-tight">ourchatstory</span>
              <span className="font-mono text-[10px] tracking-[0.18em] text-white/45 uppercase">
                WHATSAPP WRAPPED 2026
              </span>
            </div>
            <p className="text-xs text-[#9194aa]">
              100% Private · Zero Data Stored · Open Source
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-[#9194aa]">
            <Link href="/privacy" className="hover:text-white transition-colors">
              Privacy
            </Link>
            <Link href="/blogs" className="hover:text-white transition-colors">
              Blogs
            </Link>
            <a
              href="https://github.com/OurChatStory/OurChatStory"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors"
            >
              GitHub
            </a>
            <button
              type="button"
              onClick={fetchSupporters}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Supporters
            </button>
            <div className="flex items-center gap-2 pl-2 border-l border-white/10">
              <a
                href="https://twitter.com/ourchatstory"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Twitter"
                className="p-2 text-white/60 hover:text-white hover:bg-white/10 rounded-full transition-colors"
              >
                <FaTwitter size={14} />
              </a>
              <a
                href="https://www.instagram.com/ourchatstory.co/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="p-2 text-white/60 hover:text-white hover:bg-white/10 rounded-full transition-colors"
              >
                <FaInstagram size={14} />
              </a>
            </div>
          </div>
        </div>
      </footer>

      <SupportersModal
        isOpen={showSupporters}
        onClose={() => setShowSupporters(false)}
        supporters={supporters}
        loading={loadingSupporters}
      />
    </div>
  );
};
