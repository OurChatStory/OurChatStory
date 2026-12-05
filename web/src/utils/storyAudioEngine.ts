/**
 * Pure Ambient Cinematic Web Audio Engine for OurChatStory.
 * Zero drums, zero ticks/plucks, zero noise — only lush, slow-breathing
 * analog silk pads, deep velvety sub-hums, and soft slow-blooming harmonic halos
 * drenched in warm stereo hall reverb.
 *
 * Each of the 16 slides has its own distinct chord progression, harmonic color,
 * warmth, and breathing pace, all within a cohesive D major / B minor / G major
 * key family so live playback and exported MP4s crossfade seamlessly.
 */

export interface SlideTrackConfig {
  name: string;
  bpm: number;
  chords: number[][]; // Open spread voicings (zero low-mid mud)
  bassRoots: number[]; // Deep velvety sub-hum roots
  melody: Array<number | null>; // Used only for soft slow-attack harmonic halo & gentle tap touch
  padCutoff: number;
  padGain: number;
  haloGain: number;
  reverbSend: number;
}

const N = {
  E2: 82.41, F2s: 92.5, G2: 98.0, A2: 110.0, B2: 123.47,
  C3s: 138.59, D3: 146.83, E3: 164.81, F3s: 185.0, G3: 196.0, A3: 220.0, B3: 246.94,
  C4s: 277.18, D4: 293.66, E4: 329.63, F4s: 369.99, G4: 392.0, A4: 440.0, B4: 493.88,
  C5s: 554.37, D5: 587.33, E5: 659.25, F5s: 739.99,
};

/**
 * 16 distinct ambient soundscapes — one unique harmonic hum for every slide.
 */
