"use client";

import { useCallback, useRef, useState } from "react";

/**
 * Lightweight zero-dependency Web Audio API synthesizer for interactive
 * tactile feedback across the v6 Story Player & UI.
 */
export function useStorySound(initialEnabled = false) {
  const [enabled, setEnabled] = useState(initialEnabled);
  const ctxRef = useRef<AudioContext | null>(null);

  const ensureContext = useCallback(() => {
    if (typeof window === "undefined") return null;
    if (!ctxRef.current) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        ctxRef.current = new AudioCtx();
      }
    }
    if (ctxRef.current && ctxRef.current.state === "suspended") {
      ctxRef.current.resume().catch(() => {});
    }
    return ctxRef.current;
  }, []);

  const playTone = useCallback(
    (
      freq: number,
      duration = 0.14,
      type: OscillatorType = "sine",
      volume = 0.06,
      delay = 0
    ) => {
      const ctx = ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + duration + 0.02);
    },
    [ensureContext]
  );

  const playNext = useCallback(() => {
    if (!enabled) return;
    // Crisp glassy two-note ascending chime
    playTone(523.25, 0.14, "sine", 0.045, 0); // C5
    playTone(659.25, 0.18, "triangle", 0.035, 0.045); // E5
  }, [enabled, playTone]);

  const playPrev = useCallback(() => {
    if (!enabled) return;
    playTone(440, 0.12, "sine", 0.04, 0); // A4
    playTone(392, 0.15, "triangle", 0.03, 0.04); // G4
  }, [enabled, playTone]);

  const playReveal = useCallback(() => {
    if (!enabled) return;
    // Lush holographic maj7 arpeggio shimmer
    const notes = [392.0, 493.88, 587.33, 739.99, 987.77];
    notes.forEach((n, idx) => {
      playTone(n, 0.45, "sine", 0.04, idx * 0.055);
    });
  }, [enabled, playTone]);

  const playPop = useCallback(() => {
    if (!enabled) return;
    playTone(740, 0.09, "sine", 0.035, 0);
  }, [enabled, playTone]);

  const toggle = useCallback(() => {
    setEnabled((prev) => {
      const next = !prev;
      if (next) {
        // Immediate audio feedback when user turns sound on
        const ctx = ensureContext();
        if (ctx) {
          const now = ctx.currentTime;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(587.33, now);
          osc.frequency.exponentialRampToValueAtTime(880, now + 0.14);
          gain.gain.setValueAtTime(0.0001, now);
          gain.gain.exponentialRampToValueAtTime(0.05, now + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.24);
        }
      }
      return next;
    });
  }, [ensureContext]);

  return {
    enabled,
    toggle,
    playNext,
    playPrev,
    playReveal,
    playPop,
  };
}
