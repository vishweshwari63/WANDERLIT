import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Creates a looping procedural noise buffer (white, pink, or brown) for Web Audio soundscapes.
 */
function createNoiseBuffer(ctx, kind = 'pink', seconds = 3) {
  const sampleRate = ctx.sampleRate;
  const length = sampleRate * seconds;
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);

  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  let b3 = 0;
  let b4 = 0;
  let b5 = 0;
  let b6 = 0;
  let lastOut = 0;

  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    if (kind === 'white') {
      data[i] = white * 0.5;
    } else if (kind === 'brown') {
      lastOut = (lastOut + 0.02 * white) / 1.02;
      data[i] = lastOut * 2.8;
    } else {
      // Pink noise
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.08;
      b6 = white * 0.115926;
    }
  }
  return buffer;
}

/**
 * Builds a continuous, smooth Web Audio soundscape graph connected to a layer GainNode.
 * Returns a cleanup callback to stop oscillators/timers when the layer stops.
 */
function startAmbienceLayerGraph(ctx, ambienceId, targetGainNode) {
  const stoppables = [];
  const timers = [];

  const attachNoise = (kind, filterType, freq, q = 0.7, gainVal = 0.45) => {
    const src = ctx.createBufferSource();
    src.buffer = createNoiseBuffer(ctx, kind, 4);
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.value = freq;
    filter.Q.value = q;

    const gain = ctx.createGain();
    gain.gain.value = gainVal;

    src.connect(filter);
    filter.connect(gain);
    gain.connect(targetGainNode);
    src.start();
    stoppables.push(src);
    return { filter, gain };
  };

  const attachTone = (type, freq, gainVal, lfoFreq = 0, lfoDepth = 0) => {
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.value = freq;

    const gain = ctx.createGain();
    gain.gain.value = gainVal;

    if (lfoFreq > 0 && lfoDepth > 0) {
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = lfoFreq;
      lfoGain.gain.value = lfoDepth;
      lfo.connect(lfoGain);
      lfoGain.connect(gain.gain);
      lfo.start();
      stoppables.push(lfo);
    }

    osc.connect(gain);
    gain.connect(targetGainNode);
    osc.start();
    stoppables.push(osc);
  };

  switch (ambienceId) {
    case 'moonlight': {
      const { filter } = attachNoise('pink', 'bandpass', 420, 1.4, 0.32);
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = 0.11;
      lfoGain.gain.value = 180;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      lfo.start();
      stoppables.push(lfo);

      attachTone('sine', 220, 0.045, 0.15, 0.015);
      attachTone('sine', 329.63, 0.03, 0.09, 0.012);
      break;
    }
    case 'cozy-cafe': {
      attachNoise('brown', 'lowpass', 520, 0.6, 0.55);
      attachNoise('pink', 'bandpass', 950, 0.9, 0.14);
      attachTone('triangle', 146.83, 0.02, 0.12, 0.008);
      break;
    }
    case 'coffee-with-rain': {
      attachNoise('brown', 'lowpass', 480, 0.7, 0.42);
      attachNoise('pink', 'highpass', 1800, 0.7, 0.22);
      attachNoise('pink', 'bandpass', 1100, 0.8, 0.14);
      break;
    }
    case 'romantic': {
      attachTone('sine', 196.0, 0.055, 0.14, 0.015);
      attachTone('triangle', 246.94, 0.03, 0.1, 0.01);
      attachTone('sine', 293.66, 0.028, 0.08, 0.01);
      attachNoise('brown', 'lowpass', 320, 0.7, 0.25);
      break;
    }
    case 'quiet-library': {
      attachNoise('brown', 'lowpass', 280, 0.6, 0.35);
      const tickTimer = window.setInterval(() => {
        if (ctx.state !== 'running') return;
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(1200, now);
        g.gain.setValueAtTime(0.018, now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.04);
        osc.connect(g);
        g.connect(targetGainNode);
        osc.start(now);
        osc.stop(now + 0.05);
      }, 2000);
      timers.push(tickTimer);
      break;
    }
    case 'midnight-ocean-waves': {
      const { filter, gain } = attachNoise('pink', 'lowpass', 520, 0.8, 0.38);
      const waveLfo = ctx.createOscillator();
      const freqMod = ctx.createGain();
      const ampMod = ctx.createGain();
      waveLfo.frequency.value = 0.14; // ~7s ocean swell
      freqMod.gain.value = 340;
      ampMod.gain.value = 0.22;
      waveLfo.connect(freqMod);
      freqMod.connect(filter.frequency);
      waveLfo.connect(ampMod);
      ampMod.connect(gain.gain);
      waveLfo.start();
      stoppables.push(waveLfo);
      break;
    }
    case 'rain-on-windowpane': {
      attachNoise('pink', 'highpass', 1400, 0.6, 0.26);
      attachNoise('brown', 'lowpass', 420, 0.7, 0.38);
      const dropTimer = window.setInterval(() => {
        if (ctx.state !== 'running') return;
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(900 + Math.random() * 1400, now);
        g.gain.setValueAtTime(0.015, now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
        osc.connect(g);
        g.connect(targetGainNode);
        osc.start(now);
        osc.stop(now + 0.07);
      }, 240);
      timers.push(dropTimer);
      break;
    }
    case 'crackling-fireplace':
    default: {
      attachNoise('brown', 'lowpass', 300, 0.7, 0.58);
      const crackleTimer = window.setInterval(() => {
        if (ctx.state !== 'running') return;
        const now = ctx.currentTime;
        const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.03), ctx.sampleRate);
        const ch = buf.getChannelData(0);
        for (let i = 0; i < ch.length; i++) {
          ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ch.length * 0.22));
        }
        const src = ctx.createBufferSource();
        src.buffer = buf;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 1800 + Math.random() * 2400;
        bp.Q.value = 1.6;
        const g = ctx.createGain();
        g.gain.value = 0.14 + Math.random() * 0.22;
        src.connect(bp);
        bp.connect(g);
        g.connect(targetGainNode);
        src.start(now);
      }, 190);
      timers.push(crackleTimer);
      break;
    }
  }

  return () => {
    timers.forEach((t) => window.clearInterval(t));
    stoppables.forEach((node) => {
      try {
        node.stop();
      } catch {
        // ignore already stopped
      }
      try {
        node.disconnect();
      } catch {
        // ignore
      }
    });
  };
}