export const SLIDE_TRACKS: Record<string, SlideTrackConfig> = {
  // 01. Cover — Radiant Warm Opening Hum (Dmaj9 -> Gmaj9)
  cover: {
    name: "Golden Opening",
    bpm: 72,
    chords: [
      [N.D3, N.A3, N.E4, N.F4s],
      [N.G3, N.D4, N.F4s, N.A4],
      [N.B3, N.F4s, N.A4, N.C5s],
      [N.A3, N.E4, N.G4, N.B4],
    ],
    bassRoots: [N.D3 / 2, N.G2, N.B2, N.A2],
    melody: [N.A4, N.D5, N.F5s, N.E5],
    padCutoff: 780,
    padGain: 0.36,
    haloGain: 0.11,
    reverbSend: 0.72,
  },

  // 02. Total Messages — Deep Resonant Sub-Hum (Bm7 -> Gmaj7)
  volume: {
    name: "Deep Signal",
    bpm: 76,
    chords: [
      [N.B2, N.F3s, N.D4, N.A4],
      [N.G2, N.D3, N.B3, N.F4s],
      [N.D3, N.A3, N.E4, N.F4s],
      [N.A2, N.E3, N.C4s, N.E4],
    ],
    bassRoots: [N.B2, N.G2, N.D3 / 2, N.A2],
    melody: [N.F4s, N.A4, N.B4, N.E4],
    padCutoff: 660,
    padGain: 0.35,
    haloGain: 0.09,
    reverbSend: 0.7,
  },

  // 03. First Spark — Warm Midnight Glow (Em9 -> A9sus)
  "first-spark": {
    name: "First Spark",
    bpm: 78,
    chords: [
      [N.E3, N.B3, N.F4s, N.G4],
      [N.A3, N.E4, N.G4, N.B4],
      [N.D3, N.A3, N.E4, N.F4s],
      [N.B3, N.F4s, N.A4, N.D5],
    ],
    bassRoots: [N.E2, N.A2, N.D3 / 2, N.B2],
    melody: [N.B4, N.D5, N.E5, N.A4],
    padCutoff: 760,
    padGain: 0.34,
    haloGain: 0.11,
    reverbSend: 0.72,
  },

  // 04. Peak Rhythm — Warm Breathing Thermal Wash (Gmaj9 -> F#m7)
  "peak-rhythm": {
    name: "Thermal Wash",
    bpm: 84,
    chords: [
      [N.G3, N.D4, N.F4s, N.A4],
      [N.F3s, N.C4s, N.E4, N.A4],
      [N.E3, N.B3, N.D4, N.F4s],
      [N.A3, N.E4, N.G4, N.B4],
    ],
    bassRoots: [N.G2, N.F2s, N.E2, N.A2],
    melody: [N.D5, N.F5s, N.E5, N.B4],
    padCutoff: 840,
    padGain: 0.36,
    haloGain: 0.12,
    reverbSend: 0.68,
  },

  // 05. Your Year — Slow Sweeping Film Wash
  "year-arc": {
    name: "Twelve Months",
    bpm: 68,
    chords: [
      [N.D3, N.A3, N.F4s, N.A4],
      [N.B2, N.F3s, N.D4, N.A4],
      [N.G2, N.D3, N.B3, N.F4s],
      [N.A2, N.E3, N.D4, N.E4],
    ],
    bassRoots: [N.D3 / 2, N.B2, N.G2, N.A2],
    melody: [N.F4s, N.A4, N.D5, N.E5],
    padCutoff: 740,
    padGain: 0.37,
    haloGain: 0.11,
    reverbSend: 0.78,
  },

  // 06. Biggest Day (35mm Screenplay) — Intimate Nostalgic Hum
  "peak-day": {
    name: "35mm Memory",
    bpm: 64,
    chords: [
      [N.B2, N.F3s, N.D4, N.A4],
      [N.G2, N.D3, N.B3, N.F4s],
      [N.D3, N.A3, N.E4, N.F4s],
      [N.F2s, N.C3s, N.A3, N.E4],
    ],
    bassRoots: [N.B2, N.G2, N.D3 / 2, N.F2s],
    melody: [N.F5s, N.E5, N.D5, N.A4],
    padCutoff: 620,
    padGain: 0.35,
    haloGain: 0.1,
    reverbSend: 0.82,
  },

  // 07. Highlights — Velvet Editorial Swell
  highlights: {
    name: "Velvet Swell",
    bpm: 74,
    chords: [
      [N.G3, N.D4, N.F4s, N.B4],
      [N.D3, N.A3, N.E4, N.F4s],
      [N.E3, N.B3, N.D4, N.G4],
      [N.A3, N.E4, N.G4, N.C5s],
    ],
    bassRoots: [N.G2, N.D3 / 2, N.E2, N.A2],
    melody: [N.A4, N.F4s, N.E4, N.B4],
    padCutoff: 740,
    padGain: 0.35,
    haloGain: 0.1,
    reverbSend: 0.72,
  },

  // 08. Reply Speed — Bright Airy Floating Fifths
  "reply-duel": {
    name: "Air Current",
    bpm: 82,
    chords: [
      [N.E3, N.B3, N.F4s, N.G4],
      [N.B2, N.F3s, N.C4s, N.D4],
      [N.G2, N.D3, N.A3, N.B3],
      [N.A2, N.E3, N.B3, N.C4s],
    ],
    bassRoots: [N.E2, N.B2, N.G2, N.A2],
    melody: [N.E5, N.B4, N.D5, N.F5s],
    padCutoff: 780,
    padGain: 0.34,
    haloGain: 0.11,
    reverbSend: 0.68,
  },

  // 09. Who Texts More — Warm Amber Pad
  "share-of-voice": {
    name: "Amber Hum",
    bpm: 74,
    chords: [
      [N.A2, N.E3, N.B3, N.C4s],
      [N.G2, N.D3, N.A3, N.B3],
      [N.D3, N.A3, N.E4, N.F4s],
      [N.B2, N.F3s, N.A3, N.D4],
    ],
    bassRoots: [N.A2, N.G2, N.D3 / 2, N.B2],
    melody: [N.C5s, N.B4, N.A4, N.F4s],
    padCutoff: 720,
    padGain: 0.35,
    haloGain: 0.1,
    reverbSend: 0.72,
  },

  // 10. Longest Silence — Deep Peaceful Stillness (pure warm low drone)
  "days-of-static": {
    name: "Quiet Stillness",
    bpm: 58,
    chords: [
      [N.F2s, N.C3s, N.A3, N.E4],
      [N.D3, N.A3, N.E4, N.F4s],
      [N.B2, N.F3s, N.C4s, N.D4],
      [N.A2, N.E3, N.B3, N.C4s],
    ],
    bassRoots: [N.F2s, N.D3 / 2, N.B2, N.A2],
    melody: [N.A4, N.F4s, N.E4, N.C4s],
    padCutoff: 520,
    padGain: 0.34,
    haloGain: 0.08,
    reverbSend: 0.85,
  },

  // 11. Your Words — Shimmering Luminous Halo
  vocabulary: {
    name: "Luminous Drift",
    bpm: 76,
    chords: [
      [N.D3, N.A3, N.E4, N.F4s],
      [N.A2, N.E3, N.C4s, N.F4s],
      [N.B2, N.F3s, N.D4, N.A4],
      [N.G2, N.D3, N.B3, N.F4s],
    ],
    bassRoots: [N.D3 / 2, N.A2, N.B2, N.G2],
    melody: [N.D5, N.F5s, N.E5, N.B4],
    padCutoff: 820,
    padGain: 0.35,
    haloGain: 0.12,
    reverbSend: 0.76,
  },

  // 12. Top Emojis — Sun-Warmed Major Glow
  emojis: {
    name: "Sun Glow",
    bpm: 80,
    chords: [
      [N.G3, N.D4, N.F4s, N.A4],
      [N.A3, N.E4, N.B4, N.C5s],
      [N.B3, N.F4s, N.A4, N.D5],
      [N.D3, N.A3, N.E4, N.F4s],
    ],
    bassRoots: [N.G2, N.A2, N.B2, N.D3 / 2],
    melody: [N.D5, N.E5, N.F5s, N.A4],
    padCutoff: 860,
    padGain: 0.36,
    haloGain: 0.12,
    reverbSend: 0.7,
  },

  // 13. Links & Regrets — Deep Moody Velvet Hum
  "links-and-regrets": {
    name: "Velvet Midnight",
    bpm: 66,
    chords: [
      [N.E3, N.B3, N.D4, N.F4s],
      [N.F2s, N.C3s, N.A3, N.E4],
      [N.B2, N.F3s, N.A3, N.C4s],
      [N.G2, N.D3, N.F3s, N.B3],
    ],
    bassRoots: [N.E2, N.F2s, N.B2, N.G2],
    melody: [N.B4, N.A4, N.F4s, N.E4],
    padCutoff: 600,
    padGain: 0.35,
    haloGain: 0.09,
    reverbSend: 0.76,
  },

  // 14. Chat Place — Golden-Hour 35mm Cinema Wash
  "chat-place": {
    name: "35mm Sunset",
    bpm: 64,
    chords: [
      [N.D3, N.A3, N.E4, N.F4s],
      [N.F2s, N.C3s, N.A3, N.E4],
      [N.G2, N.D3, N.A3, N.B3],
      [N.E2, N.B2, N.F3s, N.G3],
    ],
    bassRoots: [N.D3 / 2, N.F2s, N.G2, N.E2],
    melody: [N.A4, N.D5, N.E5, N.F5s],
    padCutoff: 740,
    padGain: 0.38,
    haloGain: 0.11,
    reverbSend: 0.84,
  },

  // 15a. Bond Status — Euphoric Ultraviolet Bloom
  chemistry: {
    name: "Ultraviolet Bloom",
    bpm: 74,
    chords: [
      [N.G3, N.D4, N.F4s, N.A4],
      [N.D3, N.A3, N.E4, N.F4s],
      [N.A3, N.E4, N.B4, N.C5s],
      [N.B3, N.F4s, N.A4, N.D5],
    ],
    bassRoots: [N.G2, N.D3 / 2, N.A2, N.B2],
    melody: [N.F5s, N.E5, N.D5, N.B4],
    padCutoff: 900,
    padGain: 0.38,
    haloGain: 0.13,
    reverbSend: 0.78,
  },

  // 15b. Group Awards — Warm Horizon Swell
  "group-awards": {
    name: "The Cast",
    bpm: 78,
    chords: [
      [N.D3, N.A3, N.E4, N.F4s],
      [N.G3, N.D4, N.F4s, N.A4],
      [N.B3, N.F4s, N.A4, N.D5],
      [N.A3, N.E4, N.G4, N.B4],
    ],
    bassRoots: [N.D3 / 2, N.G2, N.B2, N.A2],
    melody: [N.A4, N.D5, N.F5s, N.E5],
    padCutoff: 880,
    padGain: 0.37,
    haloGain: 0.12,
    reverbSend: 0.76,
  },

  // 16. Summary / Credits — Warm Afterglow Hum
  summary: {
    name: "Afterglow",
    bpm: 66,
    chords: [
      [N.D3, N.A3, N.E4, N.F4s],
      [N.G2, N.D3, N.B3, N.F4s],
      [N.B2, N.F3s, N.C4s, N.D4],
      [N.A2, N.E3, N.C4s, N.E4],
    ],
    bassRoots: [N.D3 / 2, N.G2, N.B2, N.A2],
    melody: [N.F5s, N.D5, N.A4, N.F4s],
    padCutoff: 700,
    padGain: 0.36,
    haloGain: 0.11,
    reverbSend: 0.82,
  },
};

