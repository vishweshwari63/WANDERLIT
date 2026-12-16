import { useCallback, useEffect, useRef } from 'react';

/**
 * Procedural zero-dependency Web Audio foley engine for tactile reading interactions:
 * - Page turns (dual bandpass paper flutter)
 * - Sticky note paper tear (crisp serrated high-band burst)
 * - Felt highlighter stroke (soft satin friction sweep)
 * - Silk bookmark placement / rustle
 * - Closed hardcover thud
 */
export function useSanctuarySoundEffects(enabled = true, volume = 75) {
  const ctxRef = useRef(null);
  const enabledRef = useRef(enabled);
  const volumeRef = useRef(volume);

  useEffect(() => {
    enabledRef.current = enabled;
  }, [enabled]);

  useEffect(() => {
    volumeRef.current = volume;
  }, [volume]);

  useEffect(() => {
    return () => {
      if (ctxRef.current) {
        ctxRef.current.close().catch(() => {});
        ctxRef.current = null;
      }
    };
  }, []);

  const getContext = useCallback(() => {
    if (typeof window === 'undefined' || !enabledRef.current) return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctxRef.current || ctxRef.current.state === 'closed') {
      ctxRef.current = new AudioCtx();
    }
    if (ctxRef.current.state === 'suspended') {
      ctxRef.current.resume().catch(() => {});
    }
    return ctxRef.current;
  }, []);

  const createNoiseBuffer = useCallback((ctx, durationSec, pinkTint = true) => {
    const length = Math.max(1, Math.floor(ctx.sampleRate * durationSec));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      if (pinkTint) {
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.950 * b2 + white * 0.048;
        data[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + white * 0.16) * 1.45));
      } else {
        data[i] = white;
      }
    }
    return buffer;
  }, []);

  const gainScale = useCallback(() => {
    const clamped = Math.max(0, Math.min(100, Number(volumeRef.current ?? 75)));
    return (clamped / 100) * 0.55;
  }, []);

  /** Filtered pink/white noise envelope with dual-sweep bandpass resonance mimicking vellum page turning. */
  const playPageTurn = useCallback(() => {
    const ctx = getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const level = gainScale();
    if (level <= 0.005) return;

    const src = ctx.createBufferSource();
    src.buffer = createNoiseBuffer(ctx, 0.36, true);

    const bp1 = ctx.createBiquadFilter();
    bp1.type = 'bandpass';
    bp1.frequency.setValueAtTime(620, now);
    bp1.frequency.exponentialRampToValueAtTime(2100, now + 0.14);
    bp1.frequency.exponentialRampToValueAtTime(780, now + 0.34);
    bp1.Q.value = 1.6;

    const bp2 = ctx.createBiquadFilter();
    bp2.type = 'highpass';
    bp2.frequency.setValueAtTime(420, now);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.001, now);
    env.gain.linearRampToValueAtTime(level * 0.72, now + 0.045);
    env.gain.exponentialRampToValueAtTime(level * 0.24, now + 0.16);
    env.gain.linearRampToValueAtTime(level * 0.48, now + 0.22);
    env.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

    src.connect(bp1);
    bp1.connect(bp2);
    bp2.connect(env);
    env.connect(ctx.destination);
    src.start(now);
    src.stop(now + 0.36);
  }, [createNoiseBuffer, gainScale, getContext]);

  /** Crisp high-frequency serrated noise burst when tearing off a sticky note sheet. */
  const playPaperTear = useCallback(() => {
    const ctx = getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const level = gainScale();
    if (level <= 0.005) return;

    const src = ctx.createBufferSource();
    src.buffer = createNoiseBuffer(ctx, 0.26, false);

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(4200, now);
    bp.frequency.exponentialRampToValueAtTime(1650, now + 0.24);
    bp.Q.value = 2.4;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.001, now);
    // Slight serrated pulses along the tear duration
    for (let step = 0; step < 6; step++) {
      const t = now + step * 0.036;
      env.gain.linearRampToValueAtTime(level * (0.8 - step * 0.1), t + 0.014);
      env.gain.linearRampToValueAtTime(level * 0.18, t + 0.032);
    }
    env.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

    src.connect(bp);
    bp.connect(env);
    env.connect(ctx.destination);
    src.start(now);
    src.stop(now + 0.26);
  }, [createNoiseBuffer, gainScale, getContext]);

  /** Soft felt-tip friction bandpass sweep when highlighting text. */
  const playHighlighterStroke = useCallback(() => {
    const ctx = getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const level = gainScale();
    if (level <= 0.005) return;

    const src = ctx.createBufferSource();
    src.buffer = createNoiseBuffer(ctx, 0.22, true);

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1350, now);
    bp.frequency.exponentialRampToValueAtTime(2400, now + 0.19);
    bp.Q.value = 3.2;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.001, now);
    env.gain.linearRampToValueAtTime(level * 0.42, now + 0.04);
    env.gain.exponentialRampToValueAtTime(0.001, now + 0.21);

    src.connect(bp);
    bp.connect(env);
    env.connect(ctx.destination);
    src.start(now);
    src.stop(now + 0.22);
  }, [createNoiseBuffer, gainScale, getContext]);

  /** High-sheen fabric rustle when placing or tapping a silk ribbon bookmark. */
  const playBookmarkSilk = useCallback(() => {
    const ctx = getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const level = gainScale();
    if (level <= 0.005) return;

    const src = ctx.createBufferSource();
    src.buffer = createNoiseBuffer(ctx, 0.32, true);

    const hp = ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.setValueAtTime(2900, now);
    hp.frequency.exponentialRampToValueAtTime(4800, now + 0.18);
    hp.Q.value = 2.0;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.001, now);
    env.gain.linearRampToValueAtTime(level * 0.34, now + 0.06);
    env.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

    src.connect(hp);
    hp.connect(env);
    env.connect(ctx.destination);
    src.start(now);
    src.stop(now + 0.31);
  }, [createNoiseBuffer, gainScale, getContext]);

  /** Warm low-pass muffled leather hardcover thud on book close. */
  const playBookClose = useCallback(() => {
    const ctx = getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const level = gainScale();
    if (level <= 0.005) return;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(118, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.16);

    const oscGain = ctx.createGain();
    oscGain.gain.setValueAtTime(0.001, now);
    oscGain.gain.linearRampToValueAtTime(level * 0.68, now + 0.012);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

    const noise = ctx.createBufferSource();
    noise.buffer = createNoiseBuffer(ctx, 0.18, true);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(420, now);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.001, now);
    noiseGain.gain.linearRampToValueAtTime(level * 0.45, now + 0.015);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    noise.connect(lp);
    lp.connect(noiseGain);
    noiseGain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.22);
    noise.start(now);
    noise.stop(now + 0.18);
  }, [createNoiseBuffer, gainScale, getContext]);

  /** Subtle brass & felt-tip click when picking a highlighter pen or eraser from the stand. */
  const playPenPick = useCallback(() => {
    const ctx = getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const level = gainScale();
    if (level <= 0.005) return;

    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(940, now);
    osc.frequency.exponentialRampToValueAtTime(480, now + 0.055);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.001, now);
    env.gain.linearRampToValueAtTime(level * 0.35, now + 0.008);
    env.gain.exponentialRampToValueAtTime(0.001, now + 0.065);

    osc.connect(env);
    env.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.07);
  }, [gainScale, getContext]);

  return {
    playPageTurn,
    playPaperTear,
    playHighlighterStroke,
    playBookmarkSilk,
    playBookClose,
    playPenPick,
  };
}
