import { useState } from 'react';
import { motion } from 'framer-motion';
import { Globe2, Sparkles } from 'lucide-react';
import QuestBadge from './QuestBadge';
import { DIVERSE_CATEGORIES, VOICE_TRADITIONS } from '../data/landingData';

export default function DiverseVoicesSection({ onTintChange, reducedMotion = false }) {
  const [selectedCategory, setSelectedCategory] = useState(DIVERSE_CATEGORIES[0]);

  const handleSelectCategory = (category) => {
    setSelectedCategory(category);
    onTintChange?.(category.tintHex);
  };

  return (
    <section
      id="voices"
      data-quest-index="5"
      className="relative z-20 min-h-screen flex items-center py-24 px-5 sm:px-8 lg:px-10 overflow-hidden"
    >
      {/* Dynamic lighting shift based on selected voice/category */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-all duration-700"
        style={{
          background: `radial-gradient(circle at 68% 45%, ${selectedCategory.glowColor} 0%, rgba(61, 16, 28, 0.2) 45%, transparent 75%)`,
        }}
      />

      <div className="relative mx-auto w-full max-w-7xl grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left: Explore Thoughts Quote Showcase Card */}
        <motion.div
          initial={{ opacity: 0, y: reducedMotion ? 0 : 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: reducedMotion ? 0.01 : 0.8 }}
          className="lg:col-span-6"
        >
          <div className="relative rounded-3xl p-[2px] kolam-border shadow-2xl">
            <div className="glass-panel rounded-[22px] p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 font-quest text-[11px] uppercase tracking-[0.2em] text-[#E5C158]">
                  <Globe2 className="w-4 h-4" />
                  Explore Thoughts
                </span>

                <div className="inline-flex rounded-full p-1 bg-[#0B0A0C]/85 border border-[#E5C158]/25">
                  {VOICE_TRADITIONS.map((voice) => {
                    const matchedCategory =
                      DIVERSE_CATEGORIES.find((cat) => cat.id === voice.id) ||
                      DIVERSE_CATEGORIES[0];
                    const selected = selectedCategory.id === voice.id;
                    return (
                      <button
                        key={voice.id}
                        type="button"
                        onClick={() => handleSelectCategory(matchedCategory)}
                        className={`rounded-full px-4 py-1.5 text-xs font-quest uppercase tracking-wider transition-all cursor-pointer ${
                          selected
                            ? 'bg-[#E5C158] text-[#0B0A0C] font-semibold'
                            : 'text-[#F4EFE6]/75 hover:text-[#E5C158]'
                        }`}
                      >
                        {voice.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Ornament + Selected Category Quote */}
              <div className="relative rounded-2xl border border-[#E5C158]/25 bg-[#0B0A0C]/75 p-6 space-y-4 min-h-[210px] flex flex-col justify-center">
                <svg
                  viewBox="0 0 80 24"
                  className="w-20 h-6 text-[#E5C158]/60"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M4 12C12 4 20 20 28 12C36 4 44 20 52 12C60 4 68 20 76 12"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                  <circle cx="16" cy="12" r="2" fill="currentColor" />
                  <circle cx="40" cy="12" r="2.5" fill="#9D8EC7" />
                  <circle cx="64" cy="12" r="2" fill="currentColor" />
                </svg>

                <p className="font-quest text-xs uppercase tracking-[0.18em] text-[#9D8EC7]">
                  {selectedCategory.name}
                </p>

                <blockquote className="font-display text-2xl sm:text-3xl italic text-[#F4EFE6] leading-snug">
                  {selectedCategory.quote}
                </blockquote>

                <p className="font-quest text-[11px] uppercase tracking-[0.18em] text-[#E5C158]/80">
                  {selectedCategory.scriptLabel}
                </p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Right: Heading + 12 Literary Categories */}
        <motion.div
          initial={{ opacity: 0, y: reducedMotion ? 0 : 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: reducedMotion ? 0.01 : 0.8 }}
          className="lg:col-span-6 space-y-6"
        >
          <QuestBadge label="Quest 06 | Realm of Diverse Voices" />

          <h2 className="font-display text-3xl sm:text-5xl lg:text-6xl font-semibold text-[#F4EFE6] leading-[1.08]">
            Different worlds. Different voices.{' '}
            <span className="italic text-[#E5C158]">One place.</span>
          </h2>

          <p className="text-sm sm:text-base text-[#F4EFE6]/78 leading-relaxed">
            Whether you seek heritage Tamil poetry, contemporary English fiction, thoughtful non-fiction, or wonder-filled children&apos;s stories, every tradition shares the same illuminated stage.
          </p>

          <div className="flex flex-wrap gap-2.5 pt-1">
            {DIVERSE_CATEGORIES.map((category) => {
              const selected = selectedCategory.id === category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => handleSelectCategory(category)}
                  className={`rounded-full px-4 py-2 text-xs font-quest tracking-wide transition-all duration-300 cursor-pointer ${
                    selected
                      ? 'bg-[#E5C158] text-[#0B0A0C] font-semibold shadow-[0_0_20px_rgba(229,193,88,0.35)]'
                      : 'glass-pill text-[#F4EFE6]/85 hover:border-[#E5C158]/60 hover:text-[#E5C158]'
                  }`}
                >
                  {category.name}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 text-xs font-quest uppercase tracking-[0.18em] text-[#9D8EC7] pt-2">
            <Sparkles className="w-3.5 h-3.5 text-[#E5C158]" />
            <span>Explore Thoughts: {selectedCategory.name}</span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