export function getSlideTrack(slideId: string): SlideTrackConfig {
  if (slideId === "summary-finale") return SLIDE_TRACKS.summary;
  return SLIDE_TRACKS[slideId] || SLIDE_TRACKS.cover;
}

/**
 * Silky warm stereo hall reverb impulse response — heavily low-pass damped
 * so ambient hums bloom into a lush, dreamy stereo room with zero hiss.
 */
export function createHallReverbBuffer(
  ctx: BaseAudioContext,
  durationSec = 1.85
): AudioBuffer {
  const sr = ctx.sampleRate;
  const length = Math.ceil(sr * durationSec);
  const impulse = ctx.createBuffer(2, length, sr);

  let seed = 0x517cc1b7;
  for (let ch = 0; ch < 2; ch++) {
    const data = impulse.getChannelData(ch);
    let lp1 = 0;
    let lp2 = 0;
    for (let i = 0; i < length; i++) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const white = (seed / 0xffffffff) * 2 - 1;
      const t = i / length;
      const attack = Math.min(1, i / (sr * 0.03));
      const decay = Math.pow(1 - t, 3.0) * attack;
      const coeff = 0.08 + (1 - t) * 0.13;
      lp1 += (white - lp1) * coeff;
      lp2 += (lp1 - lp2) * coeff;
      data[i] = lp2 * decay * 1.95;
    }
  }
  return impulse;
}