/**
 * Synchronized multi-layer ambient soundscape hook with smooth fades, volume, mute,
 * dual-layer mixing, and session elapsed timer.
 */
export function useAmbienceAudio(initialId = 'moonlight') {
  const [activeId, setActiveId] = useState(initialId);
  const [mixId, setMixId] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(70);
  const [mixVolume, setMixVolume] = useState(40);
  const [muted, setMuted] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const engineRef = useRef({
    ctx: null,
    masterGain: null,
    primaryCleanup: null,
    primaryGain: null,
    mixCleanup: null,
    mixGain: null,
  });

  const ensureContext = useCallback(async () => {
    if (typeof window === 'undefined') return null;
    const engine = engineRef.current;
    if (!engine.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      const ctx = new AudioCtx();
      const master = ctx.createGain();
      master.gain.value = muted ? 0 : volume / 100;
      master.connect(ctx.destination);
      engine.ctx = ctx;
      engine.masterGain = master;
    }
    if (engine.ctx.state === 'suspended') {
      await engine.ctx.resume();
    }
    return engine.ctx;
  }, [muted, volume]);

  const stopLayer = useCallback((cleanupKey, gainKey) => {
    const engine = engineRef.current;
    const ctx = engine.ctx;
    const oldCleanup = engine[cleanupKey];
    const oldGain = engine[gainKey];
    engine[cleanupKey] = null;
    engine[gainKey] = null;

    if (ctx && oldGain) {
      const now = ctx.currentTime;
      oldGain.gain.cancelScheduledValues(now);
      oldGain.gain.setValueAtTime(oldGain.gain.value, now);
      oldGain.gain.linearRampToValueAtTime(0.0001, now + 0.32);
      window.setTimeout(() => {
        oldCleanup?.();
        try {
          oldGain.disconnect();
        } catch {
          // ignore
        }
      }, 360);
    } else {
      oldCleanup?.();
    }
  }, []);

  const startLayer = useCallback(
    (id, targetGainLevel, cleanupKey, gainKey) => {
      const engine = engineRef.current;
      const ctx = engine.ctx;
      const master = engine.masterGain;
      if (!ctx || !master || !id) return;

      stopLayer(cleanupKey, gainKey);

      const layerGain = ctx.createGain();
      const now = ctx.currentTime;
      layerGain.gain.setValueAtTime(0.0001, now);
      layerGain.gain.linearRampToValueAtTime(targetGainLevel, now + 0.45);
      layerGain.connect(master);

      engine[gainKey] = layerGain;
      engine[cleanupKey] = startAmbienceLayerGraph(ctx, id, layerGain);
    },
    [stopLayer]
  );

  // Sync master volume / mute smoothly
  useEffect(() => {
    const { ctx, masterGain } = engineRef.current;
    if (!ctx || !masterGain) return;
    const now = ctx.currentTime;
    const nextLevel = muted ? 0 : volume / 100;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setValueAtTime(masterGain.gain.value, now);
    masterGain.gain.linearRampToValueAtTime(nextLevel, now + 0.12);
  }, [volume, muted]);

  // Sync mix volume smoothly
  useEffect(() => {
    const { ctx, mixGain } = engineRef.current;
    if (!ctx || !mixGain) return;
    const now = ctx.currentTime;
    mixGain.gain.cancelScheduledValues(now);
    mixGain.gain.setValueAtTime(mixGain.gain.value, now);
    mixGain.gain.linearRampToValueAtTime((mixVolume / 100) * 0.75, now + 0.15);
  }, [mixVolume]);

  // Session timer ticks while playing
  useEffect(() => {
    if (!isPlaying) return undefined;
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  // Cleanup AudioContext on unmount
  useEffect(() => {
    const engine = engineRef.current;
    return () => {
      engine.primaryCleanup?.();
      engine.mixCleanup?.();
      if (engine.ctx) {
        engine.ctx.close().catch(() => {});
      }
    };
  }, []);

  const selectAndPlay = useCallback(
    async (nextId) => {
      await ensureContext();
      if (nextId === activeId && isPlaying) {
        stopLayer('primaryCleanup', 'primaryGain');
        stopLayer('mixCleanup', 'mixGain');
        setIsPlaying(false);
        return;
      }

      setActiveId(nextId);
      if (mixId === nextId) {
        setMixId(null);
        stopLayer('mixCleanup', 'mixGain');
      }
      startLayer(nextId, 0.9, 'primaryCleanup', 'primaryGain');
      if (mixId && mixId !== nextId) {
        startLayer(mixId, (mixVolume / 100) * 0.75, 'mixCleanup', 'mixGain');
      }
      setIsPlaying(true);
    },
    [activeId, isPlaying, mixId, mixVolume, ensureContext, startLayer, stopLayer]
  );

  const togglePlayPause = useCallback(async () => {
    await ensureContext();
    if (isPlaying) {
      stopLayer('primaryCleanup', 'primaryGain');
      stopLayer('mixCleanup', 'mixGain');
      setIsPlaying(false);
    } else {
      startLayer(activeId, 0.9, 'primaryCleanup', 'primaryGain');
      if (mixId && mixId !== activeId) {
        startLayer(mixId, (mixVolume / 100) * 0.75, 'mixCleanup', 'mixGain');
      }
      setIsPlaying(true);
    }
  }, [activeId, isPlaying, mixId, mixVolume, ensureContext, startLayer, stopLayer]);

  const toggleMixLayer = useCallback(
    async (nextMixId) => {
      if (!nextMixId || nextMixId === activeId || nextMixId === mixId) {
        setMixId(null);
        stopLayer('mixCleanup', 'mixGain');
        return;
      }
      setMixId(nextMixId);
      if (isPlaying) {
        await ensureContext();
        startLayer(nextMixId, (mixVolume / 100) * 0.75, 'mixCleanup', 'mixGain');
      }
    },
    [activeId, mixId, isPlaying, mixVolume, ensureContext, startLayer, stopLayer]
  );

  const resetTimer = useCallback(() => {
    setElapsedSeconds(0);
  }, []);

  return {
    activeId,
    mixId,
    isPlaying,
    volume,
    mixVolume,
    muted,
    elapsedSeconds,
    setVolume,
    setMixVolume,
    toggleMute: () => setMuted((prev) => !prev),
    selectAndPlay,
    togglePlayPause,
    toggleMixLayer,
    resetTimer,
  };
}

/**
 * Continuous, non-pausable Web Audio soundscape hook for BookReadingSanctuaryPage.
 * Starts automatically on mount and stops/disposes strictly on unmount.
 */
export function useContinuousAmbienceAudio(
  ambienceId = 'moonlight',
  initialVolume = 75,
  mixId = null,
  mixVolume = 45
) {
  const [volume, setVolume] = useState(initialVolume);
  const [isMuted, setIsMuted] = useState(false);
  const engineRef = useRef({
    ctx: null,
    masterGain: null,
    primaryCleanup: null,
    mixCleanup: null,
  });

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return undefined;

    const ctx = new AudioCtx();
    const masterGain = ctx.createGain();
    masterGain.gain.value = Math.max(0.05, Math.min(1, initialVolume / 100));
    masterGain.connect(ctx.destination);

    const primaryGain = ctx.createGain();
    primaryGain.gain.value = 0.9;
    primaryGain.connect(masterGain);
    const primaryCleanup = startAmbienceLayerGraph(ctx, ambienceId || 'moonlight', primaryGain);

    let mixCleanup = null;
    if (mixId && mixId !== ambienceId) {
      const mixGain = ctx.createGain();
      mixGain.gain.value = (Math.max(10, Math.min(100, mixVolume)) / 100) * 0.75;
      mixGain.connect(masterGain);
      mixCleanup = startAmbienceLayerGraph(ctx, mixId, mixGain);
    }

    const engine = engineRef.current;
    engine.ctx = ctx;
    engine.masterGain = masterGain;
    engine.primaryCleanup = primaryCleanup;
    engine.mixCleanup = mixCleanup;

    const resumeAudio = () => {
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
    };
    resumeAudio();

    window.addEventListener('pointerdown', resumeAudio, { once: true, passive: true });
    window.addEventListener('keydown', resumeAudio, { once: true, passive: true });

    return () => {
      window.removeEventListener('pointerdown', resumeAudio);
      window.removeEventListener('keydown', resumeAudio);
      primaryCleanup?.();
      mixCleanup?.();
      engine.primaryCleanup = null;
      engine.mixCleanup = null;
      engine.masterGain = null;
      engine.ctx = null;
      ctx.close().catch(() => {});
    };
  }, [ambienceId, initialVolume, mixId, mixVolume]);

  useEffect(() => {
    const { ctx, masterGain } = engineRef.current;
    if (!ctx || !masterGain) return;
    const now = ctx.currentTime;
    const nextLevel = isMuted ? 0 : Math.max(0.02, Math.min(1, volume / 100));
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setValueAtTime(masterGain.gain.value, now);
    masterGain.gain.linearRampToValueAtTime(nextLevel, now + 0.12);
  }, [volume, isMuted]);

  return {
    volume,
    setVolume,
    isMuted,
    setIsMuted,
  };
}
