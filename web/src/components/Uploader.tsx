"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  IoClose,
  IoCloudUploadOutline,
  IoLogoAndroid,
  IoLogoApple,
  IoPlay,
  IoDownloadOutline,
} from "react-icons/io5";
import { ThermalAurora } from "./v6/ThermalAurora";
import { FilmGrain } from "./v6/FilmGrain";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const LOADER_PHRASES = [
  "Reading your WhatsApp export...",
  "Finding your busiest hours...",
  "Checking who texts first...",
  "Counting your top emojis...",
  "Mapping your year together...",
  "Putting your WhatsApp Wrapped together...",
];

export const CinematicLoader: React.FC = () => {
  const [phraseIdx, setPhraseIdx] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setPhraseIdx((i) => (i + 1) % LOADER_PHRASES.length);
    }, 1800);
    return () => clearInterval(id);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[2000] bg-[#06060a] flex flex-col items-center justify-center p-6 overflow-hidden"
    >
      <div className="absolute inset-0 opacity-75">
        <ThermalAurora variant="subtle" interactive={false} />
        <FilmGrain opacity={0.1} />
      </div>

      <div className="relative z-10 flex flex-col items-center text-center max-w-md">
        {/* Pulsing Orbital Ring + Levitating 3D Chrome Bubbles */}
        <div className="relative w-44 h-44 flex items-center justify-center mb-8">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
            className="absolute inset-0 rounded-full p-[2px] bg-gradient-to-tr from-[#ff4d4d] via-[#2eff8a] to-[#7c4dff] opacity-80"
          >
            <div className="w-full h-full rounded-full bg-[#06060a]" />
          </motion.div>

          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/assets/v6/chrome-bubbles.png"
            alt="Unwrapping story"
            className="relative z-10 w-28 h-28 object-contain animate-chrome-float"
          />
        </div>

        <span className="font-mono text-[11px] tracking-[0.28em] uppercase text-[#2eff8a] mb-3">
          UNWRAPPING // 2026
        </span>

        <div className="h-14 flex items-center justify-center">
          <AnimatePresence mode="wait">
            <motion.p
              key={phraseIdx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.35 }}
              className="font-display font-semibold text-lg sm:text-xl text-white"
            >
              {LOADER_PHRASES[phraseIdx]}
            </motion.p>
          </AnimatePresence>
        </div>

        <p className="text-xs text-[#9194aa] mt-3">
          Processed strictly in memory · Never stored on any server
        </p>
      </div>
    </motion.div>
  );
};

interface UploaderProps {
  onFileSelect: (file: File | File[]) => void;
  onLaunchDemo: () => void;
  onClose: () => void;
  error: string | null;
  deferredPrompt: Event | null;
  isSuccessfulPWAInstall: boolean;
  setIsSuccessfulPWAInstall: (success: boolean) => void;
}

