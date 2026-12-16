import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import quietLibraryImg from '../../assets/Quiet_library.jpeg';
import exploreHeroImg from '../../assets/explore_hero.jpeg';
import fantasyCardImg from '../../assets/category_card/Fantasy.jpeg';
import poetryCardImg from '../../assets/category_card/poetry.jpeg';
import romanceCardImg from '../../assets/category_card/romance.jpeg';

const SCENE_ART_MAP = {
  moonlight: fantasyCardImg,
  'cozy-cafe': exploreHeroImg,
  'coffee-with-rain': exploreHeroImg,
  romantic: romanceCardImg,
  'quiet-library': quietLibraryImg,
  'midnight-ocean-waves': fantasyCardImg,
  'rain-on-windowpane': poetryCardImg,
  'crackling-fireplace': romanceCardImg,
};

/**
 * Builds a seamless 3-second WAV loop blob URL tailored to the selected ambience scene
 * so an authentic <audio loop> element always plays continuously alongside the Web Audio synthesizer.
 */
function buildAmbientLoopWavUrl(ambienceId) {
  if (typeof window === 'undefined' || typeof Blob === 'undefined') return '';
  const sampleRate = 16000;
  const durationSec = 3;
  const numSamples = sampleRate * durationSec;
  const buffer = new ArrayBuffer(44 + numSamples * 2);
  const view = new DataView(buffer);

  const writeString = (offset, str) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };
  writeString(0, 'RIFF');
  view.setUint32(4, 36 + numSamples * 2, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeString(36, 'data');
  view.setUint32(40, numSamples * 2, true);

  let lp = 0;
  let lp2 = 0;
  const isOcean = ambienceId === 'midnight-ocean-waves';
  const isFire = ambienceId === 'crackling-fireplace';
  const isRain = ambienceId === 'rain-on-windowpane' || ambienceId === 'coffee-with-rain';

  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    // Loop-crossfade envelope across start/end edges to avoid clicks
    const edgeFade =
      i < 800 ? i / 800 : i > numSamples - 800 ? (numSamples - i) / 800 : 1;
    const white = Math.random() * 2 - 1;
    lp = lp * 0.96 + white * 0.04;
    lp2 = lp2 * 0.86 + white * 0.14;

    let sample = lp * 0.35;
    if (isOcean) {
      const wave = 0.45 + 0.55 * Math.sin((t / durationSec) * Math.PI * 2);
      sample = lp * 0.65 * wave;
    } else if (isFire) {
      const pop = Math.random() > 0.997 ? (Math.random() * 2 - 1) * 0.45 : 0;
      sample = lp * 0.42 + pop;
    } else if (isRain) {
      sample = lp * 0.32 + lp2 * 0.24;
    } else {
      const hum = Math.sin(t * Math.PI * 2 * 110) * 0.015;
      sample = lp * 0.22 + hum;
    }

    const int16 = Math.max(-32767, Math.min(32767, Math.floor(sample * edgeFade * 32767)));
    view.setInt16(44 + i * 2, int16, true);
  }

  return URL.createObjectURL(new Blob([buffer], { type: 'audio/wav' }));
}

/**
 * Full-bleed live animated background + <video autoPlay loop muted playsInline>
 * + continuous <audio loop> player behind the reading desk.
 */
