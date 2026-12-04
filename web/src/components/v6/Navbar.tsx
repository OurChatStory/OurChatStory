"use client";

import React from "react";
import Link from "next/link";
import { BrandLogo } from "./BrandLogo";

interface NavbarProps {
  onOpenSupport?: () => void;
  onScrollToGuide?: () => void;
}

/**
 * Floating obsidian glass navbar matching Reference 1.
 */
export const Navbar: React.FC<NavbarProps> = ({
  onOpenSupport,
  onScrollToGuide,
}) => {
  return (
    <header className="w-full max-w-6xl mx-auto px-4 sm:px-6 pt-5 relative z-40">
      <nav className="glass-panel rounded-2xl px-5 sm:px-7 py-3.5 flex items-center justify-between">
        <Link
          href="/"
          className="flex items-center gap-2.5 group focus:outline-none"
        >
          <BrandLogo
            size={28}
            className="group-hover:scale-105 transition-transform"
          />
          <span className="font-sans font-semibold text-base sm:text-lg tracking-tight text-white/95 group-hover:text-white transition-colors">
            ourchatstory
          </span>
        </Link>

        <div className="flex items-center gap-4 sm:gap-7 text-xs sm:text-sm font-medium text-white/70">
          {onScrollToGuide && (
            <button
              type="button"
              onClick={onScrollToGuide}
              className="hidden sm:inline-block hover:text-white transition-colors cursor-pointer"
            >
              How it works
            </button>
          )}
          <Link href="/privacy" className="hover:text-white transition-colors">
            Privacy
          </Link>
          <a
            href="https://github.com/OurChatStory/OurChatStory"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-white transition-colors"
          >
            Open Source
          </a>
          {onOpenSupport ? (
            <button
              type="button"
              onClick={onOpenSupport}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Support
            </button>
          ) : (
            <a
              href="https://www.buymeacoffee.com/whatsappwrapped"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors"
            >
              Support
            </a>
          )}
        </div>
      </nav>
    </header>
  );
};