const Uploader: React.FC<UploaderProps> = ({
  onFileSelect,
  onLaunchDemo,
  onClose,
  error,
  deferredPrompt,
  isSuccessfulPWAInstall,
  setIsSuccessfulPWAInstall,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  const [tabIndex, setTabIndex] = useState(() => {
    if (typeof navigator === "undefined") return 1;
    const isApple =
      /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.userAgent.includes("Mac") && "ontouchend" in document);
    return isApple ? 1 : 0;
  });

  const androidSteps = isSuccessfulPWAInstall
    ? [
        "Open any chat in WhatsApp",
        "Tap three dots (⋮) → More → Export chat",
        "Choose 'Without media'",
        "Share directly to the OurChatStory app",
      ]
    : [
        "Open any chat in WhatsApp",
        "Tap three dots (⋮) → More → Export chat",
        "Choose 'Without media'",
        "Upload the .zip or .txt file below",
      ];

  const iosSteps = [
    "Open any chat in WhatsApp",
    "Tap the contact or group name at the top",
    "Scroll down and tap 'Export Chat'",
    "Choose 'Without Media'",
    "Save to Files and drop the .zip below",
  ];

  const steps = tabIndex === 0 ? androidSteps : iosSteps;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 bg-black/80 backdrop-blur-xl z-[1000] flex items-center justify-center p-4 overflow-y-auto"
    >
      <motion.div
        initial={{ scale: 0.94, opacity: 0, y: 16 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.94, opacity: 0, y: 16 }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-[28px] bg-[#0c0c13]/95 border border-white/14 shadow-[0_30px_90px_rgba(0,0,0,0.85)] overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-white/10 flex items-center justify-between">
          <div>
            <p className="font-mono text-[10px] tracking-[0.22em] uppercase text-[#b8c4ff]">
              EXPORT & UNWRAP
            </p>
            <h2 className="font-display font-bold text-lg text-white mt-0.5">
              Upload WhatsApp Chat
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-9 h-9 rounded-full bg-white/5 hover:bg-white/15 flex items-center justify-center text-white/70 hover:text-white transition-colors cursor-pointer"
          >
            <IoClose size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto flex-1 flex flex-col gap-5">
          {/* OS Switcher */}
          <div className="bg-white/[0.06] p-1 rounded-full flex border border-white/10">
            <button
              type="button"
              onClick={() => setTabIndex(0)}
              className={`flex-1 py-2 px-4 rounded-full text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                tabIndex === 0
                  ? "bg-white text-[#06060a]"
                  : "text-white/65 hover:text-white"
              }`}
            >
              <IoLogoAndroid size={15} /> Android
            </button>
            <button
              type="button"
              onClick={() => setTabIndex(1)}
              className={`flex-1 py-2 px-4 rounded-full text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                tabIndex === 1
                  ? "bg-white text-[#06060a]"
                  : "text-white/65 hover:text-white"
              }`}
            >
              <IoLogoApple size={15} /> iOS
            </button>
          </div>

          {/* Step List */}
          <ol className="space-y-2.5 text-sm text-[#c8cadb]">
            {steps.map((step, i) => (
              <li key={i} className="flex items-start gap-3">
                <span className="font-mono text-[11px] text-[#2eff8a] bg-[#2eff8a]/10 border border-[#2eff8a]/25 rounded-full w-6 h-6 flex items-center justify-center flex-shrink-0 mt-0.5">
                  {i + 1}
                </span>
                <span className="leading-relaxed">{step}</span>
              </li>
            ))}
          </ol>

          {tabIndex === 0 && deferredPrompt && !isSuccessfulPWAInstall && (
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
              className="w-full py-2.5 px-4 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <IoDownloadOutline size={16} className="text-[#2eff8a]" />
              Install PWA for Direct WhatsApp Share
            </button>
          )}

          {/* Drop Zone */}
          <input
            ref={inputRef}
            type="file"
            accept=".zip,.txt,text/plain,application/zip"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onFileSelect(file);
              e.target.value = "";
            }}
          />
          <div
            role="button"
            tabIndex={0}
            onClick={() => inputRef.current?.click()}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
            }}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragOver(true);
            }}
            onDragLeave={() => setIsDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragOver(false);
              const file = e.dataTransfer?.files?.[0];
              if (file) onFileSelect(file);
            }}
            className={`rounded-2xl border border-dashed p-7 text-center transition-all cursor-pointer ${
              isDragOver
                ? "border-[#2eff8a] bg-[#2eff8a]/10 scale-[1.01]"
                : "border-white/20 bg-white/[0.03] hover:border-white/40 hover:bg-white/[0.06]"
            }`}
          >
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#7c4dff]/30 via-[#4c8dff]/25 to-[#2eff8a]/30 border border-white/15 flex items-center justify-center mx-auto mb-3">
              <IoCloudUploadOutline className="w-6 h-6 text-white" />
            </div>
            <p className="font-display font-semibold text-sm sm:text-base text-white">
              Drop your .zip or .txt export here
            </p>
            <p className="text-xs text-[#9194aa] mt-1">
              or tap to browse files · zero data stored
            </p>
          </div>

          {error && (
            <div className="p-3.5 rounded-xl bg-[#ff4d4d]/10 border border-[#ff4d4d]/40 text-xs text-[#ffb4b4]">
              {error}
            </div>
          )}

          {/* Demo Fallback */}
          <button
            type="button"
            onClick={onLaunchDemo}
            className="w-full py-2.5 text-xs font-mono uppercase tracking-widest text-white/65 hover:text-[#2eff8a] flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <IoPlay size={12} /> Try with Demo Story instead
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default Uploader;
