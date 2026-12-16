import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Bookmark,
  BookOpen,
  Flame,
  Highlighter,
  Library,
  Moon,
  StickyNote,
  TrendingUp,
} from 'lucide-react';
import QuestBadge from './QuestBadge';
import HorizontalSmoothRail from './HorizontalSmoothRail';
import { EXPERIENCE_FEATURES } from '../data/landingData';

const FEATURE_ICONS = {
  'page-turn': BookOpen,
  highlight: Highlighter,
  'sticky-notes': StickyNote,
  bookmarks: Bookmark,
  progress: TrendingUp,
  ambience: Flame,
  library: Library,
};

export default function ExperienceSection({
  ambienceMode,
  onToggleAmbience,
  reducedMotion = false,
}) {
  const [activeFeatureId, setActiveFeatureId] = useState('highlight');
  const [highlightIndex, setHighlightIndex] = useState(0);

  const isCandle = ambienceMode === 'candlelight';

  const passages = [
    '“In the hush between two turned pages, time forgets how to hurry.”',
    '“Every margin holds a lantern left behind by the reader who walked here.”',
  ];

  return (
    <section
      id="experience"
      data-quest-index="2"
      className="relative z-20 min-h-screen flex items-center py-24 px-5 sm:px-8 lg:px-10 overflow-hidden"
    >
      {/* Reading ambience glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-all duration-700"
        style={{
          background: isCandle
            ? 'radial-gradient(circle at 32% 48%, rgba(229, 193, 88, 0.16), rgba(61, 16, 28, 0.24) 42%, transparent 72%)'
            : 'radial-gradient(circle at 32% 48%, rgba(157, 142, 199, 0.16), rgba(18, 17, 19, 0.55) 48%, transparent 76%)',
        }}
      />

      <div className="relative mx-auto w-full max-w-7xl space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Interactive Reader Sanctuary Preview */}
          <motion.div
            initial={{ opacity: 0, x: reducedMotion ? 0 : -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: reducedMotion ? 0.01 : 0.8 }}
            className="lg:col-span-6 space-y-5"
          >
            <div className="glass-panel rounded-2xl p-5 sm:p-6 space-y-5 transition-all duration-500">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5C158]/20 pb-4">
                <div>
                  <p className="font-quest text-[11px] uppercase tracking-[0.2em] text-[#E5C158]">
                    Reader Sanctuary Preview
                  </p>
                  <p className="text-xs text-[#F4EFE6]/70">
                    {isCandle ? 'Warm Candlelight Ambience' : 'Moonlit Dark Ambience'}
                  </p>
                </div>

                <div className="inline-flex rounded-full p-1 bg-[#0B0A0C]/85 border border-[#E5C158]/25">
                  <button
                    type="button"
                    onClick={() => onToggleAmbience('candlelight')}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-quest uppercase tracking-wider transition-all cursor-pointer ${
                      isCandle
                        ? 'bg-[#E5C158] text-[#0B0A0C] font-semibold'
                        : 'text-[#F4EFE6]/70 hover:text-[#E5C158]'
                    }`}
                  >
                    <Flame className="w-3.5 h-3.5" />
                    Candlelight
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleAmbience('dark')}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-quest uppercase tracking-wider transition-all cursor-pointer ${
                      !isCandle
                        ? 'bg-[#9D8EC7] text-[#0B0A0C] font-semibold'
                        : 'text-[#F4EFE6]/70 hover:text-[#9D8EC7]'
                    }`}
                  >
                    <Moon className="w-3.5 h-3.5" />
                    Dark Mode
                  </button>
                </div>
              </div>

              {/* Illuminated Page Excerpt with animated highlight */}
              <div
                className={`rounded-xl p-5 border transition-all duration-500 ${
                  isCandle
                    ? 'bg-[#1D1512]/80 border-[#E5C158]/30'
                    : 'bg-[#0D0C12]/90 border-[#9D8EC7]/30'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] font-quest uppercase tracking-widest text-[#F4EFE6]/60 mb-3">
                  <span>Chapter IV · Interactive Page</span>
                  <span className="inline-flex items-center gap-1 text-[#E5C158]">
                    <Bookmark className="w-3.5 h-3.5 fill-current" />
                    Bookmarked
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setHighlightIndex((prev) => (prev + 1) % passages.length)}
                  className="text-left w-full cursor-pointer group"
                  title="Click to cycle highlighted passage"
                >
                  <p className="font-display text-xl sm:text-2xl italic leading-relaxed text-[#F4EFE6]">
                    <span
                      className={`px-1.5 py-0.5 rounded transition-colors duration-500 ${
                        isCandle
                          ? 'bg-[#E5C158]/28 text-[#FFF4D6]'
                          : 'bg-[#9D8EC7]/28 text-[#EFEAFE]'
                      }`}
                    >
                      {passages[highlightIndex]}
                    </span>
                  </p>
                  <span className="mt-2 inline-block text-[11px] font-quest text-[#E5C158]/80 group-hover:underline">
                    Tap passage to toggle golden highlight →
                  </span>
                </button>

                {/* Reading Progress Bar */}
                <div className="mt-5 space-y-1.5">
                  <div className="flex justify-between text-[11px] font-quest text-[#F4EFE6]/65">
                    <span>Reading Progress</span>
                    <span className="text-[#E5C158]">68% · 14 min left</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-[#0B0A0C] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: '68%',
                        background: isCandle
                          ? 'linear-gradient(90deg, #D4AF37, #E5C158)'
                          : 'linear-gradient(90deg, #9D8EC7, #E5C158)',
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Floating Glassmorphic Sticky Note Preview */}
              <div className="glass-pill rounded-xl p-4 flex items-start gap-3 border-[#E5C158]/35">
                <StickyNote className="w-4 h-4 text-[#E5C158] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-quest text-[11px] uppercase tracking-wider text-[#E5C158]">
                    Personal Sticky Note · Page 42
                  </p>
                  <p className="text-xs text-[#F4EFE6]/80 leading-relaxed">
                    &ldquo;Save this metaphor for my personal library notes—love the calm pacing here.&rdquo;
                  </p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right Section Heading */}
          <motion.div
            initial={{ opacity: 0, x: reducedMotion ? 0 : 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: reducedMotion ? 0.01 : 0.8 }}
            className="lg:col-span-6 space-y-6"
          >
            <QuestBadge label="Quest 03 | Immersive Readers" />

            <h2 className="font-display text-3xl sm:text-5xl lg:text-6xl font-semibold text-[#F4EFE6] leading-[1.08]">
              Don&apos;t just read the story.{' '}
              <span className="italic text-[#E5C158]">Step inside it.</span>
            </h2>

            <p className="text-sm sm:text-base lg:text-lg text-[#F4EFE6]/78 max-w-xl leading-relaxed">
              Every detail inside WANDERLIT is crafted to feel serene, tactile, and deeply personal—from realistic page turns to your private shelf of highlights and notes.
            </p>
          </motion.div>
        </div>

        {/* 7 Reading Experience Points — Horizontal Smooth Scrolling */}
        <HorizontalSmoothRail
          items={EXPERIENCE_FEATURES}
          reducedMotion={reducedMotion}
          speedPxPerSec={40}
          ariaLabel="Seven immersive reading experience features"
          label="07 Reading Rituals · Smooth Horizontal Scroll"
          renderItem={(feat, index, isDuplicate) => {
            const Icon = FEATURE_ICONS[feat.id] || BookOpen;
            const isSelected = activeFeatureId === feat.id;

            return (
              <button
                type="button"
                tabIndex={isDuplicate ? -1 : 0}
                onClick={() => setActiveFeatureId(feat.id)}
                onMouseEnter={() => setActiveFeatureId(feat.id)}
                className={`w-full h-full min-h-[168px] text-left glass-panel rounded-2xl p-5 flex flex-col justify-between transition-all duration-300 cursor-pointer ${
                  isSelected
                    ? 'border-[#E5C158]/75 bg-[#3D101C]/40 -translate-y-1 shadow-[0_14px_34px_rgba(229,193,88,0.16)]'
                    : 'hover:border-[#E5C158]/45'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E5C158]/15 text-[#E5C158] border border-[#E5C158]/25">
                      <Icon className="w-4 h-4" />
                    </span>
                    <span className="font-quest text-[11px] uppercase tracking-[0.2em] text-[#9D8EC7]">
                      0{index + 1} / 07
                    </span>
                  </div>

                  <h3 className="font-quest text-base font-semibold text-[#F4EFE6]">
                    {feat.title}
                  </h3>
                </div>

                <p className="text-xs sm:text-sm text-[#F4EFE6]/75 leading-relaxed pt-2">
                  {feat.detail}
                </p>
              </button>
            );
          }}
        />
      </div>
    </section>
  );
}
