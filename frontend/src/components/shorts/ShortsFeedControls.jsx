import { motion, useReducedMotion } from 'framer-motion';
import { Bookmark, Clock, Plus, Shuffle, Sparkles, TrendingUp } from 'lucide-react';
import GoldFiligreeCorner from '../GoldFiligreeCorner';
import { POSTED_BY_OPTIONS, SORT_OPTIONS } from './shortsConstants';

export default function ShortsFeedControls({
  feedMode,
  onChangeFeedMode,
  sortBy,
  onChangeSortBy,
  postedWindow,
  onChangePostedWindow,
  savedOnly,
  onToggleSavedOnly,
  savedCount = 0,
  canPublish,
  onOpenPublish,
  selectedMood,
  onClearMood,
  isDark,
  totalReelsCount,
}) {
  const prefersReducedMotion = useReducedMotion();

  const surfaceClass = isDark
    ? 'bg-[#141015]/82 border-[#E5C158]/28 text-[#F5F2EB]'
    : 'bg-[#FFFBF1]/90 border-[#B98E28]/35 text-[#1F1712]';
  const selectClass = isDark
    ? 'bg-[#0B0A0C]/85 border-[#E5C158]/28 text-[#F5F2EB]'
    : 'bg-[#FFFDF7] border-[#B98E28]/40 text-[#1F1712]';
  const subText = isDark ? 'text-[#9D8EC7]' : 'text-[#6A5A7E]';

  return (
    <div
      className={`relative rounded-2xl border p-4 sm:p-5 backdrop-blur-xl space-y-3.5 ${surfaceClass}`}
      style={{
        boxShadow: isDark
          ? '0 20px 50px rgba(0,0,0,0.6), 0 0 28px rgba(229,193,88,0.08)'
          : '0 16px 38px rgba(45,28,12,0.1)',
      }}
    >
      <GoldFiligreeCorner positionClass="top-2 left-2" sizeClass="w-5 h-5" />
      <GoldFiligreeCorner positionClass="top-2 right-2 rotate-90" sizeClass="w-5 h-5" />

      {/* Top Row: Title + Feed Mode Toggle + Publish CTA */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight">
              WANDERLIT Shorts — 60s Book Reels
            </h2>
            <span className="rounded-full px-2.5 py-0.5 bg-[#E5C158]/15 border border-[#E5C158]/35 font-quest text-[10px] uppercase tracking-wider text-[#E5C158]">
              {totalReelsCount} Reels
            </span>
            {selectedMood && (
              <button
                type="button"
                onClick={onClearMood}
                className="inline-flex items-center gap-1 rounded-full bg-[#3D101C]/70 border border-[#E5C158]/45 px-2.5 py-0.5 font-quest text-[10px] uppercase tracking-wider text-[#F2D675] cursor-pointer"
              >
                <span>{selectedMood} ×</span>
              </button>
            )}
          </div>
          <p className={`text-xs sm:text-sm ${subText}`}>
            Vertical Instagram-Reels book discovery • Scroll or swipe to immerse
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Mixed-Up Moods vs Recommended Algorithm Toggle */}
          <div
            role="tablist"
            aria-label="Shorts feed algorithm mode"
            className={`relative inline-grid grid-cols-2 p-1 rounded-full border ${
              isDark ? 'bg-[#0B0A0C]/85 border-[#E5C158]/28' : 'bg-[#F5ECD4] border-[#B98E28]/35'
            }`}
          >
            {[
              { id: 'mixed', label: 'Mixed-Up Moods', Icon: Shuffle },
              { id: 'recommended', label: 'Recommended', Icon: TrendingUp },
            ].map(({ id, label, Icon }) => {
              const active = feedMode === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onChangeFeedMode(id)}
                  className={`relative z-10 inline-flex items-center justify-center gap-1.5 rounded-full px-3.5 py-1.5 font-quest text-[11px] uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'text-[#0B0A0C] font-semibold'
                      : isDark
                        ? 'text-[#F5F2EB]/75 hover:text-[#E5C158]'
                        : 'text-[#4A3828] hover:text-[#1F1712]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId={prefersReducedMotion ? undefined : 'shortsFeedModePill'}
                      transition={
                        prefersReducedMotion
                          ? { duration: 0.01 }
                          : { type: 'spring', stiffness: 400, damping: 30 }
                      }
                      className="absolute inset-0 rounded-full bg-gradient-to-r from-[#F2D675] via-[#E5C158] to-[#D4AF37]"
                    />
                  )}
                  <span className="relative z-10 inline-flex items-center gap-1.5">
                    <Icon className="w-3 h-3" />
                    <span>{label}</span>
                  </span>
                </button>
              );
            })}
          </div>

          {canPublish && (
            <button
              type="button"
              onClick={onOpenPublish}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E5C158]/45 bg-[#3D101C]/55 px-4 py-2 font-quest text-[11px] uppercase tracking-wider text-[#F2D675] hover:border-[#E5C158] hover:shadow-[0_0_16px_rgba(229,193,88,0.28)] transition-all cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Post Book Reel</span>
            </button>
          )}
        </div>
      </div>

      {/* Bottom Row: Sort + Posted By (Time Window) + Saved Locally Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E5C158]/15">
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Sort Selector */}
          <label className="inline-flex items-center gap-2 text-xs">
            <span className="font-quest text-[10px] uppercase tracking-[0.18em] text-[#E5C158] inline-flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              Sort
            </span>
            <select
              aria-label="Sort reels"
              value={sortBy}
              onChange={(e) => onChangeSortBy(e.target.value)}
              className={`rounded-xl border px-3 py-1.5 font-quest text-xs focus:border-[#E5C158] focus:outline-none ${selectClass}`}
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>

          {/* Posted By Time Window */}
          <label className="inline-flex items-center gap-2 text-xs">
            <span className="font-quest text-[10px] uppercase tracking-[0.18em] text-[#9D8EC7] inline-flex items-center gap-1">
              <Clock className="w-3 h-3" />
              Posted By
            </span>
            <select
              aria-label="Filter by posted time window"
              value={postedWindow}
              onChange={(e) => onChangePostedWindow(e.target.value)}
              className={`rounded-xl border px-3 py-1.5 font-quest text-xs focus:border-[#E5C158] focus:outline-none ${selectClass}`}
            >
              {POSTED_BY_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <button
          type="button"
          onClick={onToggleSavedOnly}
          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-quest text-[10px] uppercase tracking-wider border transition-all cursor-pointer ${
            savedOnly
              ? 'bg-[#E5C158] text-[#0B0A0C] border-[#E5C158] font-semibold'
              : isDark
                ? 'border-[#E5C158]/30 bg-[#0B0A0C]/70 text-[#E5C158] hover:border-[#E5C158]'
                : 'border-[#B98E28]/35 bg-[#FFFDF7] text-[#8B6211]'
          }`}
        >
          <Bookmark className={`w-3 h-3 ${savedOnly ? 'fill-[#0B0A0C]' : ''}`} />
          <span>Saved Reels ({savedCount})</span>
        </button>
      </div>
    </div>
  );
}