/**
 * Schedule a smooth cosine S-curve ramp using discrete linearRamp points.
 */
function scheduleEaseCurve(
  param: AudioParam,
  fromVal: number,
  toVal: number,
  startTime: number,
  durationSec: number,
  steps = 12
) {
  const safeDur = Math.max(0.02, durationSec);
  param.setValueAtTime(fromVal, startTime);
  for (let i = 1; i <= steps; i++) {
    const p = i / steps;
    const ease = 0.5 - 0.5 * Math.cos(Math.PI * p);
    const val = fromVal + (toVal - fromVal) * ease;
    param.linearRampToValueAtTime(val, startTime + safeDur * p);
  }
}

/**
 * Schedule a pure, warm ambient hum segment (zero beats, zero ticks/plucks!)
 * for `slideId` with smooth cosine ease-in and ease-out.
 */
export function scheduleSlideTrack(
  ctx: BaseAudioContext,
  dryBus: AudioNode,
  reverbBus: AudioNode,
  slideId: string,
  startTime: number,
  durationSec: number,
  fadeInSec = 1.25,
  fadeOutSec = 0.75
): GainNode {
  const track = getSlideTrack(slideId);
  const endTime = startTime + durationSec;

  const segBus = ctx.createGain();
  const safeFadeIn = Math.max(0.1, Math.min(fadeInSec, durationSec * 0.48));
  const safeFadeOut = Math.max(0.1, Math.min(fadeOutSec, durationSec * 0.45));

  scheduleEaseCurve(segBus.gain, 0.0001, 1.0, startTime, safeFadeIn);
  const fadeOutStart = Math.max(startTime + safeFadeIn + 0.02, endTime - safeFadeOut);
  if (endTime > fadeOutStart + 0.02) {
    scheduleEaseCurve(segBus.gain, 1.0, 0.0001, fadeOutStart, endTime - fadeOutStart);
  }

  const wetSend = ctx.createGain();
  wetSend.gain.value = track.reverbSend;

  segBus.connect(dryBus);
  segBus.connect(wetSend);
  wetSend.connect(reverbBus);

  const connectPan = (node: AudioNode, pan = 0, t = startTime) => {
    if (typeof ctx.createStereoPanner === "function" && Math.abs(pan) > 0.01) {
      const p = ctx.createStereoPanner();
      p.pan.setValueAtTime(pan, t);
      node.connect(p);
      p.connect(segBus);
    } else {
      node.connect(segBus);
    }
  };

  // --- LAYER 1: Open-Voiced Analog Silk Pad Swell ---
  const playSilkPad = (t: number, freqs: number[], dur: number) => {
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.Q.setValueAtTime(0.65, t);
    filter.frequency.setValueAtTime(track.padCutoff * 0.65, t);
    filter.frequency.exponentialRampToValueAtTime(track.padCutoff, t + dur * 0.48);
    filter.frequency.exponentialRampToValueAtTime(track.padCutoff * 0.7, t + dur);

    const env = ctx.createGain();
    const atk = Math.min(0.85, dur * 0.36);
    const rel = Math.min(0.95, dur * 0.36);
    scheduleEaseCurve(env.gain, 0.0001, track.padGain, t, atk, 8);
    const relStart = Math.max(t + atk + 0.02, t + dur - rel);
    scheduleEaseCurve(env.gain, track.padGain, 0.0001, relStart, t + dur + 0.2 - relStart, 8);

    filter.connect(env);
    env.connect(segBus);

    freqs.forEach((f, idx) => {
      const oscA = ctx.createOscillator();
      const oscB = ctx.createOscillator();
      oscA.type = "sine";
      oscB.type = "triangle";
      oscA.frequency.setValueAtTime(f, t);
      oscB.frequency.setValueAtTime(f, t);
      oscA.detune.setValueAtTime(-4.0, t);
      oscB.detune.setValueAtTime(4.0, t);

      const gA = ctx.createGain();
      const gB = ctx.createGain();
      const scale = 0.34 / Math.sqrt(freqs.length);
      gA.gain.value = scale;
      gB.gain.value = scale * 0.42;

      oscA.connect(gA);
      oscB.connect(gB);
      gA.connect(filter);
      gB.connect(filter);

      oscA.start(t);
      oscB.start(t);
      oscA.stop(t + dur + 0.3);
      oscB.stop(t + dur + 0.3);
      if (idx >= 2) gB.gain.value *= 0.85;
    });
  };

  // --- LAYER 2: Deep Velvety Sub-Hum ---
  const playSubHum = (t: number, freq: number, dur: number) => {
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, t);

    const atk = Math.min(0.75, dur * 0.35);
    const rel = Math.min(0.85, dur * 0.35);
    scheduleEaseCurve(env.gain, 0.0001, 0.34, t, atk, 8);
    const relStart = Math.max(t + atk + 0.02, t + dur - rel);
    scheduleEaseCurve(env.gain, 0.34, 0.0001, relStart, t + dur + 0.15 - relStart, 8);

    osc.connect(env);
    env.connect(segBus);
    osc.start(t);
    osc.stop(t + dur + 0.25);
  };

  // --- LAYER 3: Slow-Blooming Harmonic Halo (pure sine swell, zero sharp attack) ---
  const playHaloSwell = (t: number, freq: number, dur: number, pan: number) => {
    const osc = ctx.createOscillator();
    const lp = ctx.createBiquadFilter();
    const env = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, t);

    lp.type = "lowpass";
    lp.frequency.setValueAtTime(1100, t);

    const peak = track.haloGain;
    const atk = Math.min(0.9, dur * 0.45);
    scheduleEaseCurve(env.gain, 0.0001, peak, t, atk, 8);
    scheduleEaseCurve(env.gain, peak, 0.0001, t + atk, Math.max(0.2, dur - atk), 8);

    osc.connect(lp);
    lp.connect(env);
    connectPan(env, pan, t);
    osc.start(t);
    osc.stop(t + dur + 0.15);
  };

  // --- Slow Breathing Chord Cycle ---
  const barDur = (60 / track.bpm) * 4; // 1 full bar per chord (~2.8–4.1s)
  const overlap = Math.min(0.8, barDur * 0.25);
  const numBars = Math.max(1, Math.ceil(durationSec / barDur));
  const numChords = track.chords.length;

  for (let bar = 0; bar < numBars; bar++) {
    const t = startTime + bar * barDur;
    if (t >= endTime - 0.1) break;

    const remaining = endTime - t;
    const chordDur = Math.min(barDur + overlap, remaining);
    const chord = track.chords[bar % numChords];
    const root = track.bassRoots[bar % track.bassRoots.length];

    playSilkPad(t, chord, chordDur);
    playSubHum(t, root, chordDur);

    const haloNote = track.melody[bar % track.melody.length];
    if (haloNote && chordDur > 0.7) {
      const pan = bar % 2 === 0 ? -0.28 : 0.28;
      playHaloSwell(t + Math.min(0.35, chordDur * 0.18), haloNote, chordDur * 0.82, pan);
    }
  }

  return segBus;
}