export default function AmbienceBackdropStage({
  ambience,
  volume = 75,
  isMuted = false,
}) {
  const prefersReducedMotion = useReducedMotion();
  const canvasRef = useRef(null);
  const audioRef = useRef(null);
  const [videoFailed, setVideoFailed] = useState(false);

  const ambienceId = ambience?.id || 'rain-on-windowpane';
  const directVideoUrl =
    ambience?.videoUrl ||
    (ambience?.mediaSrc && /\.(mp4|webm|mov|m4v|ogg)(\?|$)/i.test(ambience.mediaSrc)
      ? ambience.mediaSrc
      : '');
  const backdropPhoto =
    ambience?.imageUrl || SCENE_ART_MAP[ambienceId] || quietLibraryImg;

  // Generate offline-safe continuous WAV loop URL if no explicit ambience.audioUrl is provided
  const generatedLoopUrl = useMemo(() => {
    if (ambience?.audioUrl) return '';
    return buildAmbientLoopWavUrl(ambienceId);
  }, [ambienceId, ambience?.audioUrl]);

  useEffect(() => {
    return () => {
      if (generatedLoopUrl && generatedLoopUrl.startsWith('blob:')) {
        URL.revokeObjectURL(generatedLoopUrl);
      }
    };
  }, [generatedLoopUrl]);

  const audioLoopSrc = ambience?.audioUrl || generatedLoopUrl;

  // Keep <audio loop> continuously playing whenever unmuted and on the reading page
  useEffect(() => {
    const el = audioRef.current;
    if (!el) return undefined;
    el.volume = isMuted ? 0 : Math.max(0.02, Math.min(1, volume / 100)) * 0.42;
    el.muted = Boolean(isMuted);

    const tryPlay = () => {
      if (!isMuted) {
        el.play().catch(() => {});
      }
    };
    tryPlay();

    window.addEventListener('pointerdown', tryPlay, { once: true, passive: true });
    window.addEventListener('keydown', tryPlay, { once: true, passive: true });
    return () => {
      window.removeEventListener('pointerdown', tryPlay);
      window.removeEventListener('keydown', tryPlay);
    };
  }, [audioLoopSrc, volume, isMuted]);

  // 60fps Canvas Atmospheric Scene Animation (Rain drops, Hearth embers, Ocean shimmer, Moonlit stars, Cafe steam)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let rafId = null;
    let width = 0;
    let height = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const isRain = ambienceId === 'rain-on-windowpane' || ambienceId === 'coffee-with-rain';
    const isFire = ambienceId === 'crackling-fireplace';
    const isOcean = ambienceId === 'midnight-ocean-waves';
    const isCafe = ambienceId === 'cozy-cafe' || ambienceId === 'coffee-with-rain';

    const drops = Array.from({ length: isRain ? 115 : 42 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      len: 14 + Math.random() * 24,
      speedY: isRain ? 8 + Math.random() * 10 : 0.4 + Math.random() * 0.9,
      speedX: isRain ? -1.4 - Math.random() * 1.1 : (Math.random() - 0.5) * 0.35,
      size: 1 + Math.random() * 2.4,
      alpha: 0.16 + Math.random() * 0.46,
    }));

    const orbs = Array.from({ length: 24 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 22 + Math.random() * 68,
      phase: Math.random() * Math.PI * 2,
      hue: isFire ? '#E58F3C' : isOcean ? '#7DA8D8' : '#E5C158',
    }));

    let tick = 0;
    const drawFrame = () => {
      tick += 0.018;
      ctx.clearRect(0, 0, width, height);

      // Soft warm atmospheric bokeh lights
      orbs.forEach((orb, idx) => {
        const pulse = 0.5 + 0.5 * Math.sin(tick + orb.phase + idx * 0.4);
        const gx = orb.x + Math.sin(tick * 0.5 + orb.phase) * 18;
        const gy = orb.y + Math.cos(tick * 0.4 + orb.phase) * 14;
        const grad = ctx.createRadialGradient(gx, gy, 0, gx, gy, orb.r);
        grad.addColorStop(0, `${orb.hue}${Math.round(pulse * 32).toString(16).padStart(2, '0')}`);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(gx, gy, orb.r, 0, Math.PI * 2);
        ctx.fill();
      });

      if (isOcean) {
        // Moonlit tidal wave ribbons across lower half
        for (let w = 0; w < 5; w++) {
          ctx.beginPath();
          const baseY = height * (0.58 + w * 0.08);
          ctx.moveTo(0, baseY);
          for (let x = 0; x <= width; x += 40) {
            const y = baseY + Math.sin(x * 0.01 + tick * (1.2 + w * 0.25)) * (8 + w * 2.5);
            ctx.lineTo(x, y);
          }
          ctx.strokeStyle = `rgba(195, 220, 255, ${0.14 - w * 0.02})`;
          ctx.lineWidth = 1.6;
          ctx.stroke();
        }
      }

      if (isRain) {
        ctx.lineCap = 'round';
        drops.forEach((d) => {
          ctx.strokeStyle = `rgba(222, 232, 255, ${d.alpha})`;
          ctx.lineWidth = 1.15;
          ctx.beginPath();
          ctx.moveTo(d.x, d.y);
          ctx.lineTo(d.x + d.speedX * 1.8, d.y + d.len);
          ctx.stroke();

          if (!prefersReducedMotion) {
            d.x += d.speedX;
            d.y += d.speedY;
            if (d.y > height + 30) {
              d.y = -30;
              d.x = Math.random() * (width + 120);
            }
            if (d.x < -40) d.x = width + 20;
          }
        });
      } else {
        // Rising embers (Fireplace), steam particles (Cafe), or drifting starlight dust
        drops.forEach((p) => {
          ctx.fillStyle = isFire
            ? `rgba(255, 168, 76, ${p.alpha + 0.15})`
            : isCafe
              ? `rgba(245, 224, 186, ${p.alpha})`
              : `rgba(229, 193, 88, ${p.alpha})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();

          if (!prefersReducedMotion) {
            p.y -= p.speedY * (isFire ? 1.8 : 0.9);
            p.x += Math.sin(tick + p.y * 0.02) * 0.45 + p.speedX;
            if (p.y < -20) {
              p.y = height + 20;
              p.x = Math.random() * width;
            }
          }
        });
      }

      if (!prefersReducedMotion) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    drawFrame();
    return () => {
      window.removeEventListener('resize', resize);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [ambienceId, prefersReducedMotion]);

  return (
    <>
      <audio
        ref={audioRef}
        src={audioLoopSrc}
        loop
        autoPlay
        muted={isMuted}
        playsInline
        className="hidden"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
        style={{
          background:
            ambience?.tint ||
            'linear-gradient(155deg, #161829 0%, #0B0A0C 60%, #3D101C 100%)',
        }}
      >
        {/* Textured Full-Bleed Base Photography with Slow Candlelight Drift */}
        <motion.img
          src={backdropPhoto}
          alt=""
          animate={prefersReducedMotion ? undefined : { scale: [1.03, 1.1, 1.03] }}
          transition={{ duration: 30, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute inset-0 h-full w-full object-cover opacity-52 saturate-110"
        />

        {/* Live Looping Background Video When Direct Video Source Is Present */}
        {directVideoUrl && !videoFailed && (
          <video
            key={directVideoUrl}
            src={directVideoUrl}
            autoPlay
            loop
            muted
            playsInline
            onError={() => setVideoFailed(true)}
            className="absolute inset-0 h-full w-full object-cover opacity-72"
          />
        )}

        {/* Secondary Embedded Scene Frame if Selected from Ambience Catalog Without Direct MP4 */}
        {!directVideoUrl && ambience?.embedUrl && ambience?.mediaType === 'pinterest' && (
          <iframe
            src={ambience.embedUrl}
            title={`${ambience.name} Sanctuary Background`}
            frameBorder="0"
            scrolling="no"
            allow="autoplay; encrypted-media; picture-in-picture"
            className="absolute inset-0 h-full w-full border-0 scale-[1.22] opacity-28 mix-blend-screen pointer-events-none"
          />
        )}

        {/* Live Procedural 60fps Atmospheric Scene Canvas (Rain / Fire Embers / Waves / Steam) */}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 h-full w-full pointer-events-none opacity-95"
        />

        {/* Warm Candlelight Halo + Mahogany Desk Vignette */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 46%, rgba(229, 193, 88, 0.14) 0%, rgba(61, 16, 28, 0.34) 38%, rgba(11, 10, 12, 0.78) 80%, rgba(8, 6, 8, 0.94) 100%)',
          }}
        />
        <div
          className="absolute inset-x-0 bottom-0 h-44"
          style={{
            background:
              'linear-gradient(180deg, transparent 0%, rgba(20, 14, 16, 0.72) 52%, rgba(11, 10, 12, 0.96) 100%)',
          }}
        />
      </div>
    </>
  );
}
