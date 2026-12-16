import { motion, useReducedMotion } from 'framer-motion';
import { BookMarked, Compass, LogOut, Sparkles, User } from 'lucide-react';
import BrandLogo from '../BrandLogo';
import GoldFiligreeCorner from '../GoldFiligreeCorner';

export default function ReaderHeaderBar({
  bookTitle,
  chapterLabel,
  authorName,
  coverGradient,
  accentColor = '#E5C158',
  ambienceName = 'Rain on Windowpane',
  isAmbienceMuted = false,
  displayName = 'Wanderer',
  isClosed = false,
  onOpenAmbienceControls,
  onChangeAmbience,
  onToggleProfile,
  onCloseBookAndReturn,
}) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <header className="relative z-30 px-3 sm:px-6 pt-3 pb-1.5">
      <div className="relative mx-auto max-w-[1440px] rounded-2xl border border-[#E5C158]/28 bg-[#141015]/84 backdrop-blur-xl px-3.5 sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-3 shadow-[0_18px_46px_rgba(0,0,0,0.72)]">
        <GoldFiligreeCorner positionClass="top-1.5 left-1.5" sizeClass="w-4 h-4" />
        <GoldFiligreeCorner positionClass="top-1.5 right-1.5 rotate-90" sizeClass="w-4 h-4" />

        {/* Left: Crest + Mini Cover + Book Title & Chapter + Author */}
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <div className="flex items-center gap-2.5 shrink-0 pr-2.5 border-r border-[#E5C158]/20">
            <BrandLogo className="h-9 w-9 shrink-0" glow />
            <div className="hidden md:block leading-none">
              <div className="font-logo text-[11px] font-bold tracking-[0.26em] text-[#E5C158]">
                WANDERLIT
              </div>
              <div className="font-quest text-[8px] uppercase tracking-[0.24em] text-[#9D8EC7] mt-1">
                Reading Sanctuary
              </div>
            </div>
          </div>

          {/* Mini Book Cover Thumbnail */}
          <div
            aria-hidden="true"
            className="hidden sm:flex h-10 w-7 shrink-0 rounded border border-[#E5C158]/55 shadow-[0_6px_14px_rgba(0,0,0,0.65)] items-end p-1 relative overflow-hidden"
            style={{
              background:
                coverGradient || 'linear-gradient(155deg, #3D101C 0%, #140F12 75%, #0B0A0C 100%)',
            }}
          >
            <span
              className="h-full w-0.5 rounded-full opacity-75"
              style={{ backgroundColor: accentColor }}
            />
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <h1 className="font-display text-base sm:text-xl font-semibold text-[#F5EFE2] truncate max-w-[230px] sm:max-w-md">
                {bookTitle}
              </h1>
              <span className="font-quest text-[10px] uppercase tracking-[0.16em] text-[#E5C158] truncate">
                • {chapterLabel}
              </span>
            </div>
            <p className="font-body text-[11px] text-[#9D8EC7] truncate">
              by <span className="text-[#F5EFE2]/90 font-medium">{authorName}</span>
            </p>
          </div>
        </div>

        {/* Right: Live Soundscape Pill + Profile + Close Book & Return */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenAmbienceControls}
            className="inline-flex items-center gap-2 rounded-full border border-[#E5C158]/32 bg-[#0B0A0C]/78 px-3 py-1.5 hover:border-[#E5C158] transition-colors cursor-pointer"
            title="Adjust sanctuary soundscape & foley effects"
          >
            {/* Animated Sound Equalizer Bars */}
            <span className="inline-flex items-end gap-0.5 h-3" aria-hidden="true">
              {[0.55, 1, 0.7, 0.9].map((heightRatio, idx) => (
                <motion.span
                  key={idx}
                  animate={
                    prefersReducedMotion || isAmbienceMuted
                      ? { scaleY: isAmbienceMuted ? 0.25 : heightRatio }
                      : {
                          scaleY: [heightRatio * 0.45, heightRatio, heightRatio * 0.55],
                        }
                  }
                  transition={{
                    duration: 0.75 + idx * 0.16,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  style={{ originY: 1 }}
                  className={`w-[2.5px] h-full rounded-full ${
                    isAmbienceMuted ? 'bg-[#9D8EC7]/55' : 'bg-[#E5C158]'
                  }`}
                />
              ))}
            </span>
            <span className="font-quest text-[10px] uppercase tracking-wider text-[#F2D675] max-w-[160px] sm:max-w-none truncate">
              {ambienceName}
            </span>
            <span className="hidden lg:inline font-quest text-[9px] uppercase tracking-[0.18em] text-[#9D8EC7]">
              • {isAmbienceMuted ? 'Muted' : 'Live Soundscape'}
            </span>
          </button>

          <button
            type="button"
            onClick={onChangeAmbience}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[#9D8EC7]/35 bg-[#0B0A0C]/70 px-3 py-1.5 font-quest text-[10px] uppercase tracking-wider text-[#D2C7F2] hover:border-[#E5C158]/65 hover:text-[#F2D675] transition-colors cursor-pointer"
            title="Switch sanctuary backdrop scene"
          >
            <Compass className="w-3.5 h-3.5 text-[#E5C158]" />
            <span className="hidden xl:inline">Scene</span>
          </button>

          <button
            type="button"
            onClick={onToggleProfile}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E5C158]/30 bg-[#0B0A0C]/75 px-3 py-1.5 font-quest text-[10px] uppercase tracking-wider text-[#F5EFE2] hover:border-[#E5C158] transition-colors cursor-pointer"
          >
            <User className="w-3.5 h-3.5 text-[#E5C158]" />
            <span className="hidden sm:inline max-w-[100px] truncate">{displayName}</span>
          </button>

          <button
            type="button"
            onClick={onCloseBookAndReturn}
            className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#E5C158] via-[#D4AF37] to-[#B98E28] px-3.5 py-1.5 font-quest text-[10px] font-semibold uppercase tracking-wider text-[#0B0A0C] shadow-[0_0_20px_rgba(229,193,88,0.28)] hover:shadow-[0_0_28px_rgba(229,193,88,0.45)] transition-all cursor-pointer"
          >
            {isClosed ? <LogOut className="w-3.5 h-3.5" /> : <BookMarked className="w-3.5 h-3.5" />}
            <span>{isClosed ? 'Return to Rack' : 'Close Book & Return'}</span>
          </button>
        </div>
      </div>

      {/* Subtle gold shimmer indicator pill if closed */}
      {isClosed && (
        <div className="mx-auto mt-1.5 max-w-fit rounded-full border border-[#E5C158]/35 bg-[#141015]/80 px-3 py-0.5 font-quest text-[9px] uppercase tracking-[0.22em] text-[#E5C158] flex items-center gap-1.5">
          <Sparkles className="w-2.5 h-2.5" />
          <span>Volume Resting Safely on Desk</span>
        </div>
      )}
    </header>
  );
}
