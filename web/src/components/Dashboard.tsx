"use client";

import React, { useState, useCallback, useRef, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  IoChevronBack,
  IoChevronForward,
  IoClose,
  IoVolumeHigh,
  IoVolumeMute,
  IoPause,
  IoPlay,
  IoArrowDown,
  IoSparkles,
  IoDocumentTextOutline,
} from "react-icons/io5";
import * as htmlToImage from "html-to-image";
import jsPDF from "jspdf";

import Welcome from "./charts/Welcome";
import TotalChat from "./charts/TotalChat";
import MostActive from "./charts/MostActive";
import HourlyGraph from "./charts/HourlyGraph";
import MonthlyGraph from "./charts/MonthlyGraph";
import GridStats from "./charts/GridStats";
import CountPie from "./charts/CountPie";
import NoTalk from "./charts/NoTalk";
import WordCloud from "./charts/WordCloud";
import EmojiChart from "./charts/EmojiChart";
import ChatPlace from "./charts/ChatPlace";
import FriendshipStats from "./charts/FriendshipStats";
import ThankCard from "./charts/ThankCard";
import { ChatData } from "@/types/chat";
import { sendEvent } from "@/lib/analytics";
import { useStorySound } from "@/hooks/useStorySound";
import { BrandLogo } from "./v6/BrandLogo";

interface DashboardProps {
  chatData: ChatData;
  isDemo: boolean;
  initialSlide?: number;
  onClose: () => void;
  onOpenUploader: () => void;
}

interface SlideDef {
  id: string;
  label: string;
  ambient: string;
  durationMs: number;
  lightChrome?: boolean;
  render: (forPDF: boolean) => React.ReactNode;
}

