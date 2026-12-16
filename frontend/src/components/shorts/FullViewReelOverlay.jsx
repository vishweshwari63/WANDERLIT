import { useEffect } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Bookmark,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Download,
  Heart,
  MessageCircle,
  Minimize2,
  Pause,
  Play,
  Share2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { resolveMediaUrl } from '../../services/notificationsStore';

function formatCompactCount(count = 0) {
  if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`;
  if (count >= 1000) return `${(count / 1000).toFixed(1)}K`;
  return String(count);
}

export default function FullViewReelOverlay({
  reel,
  preset,
  activeIndex,
  totalCount,
  isPlaying,
  progressPct,
  audioEnabled,
  volume,
  downloading,
  onChangeVolume,
  onTogglePlay,
  onToggleAudio,
  onStep,
  onClose,
  onLike,
  onOpenComments,
  onShare,
  onSave,
  onDownload,
  onFollow,
  onTakeMeToBook,
  videoRef,
}) {
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        e.preventDefault();
        onStep(1);
      }
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        e.preventDefault();
        onStep(-1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, onStep]);

  if (!reel) return null;

  const resolvedVideo = resolveMediaUrl(reel.videoUrl);
  const hasSeparateAudio = Boolean(resolveMediaUrl(reel.audioUrl));

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: prefersReducedMotion ? 0.01 : 0.22 }}
      className="fixed inset-0 z-50 bg-[#0B0A0C]/96 backdrop-blur-2xl flex flex-col items-center justify-center p-3 sm:p-6 text-[#F5F2EB]"
      role="dialog"
      aria-modal="true"
      aria-label={`Full view reel: ${reel.title}`}
    >
      {/* Top Overlay Controls */}
      <div className="w-full max-w-4xl flex items-center justify-between gap-3 pb-3">
        <div className="flex items-center gap-2.5">
          <span className="rounded-full px-3 py-1 bg-[#3D101C]/75 border border-[#E5C158]/40 font-quest text-[10px] uppercase tracking-[0.2em] text-[#E5C158]">
            {reel.worldName} · {(reel.moods || []).slice(0, 2).join(' • ')}
          </span>
          <span className="font-quest text-xs text-[#9D8EC7]">
            {activeIndex + 1} / {totalCount}
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Volume Control */}
          <div className="hidden sm:flex items-center gap-2 rounded-full border border-[#E5C158]/30 bg-[#141015]/85 px-3 py-1.5">
            <button
              type="button"
              onClick={onToggleAudio}
              aria-label={audioEnabled ? 'Mute audio' : 'Unmute audio'}
              className="text-[#E5C158] cursor-pointer"
            >
              {audioEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
            <input
              type="range"
              min={0}
              max={100}
              value={audioEnabled ? volume : 0}
              onChange={(e) => onChangeVolume(Number(e.target.value))}
              aria-label="Reel volume"
              className="w-20 accent-[#E5C158] cursor-pointer"
            />
          </div>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E5C158]/45 bg-[#141015]/90 px-4 py-1.5 font-quest text-[11px] uppercase tracking-wider text-[#E5C158] hover:bg-[#3D101C]/65 cursor-pointer"
          >
            <Minimize2 className="w-3.5 h-3.5" />
            <span>Exit Full View</span>
          </button>
        </div>
      </div>

      {/* Main Full-View Stage */}
      <div className="relative flex items-center justify-center gap-4 sm:gap-6 w-full max-w-4xl flex-1 min-h-0">
        <div
          onClick={onTogglePlay}
          className="relative h-full max-h-[82vh] aspect-[9/16] max-w-full rounded-3xl border-2 border-[#E5C158]/65 overflow-hidden bg-[#0B0A0C] shadow-[0_32px_90px_rgba(0,0,0,0.9),0_0_44px_rgba(229,193,88,0.22)] cursor-pointer select-none"
        >
          {resolvedVideo ? (
            <video
              ref={videoRef}
              src={resolvedVideo}
              autoPlay
              loop
              playsInline
              muted={!audioEnabled || hasSeparateAudio}
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : (
            <div className="absolute inset-0 overflow-hidden">
              <img
                src={preset.image}
                alt={reel.title}
                className="h-full w-full object-cover object-center"
              />
              <div className="absolute inset-0" style={{ background: preset.gradient }} />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#0B0A0C] via-[#0B0A0C]/20 to-[#0B0A0C]/55"
              />
              <div className="absolute inset-x-8 top-20 flex flex-col items-center text-center pointer-events-none">
                <span className="rounded-full px-3 py-0.5 bg-[#0B0A0C]/75 border border-[#E5C158]/40 font-quest text-[10px] uppercase tracking-[0.2em] text-[#E5C158] mb-3">
                  60s Full View • {reel.worldName}
                </span>
                <div className="w-28 h-36 rounded-xl border border-[#E5C158]/55 bg-[#141015]/88 p-3 flex flex-col justify-between shadow-2xl">
                  <span className="font-quest text-[9px] uppercase tracking-wider text-[#E5C158]/80">
                    {preset.hookLabel}
                  </span>
                  <span className="font-display text-base font-semibold leading-tight text-[#F5F2EB]">
                    {reel.title}
                  </span>
                  <span className="text-[10px] text-[#9D8EC7] truncate">{reel.authorName}</span>
                </div>
              </div>
            </div>
          )}

          {/* Top Progress Bar */}
          <div className="absolute top-3 inset-x-4 z-20 flex items-center gap-2">
            <div className="h-1 flex-1 rounded-full bg-[#F5F2EB]/20 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#F2D675] to-[#E5C158] transition-all duration-200"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <span className="font-quest text-[10px] text-[#F5F2EB]/85 tabular-nums">
              {Math.max(1, Math.round(60 - (progressPct / 100) * 60))}s
            </span>
          </div>

          {/* Audio Status Pill */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleAudio();
            }}
            className={`absolute top-7 left-4 z-20 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-quest uppercase tracking-wider border backdrop-blur-sm cursor-pointer ${
              audioEnabled
                ? 'bg-[#E5C158] text-[#0B0A0C] border-[#F2D675] font-semibold'
                : 'bg-[#0B0A0C]/75 text-[#E5C158] border-[#E5C158]/40'
            }`}
          >
            {audioEnabled ? <Volume2 className="w-3 h-3" /> : <VolumeX className="w-3 h-3" />}
            <span>{audioEnabled ? 'Audio On' : 'Tap for Audio'}</span>
          </button>

          {!isPlaying && (
            <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#0B0A0C]/35">
              <div className="h-16 w-16 rounded-full bg-[#0B0A0C]/85 border border-[#E5C158]/60 flex items-center justify-center text-[#E5C158] shadow-xl">
                <Play className="w-7 h-7 ml-0.5" />
              </div>
            </div>
          )}

          {/* Right Action Rail */}
          <div
            className="absolute right-3 bottom-24 z-20 flex flex-col items-center gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={onLike}
              className="flex flex-col items-center gap-0.5 cursor-pointer hover:scale-110 transition-transform"
              aria-label="Like reel"
            >
              <Heart
                className={`w-6 h-6 ${
                  reel.liked ? 'fill-[#E5C158] text-[#E5C158]' : 'text-[#F2D675]'
                }`}
              />
              <span className="font-quest text-[10px]">{formatCompactCount(reel.likesCount)}</span>
            </button>

            <button
              type="button"
              onClick={onOpenComments}
              className="flex flex-col items-center gap-0.5 cursor-pointer hover:scale-110 transition-transform"
              aria-label="Comments"
            >
              <MessageCircle className="w-6 h-6 text-[#F2D675]" />
              <span className="font-quest text-[10px]">{formatCompactCount(reel.commentsCount)}</span>
            </button>

            <button
              type="button"
              onClick={onShare}
              className="flex flex-col items-center gap-0.5 cursor-pointer hover:scale-110 transition-transform"
              aria-label="Share"
            >
              <Share2 className="w-6 h-6 text-[#F2D675]" />
              <span className="font-quest text-[10px]">Share</span>
            </button>

            <button
              type="button"
              onClick={onSave}
              className="flex flex-col items-center gap-0.5 cursor-pointer hover:scale-110 transition-transform"
              aria-label="Save locally"
            >
              <Bookmark
                className={`w-6 h-6 ${
                  reel.saved ? 'fill-[#E5C158] text-[#E5C158]' : 'text-[#F2D675]'
                }`}
              />
              <span className="font-quest text-[10px]">{reel.saved ? 'Saved' : 'Save'}</span>
            </button>

            <button
              type="button"
              disabled={downloading}
              onClick={onDownload}
              className="flex flex-col items-center gap-0.5 cursor-pointer hover:scale-110 transition-transform disabled:opacity-50"
              aria-label="Download reel"
            >
              <Download className="w-6 h-6 text-[#F2D675]" />
              <span className="font-quest text-[10px]">{downloading ? '...' : 'Save File'}</span>
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onTogglePlay();
              }}
              aria-label={isPlaying ? 'Pause reel' : 'Play reel'}
              className="h-9 w-9 rounded-full border border-[#E5C158]/45 bg-[#0B0A0C]/80 flex items-center justify-center text-[#E5C158] cursor-pointer"
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
            </button>
          </div>

          {/* Bottom Caption & Take Me to Book CTA */}
          <div
            className="absolute inset-x-4 bottom-4 z-20 space-y-2.5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="pr-14 space-y-1.5">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-semibold text-xs text-[#F5F2EB]">{reel.authorHandle}</span>
                <button
                  type="button"
                  onClick={onFollow}
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold cursor-pointer ${
                    reel.following
                      ? 'bg-[#0B0A0C]/80 border border-[#E5C158]/60 text-[#E5C158]'
                      : 'bg-[#E5C158] text-[#0B0A0C]'
                  }`}
                >
                  {reel.following ? 'Following' : '+ Follow'}
                </button>
              </div>
              <p className="text-xs text-[#F5F2EB]/92 line-clamp-2">
                {reel.caption} <span className="text-[#E5C158]">{reel.hashtags}</span>
              </p>
            </div>

            <button
              type="button"
              onClick={onTakeMeToBook}
              className="w-full rounded-xl bg-gradient-to-r from-[#F2D675] via-[#E5C158] to-[#D4AF37] px-4 py-2.5 text-[#0B0A0C] shadow-[0_8px_24px_rgba(229,193,88,0.4)] cursor-pointer text-center"
            >
              <div className="flex items-center justify-center gap-1.5 text-xs font-bold">
                <BookOpen className="w-4 h-4" />
                <span>Take me to book →</span>
              </div>
            </button>
          </div>
        </div>

        {/* Vertical Prev / Next Navigation Buttons */}
        {totalCount > 1 && (
          <div className="flex flex-col items-center gap-3">
            <button
              type="button"
              onClick={() => onStep(-1)}
              aria-label="Previous reel"
              className="h-11 w-11 rounded-full border border-[#E5C158]/40 bg-[#141015]/85 text-[#E5C158] hover:border-[#E5C158] hover:bg-[#3D101C]/50 inline-flex items-center justify-center cursor-pointer"
            >
              <ChevronUp className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => onStep(1)}
              aria-label="Next reel"
              className="h-11 w-11 rounded-full border border-[#E5C158]/40 bg-[#141015]/85 text-[#E5C158] hover:border-[#E5C158] hover:bg-[#3D101C]/50 inline-flex items-center justify-center cursor-pointer"
            >
              <ChevronDown className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>
    </motion.div>
  );
}
