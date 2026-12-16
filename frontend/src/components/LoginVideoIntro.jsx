import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Volume2, VolumeX } from 'lucide-react';
import logoVideo from '../assets/logovideo.mp4';

export default function LoginVideoIntro() {
  const navigate = useNavigate();
  const location = useLocation();
  const prefersReducedMotion = useReducedMotion();
  const videoRef = useRef(null);
  const completedRef = useRef(false);
  const [isMuted, setIsMuted] = useState(true);
  const [needsManualPlay, setNeedsManualPlay] = useState(false);

  const destination = location.state?.next || '/dashboard';

  const proceedToDashboard = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    navigate(destination, { replace: true });
  }, [destination, navigate]);

  useEffect(() => {
    if (prefersReducedMotion) {
      const timer = window.setTimeout(proceedToDashboard, 550);
      return () => window.clearTimeout(timer);
    }

    const videoEl = videoRef.current;
    if (!videoEl) return undefined;

    let cancelled = false;
    const startPlayback = async () => {
      try {
        videoEl.muted = false;
        setIsMuted(false);
        await videoEl.play();
      } catch {
        if (cancelled) return;
        try {
          videoEl.muted = true;
          setIsMuted(true);
          await videoEl.play();
        } catch {
          if (!cancelled) {
            setNeedsManualPlay(true);
          }
        }
      }
    };

    startPlayback();

    const safetyTimer = window.setTimeout(proceedToDashboard, 20000);
    return () => {
      cancelled = true;
      window.clearTimeout(safetyTimer);
    };
  }, [prefersReducedMotion, proceedToDashboard]);

  const toggleMute = () => {
    const videoEl = videoRef.current;
    if (!videoEl) return;
    const nextMuted = !videoEl.muted;
    videoEl.muted = nextMuted;
    setIsMuted(nextMuted);
    if (videoEl.paused) {
      videoEl.play().catch(() => {});
    }
  };

  return (
    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: prefersReducedMotion ? 0.1 : 0.45 }}
      className="relative min-h-screen w-full overflow-hidden bg-[#0B0A0C] text-[#F5F2EB] flex flex-col items-center justify-center px-4 py-6"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, rgba(229, 193, 88, 0.18) 0%, rgba(61, 16, 28, 0.34) 44%, rgba(11, 10, 12, 0.98) 78%)',
        }}
      />

      <div className="relative z-10 w-full max-w-4xl flex flex-col items-center gap-6">
        <div className="relative w-full aspect-video max-h-[75vh] overflow-hidden rounded-3xl border border-[#E5C158]/35 bg-[#121113] shadow-[0_28px_90px_rgba(0,0,0,0.85),0_0_60px_rgba(229,193,88,0.16)]">
          <video
            ref={videoRef}
            src={logoVideo}
            playsInline
            autoPlay
            muted={isMuted}
            onEnded={proceedToDashboard}
            onError={proceedToDashboard}
            className="h-full w-full object-cover"
          />

          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#0B0A0C]/80 to-transparent" />

          {needsManualPlay && (
            <button
              type="button"
              onClick={() => {
                setNeedsManualPlay(false);
                videoRef.current?.play().catch(proceedToDashboard);
              }}
              className="absolute inset-0 m-auto h-14 w-52 rounded-full font-quest text-xs font-semibold uppercase tracking-[0.2em] text-[#0B0A0C] bg-gradient-to-r from-[#F0D278] via-[#E5C158] to-[#D4AF37] shadow-[0_0_28px_rgba(229,193,88,0.55)] cursor-pointer"
            >
              Play Realm Intro
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={toggleMute}
            aria-label={isMuted ? 'Unmute intro video' : 'Mute intro video'}
            className="inline-flex items-center gap-2 rounded-full px-4 py-2 font-quest text-xs uppercase tracking-[0.18em] text-[#F5F2EB]/85 bg-[#141015]/85 border border-[#E5C158]/30 hover:border-[#E5C158] hover:text-[#E5C158] transition-colors cursor-pointer"
          >
            {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            <span>{isMuted ? 'Unmute' : 'Sound On'}</span>
          </button>

          <button
            type="button"
            onClick={proceedToDashboard}
            className="inline-flex items-center gap-2 rounded-full px-5 py-2 font-quest text-xs font-semibold uppercase tracking-[0.18em] text-[#0B0A0C] bg-gradient-to-r from-[#F0D278] via-[#E5C158] to-[#D4AF37] shadow-[0_0_22px_rgba(229,193,88,0.35)] hover:shadow-[0_0_30px_rgba(229,193,88,0.55)] transition-all cursor-pointer"
          >
            <span>Enter Dashboard</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </motion.main>
  );
}