const Dashboard: React.FC<DashboardProps> = ({
  chatData,
  isDemo,
  initialSlide = 0,
  onClose,
  onOpenUploader,
}) => {
  const [storyIndex, setStoryIndex] = useState(initialSlide);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [isPaused, setIsPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const [showPDFRenderer, setShowPDFRenderer] = useState(false);
  const [isSharingPDF, setIsSharingPDF] = useState(false);
  const [isSharingCard, setIsSharingCard] = useState(false);
  const [shareToast, setShareToast] = useState<string | null>(null);

  const activeCardRef = useRef<HTMLDivElement>(null);
  const pdfContainerRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef<number | null>(null);

  const sound = useStorySound(false);

  const triggerToast = useCallback((msg: string) => {
    setShareToast(msg);
    setTimeout(() => {
      setShareToast((prev) => (prev === msg ? null : prev));
    }, 2600);
  }, []);

  const handleSharePDF = useCallback(async () => {
    setIsSharingPDF(true);
    setIsPaused(true);
    setShowPDFRenderer(true);

    // Allow hidden slides & images to mount
    await new Promise((resolve) => setTimeout(resolve, 900));

    if (!pdfContainerRef.current) {
      setShowPDFRenderer(false);
      setIsSharingPDF(false);
      return;
    }

    const images = Array.from(pdfContainerRef.current.querySelectorAll("img"));
    await Promise.all(
      images.map((img) => {
        if (img.complete && img.naturalWidth > 0) return Promise.resolve();
        return new Promise((resolve) => {
          const timer = setTimeout(resolve, 1500);
          img.onload = () => {
            clearTimeout(timer);
            resolve(null);
          };
          img.onerror = () => {
            clearTimeout(timer);
            resolve(null);
          };
        });
      })
    );

    await new Promise((resolve) => setTimeout(resolve, 250));

    const slidesNodes = pdfContainerRef.current.querySelectorAll("[data-pdf-slide]");
    const totalSlides = slidesNodes.length;

    if (totalSlides === 0) {
      setShowPDFRenderer(false);
      setIsSharingPDF(false);
      return;
    }

    const slideWidth = 390;
    const slideHeight = 693;

    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "px",
      format: [slideWidth, slideHeight],
    });

    for (let i = 0; i < totalSlides; i++) {
      const slideNode = slidesNodes[i] as HTMLElement;
      if (i > 0) pdf.addPage();

      try {
        const dataUrl = await htmlToImage.toPng(slideNode, {
          quality: 1,
          pixelRatio: 2,
          backgroundColor: "#06060a",
          width: slideWidth,
          height: slideHeight,
          skipAutoScale: true,
          cacheBust: true,
        });
        pdf.addImage(dataUrl, "PNG", 0, 0, slideWidth, slideHeight);
      } catch (err) {
        console.error(`Error capturing PDF slide ${i + 1}:`, err);
      }

      // Clickable watermark link at bottom center
      pdf.link(90, slideHeight - 36, 210, 28, { url: "https://ourchatstory.co" });

      if (i === totalSlides - 1) {
        pdf.link(70, 390, 250, 75, { url: "https://www.buymeacoffee.com/whatsappwrapped" });
        pdf.link(145, 615, 45, 45, { url: "https://twitter.com/ourchatstory" });
        pdf.link(200, 615, 45, 45, { url: "https://www.instagram.com/ourchatstory.co/" });
      }
    }

    const memberNames = (chatData.members || ["chat"])
      .slice(0, 2)
      .join("-")
      .replace(/[^a-zA-Z0-9-]/g, "");
    const filename = `whatsapp-wrapped-${memberNames || "story"}-2026.pdf`;

    const pdfBlob = pdf.output("blob");
    const pdfFile = new File([pdfBlob], filename, { type: "application/pdf" });

    try {
      if (navigator.canShare && navigator.canShare({ files: [pdfFile] })) {
        await navigator.share({
          title: "WhatsApp Wrapped 2026 | OurChatStory",
          text: "Check out our 2026 #WhatsAppWrapped made with OurChatStory.co!",
          files: [pdfFile],
        });
      } else {
        pdf.save(filename);
        triggerToast("Saved WhatsApp Wrapped PDF");
      }
    } catch {
      pdf.save(filename);
      triggerToast("Saved WhatsApp Wrapped PDF");
    }

    setShowPDFRenderer(false);
    setIsSharingPDF(false);

    sendEvent("pdf_share", {
      members_count: chatData.members?.length ?? 0,
      is_group: chatData.group,
      total_chats: chatData.total_no_of_chats,
    });
  }, [chatData.members, chatData.group, chatData.total_no_of_chats, triggerToast]);

  const slides: SlideDef[] = useMemo(() => {
    const list: SlideDef[] = [
      {
        id: "cover",
        label: "Cover",
        ambient: "radial-gradient(circle at 50% 45%, rgba(46,255,138,0.28), rgba(124,77,255,0.28) 50%, #06060a 80%)",
        durationMs: 11000,
        lightChrome: true,
        render: (forPDF) => (
          <Welcome drawData={chatData} forPDF={forPDF} onPop={sound.playPop} />
        ),
      },
      {
        id: "volume",
        label: "Messages",
        ambient: "radial-gradient(circle at 50% 45%, rgba(76,141,255,0.3), rgba(46,255,138,0.12) 50%, #06060a 80%)",
        durationMs: 12000,
        render: (forPDF) => <TotalChat drawData={chatData} forPDF={forPDF} />,
      },
      {
        id: "first-spark",
        label: "First Spark",
        ambient: "radial-gradient(circle at 50% 45%, rgba(124,77,255,0.35), rgba(76,141,255,0.15) 50%, #06060a 80%)",
        durationMs: 11000,
        render: (forPDF) => (
          <MostActive drawData={chatData} forPDF={forPDF} onPop={sound.playPop} />
        ),
      },
      {
        id: "peak-rhythm",
        label: "Peak Rhythm",
        ambient: "radial-gradient(circle at 50% 50%, rgba(255,77,77,0.24), rgba(124,77,255,0.22) 50%, #06060a 80%)",
        durationMs: 13000,
        render: (forPDF) => <HourlyGraph drawData={chatData} forPDF={forPDF} />,
      },
      {
        id: "year-arc",
        label: "Your Year",
        ambient: "radial-gradient(circle at 50% 45%, rgba(124,77,255,0.3), rgba(46,255,138,0.12) 50%, #06060a 80%)",
        durationMs: 13000,
        render: (forPDF) => <MonthlyGraph drawData={chatData} forPDF={forPDF} />,
      },
      {
        id: "highlights",
        label: "Highlights",
        ambient: "radial-gradient(circle at 50% 45%, rgba(46,255,138,0.2), rgba(76,141,255,0.2) 50%, #06060a 80%)",
        durationMs: 13000,
        render: (forPDF) => <GridStats drawData={chatData} forPDF={forPDF} />,
      },
      {
        id: "share-of-voice",
        label: "Who Texts More",
        ambient: "radial-gradient(circle at 50% 45%, rgba(255,92,68,0.26), rgba(46,255,138,0.12) 50%, #06060a 80%)",
        durationMs: 12000,
        render: (forPDF) => <CountPie drawData={chatData} forPDF={forPDF} />,
      },
      {
        id: "days-of-static",
        label: "Longest Silence",
        ambient: "radial-gradient(circle at 50% 45%, rgba(18,74,88,0.45), rgba(6,6,10,0.9) 75%)",
        durationMs: 12000,
        render: (forPDF) => <NoTalk drawData={chatData} forPDF={forPDF} />,
      },
      {
        id: "vocabulary",
        label: "Your Words",
        ambient: "radial-gradient(circle at 50% 50%, rgba(124,77,255,0.3), rgba(6,6,10,0.95) 75%)",
        durationMs: 12000,
        render: (forPDF) => (
          <WordCloud drawData={chatData} forPDF={forPDF} onPop={sound.playPop} />
        ),
      },
      {
        id: "emojis",
        label: "Top Emojis",
        ambient: "radial-gradient(circle at 50% 45%, rgba(255,140,59,0.28), rgba(124,77,255,0.18) 55%, #06060a 80%)",
        durationMs: 12000,
        render: (forPDF) => (
          <EmojiChart drawData={chatData} forPDF={forPDF} onPop={sound.playPop} />
        ),
      },
      {
        id: "chat-place",
        label: "Chat Place",
        ambient: "radial-gradient(circle at 50% 45%, rgba(34,120,138,0.35), rgba(6,6,10,0.92) 78%)",
        durationMs: 13000,
        render: (forPDF) => <ChatPlace drawData={chatData} forPDF={forPDF} />,
      },
    ];

    if (!chatData.group) {
      list.push({
        id: "chemistry",
        label: "Bond Status",
        ambient: "radial-gradient(circle at 50% 45%, rgba(124,77,255,0.42), rgba(76,141,255,0.18) 55%, #06060a 82%)",
        durationMs: 15000,
        render: (forPDF) => (
          <FriendshipStats
            drawData={chatData}
            forPDF={forPDF}
            onRevealSound={sound.playReveal}
          />
        ),
      });
    }

    list.push({
      id: "finale",
      label: "Wrap Finale",
      ambient: "radial-gradient(circle at 50% 45%, rgba(46,255,138,0.22), rgba(124,77,255,0.26) 50%, #06060a 80%)",
      durationMs: 0, // Do not auto-advance on finale
      render: (forPDF) => (
        <ThankCard
          drawData={chatData}
          onSharePDF={handleSharePDF}
          onUnwrapAnother={onOpenUploader}
          forPDF={forPDF}
          isSharing={isSharingPDF}
        />
      ),
    });

    return list;
  }, [
    chatData,
    handleSharePDF,
    isSharingPDF,
    onOpenUploader,
    sound.playPop,
    sound.playReveal,
  ]);

  const safeIndex = Math.max(0, Math.min(storyIndex, slides.length - 1));
  const currentSlide = slides[safeIndex];
  const isLastSlide = safeIndex === slides.length - 1;

  const goNext = useCallback(() => {
    if (safeIndex < slides.length - 1) {
      setDirection(1);
      setStoryIndex(safeIndex + 1);
      setProgress(0);
      sound.playNext();
    }
  }, [safeIndex, slides.length, sound]);

  const goPrev = useCallback(() => {
    if (safeIndex > 0) {
      setDirection(-1);
      setStoryIndex(safeIndex - 1);
      setProgress(0);
      sound.playPrev();
    } else {
      onClose();
    }
  }, [safeIndex, onClose, sound]);

  const jumpTo = useCallback(
    (idx: number) => {
      if (idx === safeIndex) return;
      setDirection(idx > safeIndex ? 1 : -1);
      setStoryIndex(idx);
      setProgress(0);
      if (idx > safeIndex) sound.playNext();
      else sound.playPrev();
    },
    [safeIndex, sound]
  );

  // Auto-advance timer
  useEffect(() => {
    if (isPaused || isLastSlide || currentSlide.durationMs <= 0) return;

    const tickMs = 50;
    const step = tickMs / currentSlide.durationMs;
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev + step >= 1) {
          goNext();
          return 0;
        }
        return prev + step;
      });
    }, tickMs);

    return () => clearInterval(interval);
  }, [isPaused, isLastSlide, currentSlide.durationMs, goNext]);

  // Keyboard navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === "Enter") {
        e.preventDefault();
        goNext();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        goPrev();
      } else if (e.key === " ") {
        e.preventDefault();
        setIsPaused((p) => !p);
      } else if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key.toLowerCase() === "m") {
        sound.toggle();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [goNext, goPrev, onClose, sound]);

  // Single-card 9:16 PNG capture & share (References 2, 4, 5 "Share this story" pill)
  const handleShareCurrentCard = useCallback(
    async (e: React.MouseEvent) => {
      e.stopPropagation();
      if (!activeCardRef.current || isSharingCard) return;

      setIsSharingCard(true);
      setIsPaused(true);

      try {
        const blob = await htmlToImage.toBlob(activeCardRef.current, {
          pixelRatio: 2,
          backgroundColor: "#06060a",
          cacheBust: true,
        });
        if (!blob) throw new Error("Failed to render card image");

        const filename = `whatsapp-wrapped-${currentSlide.id}-2026.png`;
        const file = new File([blob], filename, { type: "image/png" });

        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: "WhatsApp Wrapped 2026 | OurChatStory",
            text: "Look at our #WhatsAppWrapped made with OurChatStory.co!",
            files: [file],
          });
        } else {
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = filename;
          document.body.appendChild(a);
          a.click();
          a.remove();
          URL.revokeObjectURL(url);
          triggerToast(`Saved ${currentSlide.label} card`);
        }

        sendEvent("card_share", {
          slide: currentSlide.id,
          is_group: chatData.group,
        });
      } catch (err) {
        console.error("Card share error:", err);
        triggerToast("Could not export card");
      } finally {
        setIsSharingCard(false);
      }
    },
    [chatData.group, currentSlide.id, currentSlide.label, isSharingCard, triggerToast]
  );

  // Tap left 30% / right 70% inside story frame
  const handleCardTap = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width;
    if (relX < 0.3) {
      goPrev();
    } else if (!isLastSlide) {
      goNext();
    }
  };

  return (
    <div
      className="fixed inset-0 z-[500] bg-[#06060a] flex flex-col items-center justify-center overflow-hidden select-none"
      style={{ background: currentSlide.ambient }}
    >
      {/* Desktop Top Utility Bar */}
      <div className="hidden md:flex fixed top-5 left-6 right-6 items-center justify-between z-40 pointer-events-none">
        <button
          type="button"
          onClick={onClose}
          className="pointer-events-auto glass-panel rounded-full px-4 py-2 text-xs font-medium text-white/80 hover:text-white flex items-center gap-2 transition-colors cursor-pointer"
        >
          <IoChevronBack size={14} /> Exit Story
        </button>

        <div className="pointer-events-auto glass-panel rounded-full px-4 py-2 font-mono text-[11px] tracking-[0.2em] uppercase text-white/75 flex items-center gap-2.5">
          <span>
            {String(safeIndex + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}
          </span>
          <span className="text-white/30">·</span>
          <span className="text-white">{currentSlide.label}</span>
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={handleSharePDF}
            disabled={isSharingPDF}
            className="glass-panel rounded-full px-4 py-2 text-xs font-medium text-white/85 hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
          >
            <IoDocumentTextOutline size={14} className="text-[#2eff8a]" />
            {isSharingPDF ? "Building PDF..." : "Export PDF"}
          </button>
          <button
            type="button"
            onClick={() => setIsPaused((p) => !p)}
            aria-label={isPaused ? "Resume auto-play" : "Pause auto-play"}
            className="glass-panel w-9 h-9 rounded-full flex items-center justify-center text-white/80 hover:text-white transition-colors cursor-pointer"
          >
            {isPaused ? <IoPlay size={14} /> : <IoPause size={14} />}
          </button>
        </div>
      </div>

      {/* Main Centered 9:16 Story Stage */}
      <div className="relative flex items-center justify-center w-full h-full md:h-auto px-0 md:px-16">
        {/* Desktop Left Arrow */}
        <button
          type="button"
          onClick={goPrev}
          disabled={safeIndex === 0}
          aria-label="Previous slide"
          className="hidden md:flex mr-6 w-12 h-12 rounded-full glass-panel items-center justify-center text-white/80 hover:text-white hover:scale-105 active:scale-95 transition-all cursor-pointer disabled:opacity-20 disabled:pointer-events-none"
        >
          <IoChevronBack size={22} />
        </button>

        {/* 9:16 Phone Story Card Frame */}
        <div
          onClick={handleCardTap}
          onTouchStart={(e) => {
            touchStartX.current = e.touches[0].clientX;
          }}
          onTouchEnd={(e) => {
            if (touchStartX.current === null) return;
            const delta = e.changedTouches[0].clientX - touchStartX.current;
            touchStartX.current = null;
            if (Math.abs(delta) > 48) {
              if (delta < 0) goNext();
              else goPrev();
            }
          }}
          className="relative w-full h-full md:w-[390px] md:h-[min(693px,84vh)] md:rounded-[30px] overflow-hidden md:shadow-[0_32px_100px_rgba(0,0,0,0.92)] md:border md:border-white/15 bg-[#0a0a10] cursor-pointer"
        >
          {/* Active Slide Render Target (captured cleanly by handleShareCurrentCard) */}
          <div ref={activeCardRef} className="w-full h-full relative">
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={currentSlide.id}
                custom={direction}
                initial={{ opacity: 0, x: direction * 36, scale: 0.985 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: direction * -36, scale: 0.985 }}
                transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                className="w-full h-full"
              >
                {currentSlide.render(false)}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* ============================================================
              TOP STORY CHROME OVERLAY (References 4 & 5)
             ============================================================ */}
          <div
            className="absolute top-0 left-0 right-0 z-40 px-3.5 pt-3 pb-2 pointer-events-none"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Segmented Progress Bars */}
            <div className="flex items-center gap-1 mb-2.5 pointer-events-auto">
              {slides.map((s, idx) => {
                const filled =
                  idx < safeIndex ? 100 : idx === safeIndex ? (isLastSlide ? 100 : progress * 100) : 0;
                return (
                  <button
                    key={s.id}
                    type="button"
                    aria-label={`Jump to ${s.label}`}
                    onClick={() => jumpTo(idx)}
                    className={`h-[3px] flex-1 rounded-full overflow-hidden cursor-pointer ${
                      currentSlide.lightChrome ? "bg-black/25" : "bg-white/25"
                    }`}
                  >
                    <div
                      className={`h-full rounded-full transition-[width] duration-75 ${
                        currentSlide.lightChrome ? "bg-black/85" : "bg-white"
                      }`}
                      style={{ width: `${filled}%` }}
                    />
                  </button>
                );
              })}
            </div>

            {/* Minimal Header Bar: < Back | Brand Mark | Sound + Close */}
            <div className="flex items-center justify-between pointer-events-auto">
              <button
                type="button"
                onClick={goPrev}
                aria-label="Back"
                className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                  currentSlide.lightChrome
                    ? "bg-black/15 hover:bg-black/25 text-black"
                    : "bg-black/30 hover:bg-black/50 text-white"
                }`}
              >
                <IoChevronBack size={17} />
              </button>

              <div
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full backdrop-blur-md ${
                  currentSlide.lightChrome
                    ? "bg-black/15 text-black"
                    : "bg-black/30 text-white/90"
                }`}
              >
                <BrandLogo size={16} />
                <span className="font-sans text-[11px] font-semibold tracking-tight">
                  ourchatstory
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={sound.toggle}
                  aria-label={sound.enabled ? "Mute sound effects" : "Enable sound effects"}
                  title={sound.enabled ? "Sound On (M)" : "Sound Off (M)"}
                  className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                    currentSlide.lightChrome
                      ? "bg-black/15 hover:bg-black/25 text-black"
                      : "bg-black/30 hover:bg-black/50 text-white"
                  }`}
                >
                  {sound.enabled ? <IoVolumeHigh size={15} /> : <IoVolumeMute size={15} />}
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close story"
                  className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                    currentSlide.lightChrome
                      ? "bg-black/15 hover:bg-black/25 text-black"
                      : "bg-black/30 hover:bg-black/50 text-white"
                  }`}
                >
                  <IoClose size={17} />
                </button>
              </div>
            </div>
          </div>

          {/* ============================================================
              BOTTOM ACTION CHROME (References 2, 4, 5)
             ============================================================ */}
          {!isLastSlide && (
            <div
              className="absolute bottom-7 left-0 right-0 z-40 px-5 flex items-center justify-between pointer-events-none"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Bottom-left Next Cue (Reference 4 & 5) */}
              <button
                type="button"
                onClick={goNext}
                aria-label="Next story"
                className="pointer-events-auto flex flex-col items-center gap-1 group cursor-pointer"
              >
                <span
                  className={`font-mono text-[9px] uppercase tracking-widest ${
                    currentSlide.lightChrome ? "text-black/65" : "text-white/60"
                  }`}
                >
                  Next
                </span>
                <span
                  className={`w-8 h-8 rounded-full flex items-center justify-center border transition-transform group-hover:scale-110 ${
                    currentSlide.lightChrome
                      ? "bg-black/15 border-black/20 text-black"
                      : "bg-white/10 border-white/20 text-white"
                  }`}
                >
                  <IoArrowDown size={14} />
                </span>
              </button>

              {/* Center Solid White "Share this story" Pill */}
              <button
                type="button"
                onClick={handleShareCurrentCard}
                disabled={isSharingCard}
                className="pointer-events-auto bg-white text-[#06060a] font-semibold text-xs px-5 py-2.5 rounded-full shadow-[0_8px_28px_rgba(0,0,0,0.45)] hover:scale-[1.04] active:scale-[0.97] transition-transform cursor-pointer disabled:opacity-70"
              >
                {isSharingCard ? "Saving..." : "Share this story"}
              </button>

              {/* Spacer to balance flex layout */}
              <div className="w-8" />
            </div>
          )}

          {/* Subtle Toast Notification */}
          <AnimatePresence>
            {shareToast && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 12 }}
                className="absolute top-16 left-1/2 -translate-x-1/2 z-50 px-4 py-1.5 rounded-full bg-black/85 border border-white/20 text-xs font-mono text-[#2eff8a] whitespace-nowrap backdrop-blur-md"
              >
                {shareToast}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Desktop Right Arrow */}
        <button
          type="button"
          onClick={goNext}
          disabled={isLastSlide}
          aria-label="Next slide"
          className="hidden md:flex ml-6 w-12 h-12 rounded-full glass-panel items-center justify-center text-white/80 hover:text-white hover:scale-105 active:scale-95 transition-all cursor-pointer disabled:opacity-20 disabled:pointer-events-none"
        >
          <IoChevronForward size={22} />
        </button>
      </div>

      {/* Demo Mode Floating CTA Ribbon */}
      {isDemo && (
        <div className="fixed bottom-4 md:bottom-5 left-1/2 -translate-x-1/2 z-50">
          <button
            type="button"
            onClick={onOpenUploader}
            className="bg-white text-[#06060a] font-semibold text-xs sm:text-sm px-5 py-2.5 rounded-full shadow-[0_12px_40px_rgba(46,255,138,0.28)] hover:scale-105 active:scale-95 transition-transform flex items-center gap-2 whitespace-nowrap cursor-pointer"
          >
            <IoSparkles className="text-[#7c4dff]" />
            Make Your Own WhatsApp Wrapped
          </button>
        </div>
      )}

      {/* Hidden Off-Screen 9:16 Slide Container for Crisp Multi-Page PDF Export */}
      {showPDFRenderer && (
        <div
          ref={pdfContainerRef}
          aria-hidden="true"
          style={{
            position: "fixed",
            left: "-9999px",
            top: 0,
            pointerEvents: "none",
          }}
        >
          {slides.map((s) => (
            <div
              key={`pdf-${s.id}`}
              data-pdf-slide
              style={{
                width: "390px",
                height: "693px",
                position: "relative",
                overflow: "hidden",
                backgroundColor: "#06060a",
              }}
            >
              {s.render(true)}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
