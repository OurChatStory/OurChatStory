"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  createHallReverbBuffer,
  getSlideTrack,
  scheduleSlideTrack,
} from "@/utils/storyAudioEngine";

interface AudioRig {
  ctx: AudioContext;
  master: GainNode;
  dryBus: GainNode;
  reverb: ConvolverNode;
}

/**
 * Live studio-warm Story Soundtrack hook.
 * Eases in gently over 1.4s on story start, crossfades smoothly (0.65s) between
 * each slide's bespoke track, and ducks cleanly during MP4 video preview/export.
 */
export function useStorySound(initialEnabled = true) {
  const [enabled, setEnabled] = useState(initialEnabled);
  const [ducked, setDucked] = useState(false);

  const rigRef = useRef<AudioRig | null>(null);
  const activeSegBusRef = useRef<GainNode | null>(null);
  const loopTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const currentSlideRef = useRef<string>("cover");
  const hasPlayedFirstRef = useRef(false);
  const enabledRef = useRef(initialEnabled);
  const duckedRef = useRef(false);

  enabledRef.current = enabled;
  duckedRef.current = ducked;

  const ensureRig = useCallback((): AudioRig | null => {
    if (typeof window === "undefined") return null;
    if (rigRef.current && rigRef.current.ctx.state !== "closed") {
      if (rigRef.current.ctx.state === "suspended") {
        rigRef.current.ctx.resume().catch(() => {});
      }
      return rigRef.current;
    }

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;

    const ctx = new AudioCtx();
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.setValueAtTime(-16, ctx.currentTime);
    compressor.knee.setValueAtTime(18, ctx.currentTime);
    compressor.ratio.setValueAtTime(3.2, ctx.currentTime);

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, ctx.currentTime);
    master.gain.setTargetAtTime(0.85, ctx.currentTime, 0.45); // Silky global ease-in
    compressor.connect(master);
    master.connect(ctx.destination);

    const dryBus = ctx.createGain();
    dryBus.gain.value = 0.82;
    dryBus.connect(compressor);

    const reverb = ctx.createConvolver();
    reverb.buffer = createHallReverbBuffer(ctx, 1.6);
    const wetBus = ctx.createGain();
    wetBus.gain.value = 0.68;
    reverb.connect(wetBus);
    wetBus.connect(compressor);

    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }

    rigRef.current = { ctx, master, dryBus, reverb };
    return rigRef.current;
  }, []);

  const stopActiveTrack = useCallback((fadeSec = 0.55) => {
    if (loopTimerRef.current) {
      clearTimeout(loopTimerRef.current);
      loopTimerRef.current = null;
    }
    const prevBus = activeSegBusRef.current;
    const rig = rigRef.current;
    activeSegBusRef.current = null;

    if (prevBus && rig && rig.ctx.state !== "closed") {
      const now = rig.ctx.currentTime;
      try {
        prevBus.gain.cancelScheduledValues(now);
        const curVal = Math.max(0.0001, prevBus.gain.value);
        prevBus.gain.setValueAtTime(curVal, now);
        prevBus.gain.linearRampToValueAtTime(0.0001, now + fadeSec);
        setTimeout(() => {
          try {
            prevBus.disconnect();
          } catch {
            // Already disconnected
          }
        }, Math.ceil(fadeSec * 1000) + 100);
      } catch {
        // Ignore teardown races
      }
    }
  }, []);

  const startSlideLoop = useCallback(
    (slideId: string) => {
      if (!enabledRef.current || duckedRef.current) return;
      const rig = ensureRig();
      if (!rig) return;

      stopActiveTrack(0.55);

      const track = getSlideTrack(slideId);
      const fourBarsSec = (60 / track.bpm) * 16;
      const chunkDur = Math.max(8, Math.min(14, fourBarsSec));
      const overlapSec = 0.65;

      const isInitialEntry = !hasPlayedFirstRef.current;
      hasPlayedFirstRef.current = true;

      const scheduleNextChunk = (isFirst: boolean) => {
        if (!enabledRef.current || duckedRef.current) return;
        if (currentSlideRef.current !== slideId) return;
        const r = rigRef.current;
        if (!r || r.ctx.state === "closed") return;

        const startAt = r.ctx.currentTime + 0.04;
        const fadeIn = isFirst ? (isInitialEntry ? 1.45 : 0.72) : overlapSec;
        const segBus = scheduleSlideTrack(
          r.ctx,
          r.dryBus,
          r.reverb,
          slideId,
          startAt,
          chunkDur + overlapSec,
          fadeIn,
          overlapSec
        );
        activeSegBusRef.current = segBus;

        loopTimerRef.current = setTimeout(() => {
          scheduleNextChunk(false);
        }, Math.max(1000, (chunkDur - 0.12) * 1000));
      };

      scheduleNextChunk(true);
    },
    [ensureRig, stopActiveTrack]
  );

  const setSlide = useCallback(
    (slideId: string) => {
      const changed = currentSlideRef.current !== slideId;
      currentSlideRef.current = slideId;
      if (!enabledRef.current || duckedRef.current) return;
      if (changed || !activeSegBusRef.current) {
        startSlideLoop(slideId);
      }
    },
    [startSlideLoop]
  );

  useEffect(() => {
    if (enabled && !ducked) {
      startSlideLoop(currentSlideRef.current);
    } else {
      stopActiveTrack(0.45);
    }
  }, [enabled, ducked, startSlideLoop, stopActiveTrack]);

  // If browser autoplay suspended AudioContext on initial mount, ease in on first tap/key
  useEffect(() => {
    if (!enabled) return;
    const onFirstGesture = () => {
      const rig = rigRef.current;
      if (rig && rig.ctx.state === "suspended") {
        rig.ctx
          .resume()
          .then(() => {
            if (enabledRef.current && !duckedRef.current) {
              hasPlayedFirstRef.current = false;
              startSlideLoop(currentSlideRef.current);
            }
          })
          .catch(() => {});
      }
    };
    window.addEventListener("pointerdown", onFirstGesture, { once: true, passive: true });
    window.addEventListener("keydown", onFirstGesture, { once: true, passive: true });
    return () => {
      window.removeEventListener("pointerdown", onFirstGesture);
      window.removeEventListener("keydown", onFirstGesture);
    };
  }, [enabled, startSlideLoop]);

  // Smooth fade-out & clean teardown when exiting Story Player
  useEffect(() => {
    return () => {
      if (loopTimerRef.current) clearTimeout(loopTimerRef.current);
      const rig = rigRef.current;
      rigRef.current = null;
      if (rig && rig.ctx.state !== "closed") {
        try {
          const now = rig.ctx.currentTime;
          rig.master.gain.cancelScheduledValues(now);
          rig.master.gain.setValueAtTime(Math.max(0.0001, rig.master.gain.value), now);
          rig.master.gain.linearRampToValueAtTime(0.0001, now + 0.28);
          setTimeout(() => {
            rig.ctx.close().catch(() => {});
          }, 340);
        } catch {
          rig.ctx.close().catch(() => {});
        }
      }
    };
  }, []);

  // Let the musical crossfade carry slide transitions cleanly (zero noisy clicks/whooshes!)
  const playNext = useCallback(() => {}, []);
  const playPrev = useCallback(() => {}, []);

  // Gentle in-key warm chord swell on Bond Status reveal
  const playReveal = useCallback(() => {
    if (!enabledRef.current || duckedRef.current) return;
    const rig = ensureRig();
    if (!rig) return;
    const { ctx, dryBus, reverb } = rig;
    const track = getSlideTrack(currentSlideRef.current);
    const chord = track.chords[0];
    const now = ctx.currentTime;

    chord.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      const t = now + idx * 0.055;

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq * 2, t);
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(1200, t);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.055, t + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.25);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(dryBus);
      gain.connect(reverb);
      osc.start(t);
      osc.stop(t + 1.3);
    });
  }, [ensureRig]);

  // Soft muffled warm hum touch when user taps a word/emoji/swatch (no sharp "tink")
  const playPop = useCallback(() => {
    if (!enabledRef.current || duckedRef.current) return;
    const rig = ensureRig();
    if (!rig) return;
    const { ctx, dryBus, reverb } = rig;
    const track = getSlideTrack(currentSlideRef.current);
    const validNotes = track.melody.filter((n): n is number => n !== null);
    const note = (validNotes[Math.floor(Math.random() * validNotes.length)] || 440) * 0.5;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(note, now);
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(620, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.06, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(dryBus);
    gain.connect(reverb);
    osc.start(now);
    osc.stop(now + 0.7);
  }, [ensureRig]);

  const toggle = useCallback(() => {
    setEnabled((prev) => {
      const next = !prev;
      if (next) {
        hasPlayedFirstRef.current = false;
        ensureRig();
      }
      return next;
    });
  }, [ensureRig]);

  return {
    enabled,
    toggle,
    setSlide,
    setDucked,
    playNext,
    playPrev,
    playReveal,
    playPop,
  };
}