/**
 * Offline-renders the complete multi-track ambient MP4 soundtrack — eases in
 * gently over 1.4s, glides through each slide's unique ambient hum with silky
 * 0.65s crossfades, lush stereo hall reverb, and warm broadcast mastering.
 */
export async function renderTimelineSoundtrack(
  slides: Array<{ id: string; durationSec: number; isReveal?: boolean }>,
  starts: number[],
  totalSec: number,
  sampleRate = 48000
): Promise<AudioBuffer> {
  const totalSamples = Math.ceil((totalSec + 0.35) * sampleRate);
  const OfflineCtx =
    window.OfflineAudioContext ||
    (window as unknown as { webkitOfflineAudioContext: typeof OfflineAudioContext })
      .webkitOfflineAudioContext;

  const offline = new OfflineCtx(2, totalSamples, sampleRate);
  const reverbBuf = createHallReverbBuffer(offline, 1.85);

  const compressor = offline.createDynamicsCompressor();
  compressor.threshold.setValueAtTime(-16, 0);
  compressor.knee.setValueAtTime(18, 0);
  compressor.ratio.setValueAtTime(3.0, 0);
  compressor.attack.setValueAtTime(0.015, 0);
  compressor.release.setValueAtTime(0.25, 0);

  const master = offline.createGain();
  const introEase = Math.min(1.4, totalSec * 0.2);
  const outroEase = Math.min(1.5, totalSec * 0.2);

  scheduleEaseCurve(master.gain, 0.0001, 1.7, 0, introEase);
  const outroStart = Math.max(introEase + 0.05, totalSec - outroEase);
  scheduleEaseCurve(master.gain, 1.7, 0.0001, outroStart, Math.max(0.05, totalSec - outroStart));

  compressor.connect(master);
  master.connect(offline.destination);

  const dryBus = offline.createGain();
  dryBus.gain.value = 0.8;
  dryBus.connect(compressor);

  const convolver = offline.createConvolver();
  convolver.buffer = reverbBuf;
  const wetBus = offline.createGain();
  wetBus.gain.value = 0.72;
  convolver.connect(wetBus);
  wetBus.connect(compressor);

  slides.forEach((slide, idx) => {
    const t = starts[idx];
    const isLast = idx === slides.length - 1;
    const overlap = isLast ? 0 : 0.65;
    const segDur = slide.durationSec + overlap;

    scheduleSlideTrack(
      offline,
      dryBus,
      convolver,
      slide.id,
      t,
      segDur,
      idx === 0 ? 1.25 : 0.65,
      isLast ? 1.2 : 0.65
    );
  });

  return await offline.startRendering();
}
