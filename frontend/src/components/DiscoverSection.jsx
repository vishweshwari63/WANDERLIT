import { useState } from 'react';
import { motion } from 'framer-motion';
import { Compass, Feather, Globe2, Sparkles } from 'lucide-react';
import QuestBadge from './QuestBadge';
import { DISCOVER_GENRES } from '../data/landingData';

export default function DiscoverSection({ onTintChange, reducedMotion = false }) {
  const [selectedGenre, setSelectedGenre] = useState(DISCOVER_GENRES[0]);

  const handleSelect = (genre) => {
    setSelectedGenre(genre);
    onTintChange?.(genre.hex);
  };

  return (
    <section
      id="discover"
      data-quest-index="1"
      className="relative z-20 min-h-screen flex items-center py-24 px-5 sm:px-8 lg:px-10 overflow-hidden transition-colors duration-700"
    >
      {/* Dynamic subtle background tint shift triggered by hovered/clicked genre */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-all duration-700"
        style={{
          background: `radial-gradient(circle at 52% 52%, ${selectedGenre.tint} 0%, rgba(18, 17, 19, 0.28) 46%, transparent 74%)`,
        }}
      />

      <div className="relative mx-auto w-full max-w-7xl space-y-12">
        <motion.div
          initial={{ opacity: 0, y: reducedMotion ? 0 : 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: reducedMotion ? 0.01 : 0.75 }}
          className="text-center max-w-3xl mx-auto space-y-5"
        >
          <QuestBadge label="Quest 02 | Realm Discovery" />

          <h2 className="font-display text-3xl sm:text-5xl lg:text-6xl font-semibold text-[#F4EFE6] leading-[1.1]">
            Every story begins with{' '}
            <span className="italic text-[#E5C158]">a discovery.</span>
          </h2>

          <p className="text-sm sm:text-base lg:text-lg text-[#F4EFE6]/78 leading-relaxed">
            Explore multiple genres, discover independent authors, and wander through stories in{' '}
            <span className="text-[#E5C158] font-medium">Tamil and English</span>—from timeless fiction and poetry to romance, fantasy, horror, mystery, and fearless emerging writers.
          </p>
        </motion.div>

        {/* Orbiting Genre Constellation around the central 3D book zone */}
        <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Orbiting Pills */}
          <div className="lg:col-span-4 flex flex-wrap lg:flex-col gap-3 justify-center lg:items-end">
            {DISCOVER_GENRES.slice(0, 5).map((genre, idx) => {
              const active = selectedGenre.id === genre.id;
              return (
                <motion.button
                  key={genre.id}
                  type="button"
                  onMouseEnter={() => handleSelect(genre)}
                  onClick={() => handleSelect(genre)}
                  whileHover={reducedMotion ? undefined : { scale: 1.04, x: -4 }}
                  className={`glass-pill rounded-full px-5 py-2.5 text-left transition-all duration-300 cursor-pointer flex items-center gap-3 ${
                    idx % 2 === 1 ? 'lg:mr-6' : ''
                  } ${
                    active
                      ? 'border-[#E5C158] bg-[#3D101C]/55 shadow-[0_0_24px_rgba(229,193,88,0.28)]'
                      : 'hover:border-[#E5C158]/55'
                  }`}
                >
                  <span
                    className="h-2 w-2 rounded-full shrink-0"
                    style={{ backgroundColor: genre.hex }}
                  />
                  <span className="font-quest text-xs sm:text-sm tracking-wide text-[#F4EFE6]">
                    {genre.name}
                  </span>
                </motion.button>
              );
            })}
          </div>

          {/* Center Orbital Ring framing the persistent 3D signature book */}
          <div className="lg:col-span-4 flex flex-col items-center justify-center py-6">
            <div className="relative w-64 h-64 sm:w-80 sm:h-80 rounded-full border border-[#E5C158]/25 flex items-center justify-center">
              <div className="absolute inset-4 rounded-full border border-dashed border-[#9D8EC7]/30" />
              <div className="glass-panel rounded-2xl p-5 sm:p-6 max-w-[260px] text-center space-y-2.5">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-quest uppercase tracking-[0.2em] text-[#E5C158]">
                  <Compass className="w-3.5 h-3.5" />
                  {selectedGenre.subtitle}
                </div>
                <h3 className="font-display text-2xl font-semibold text-[#F4EFE6]">
                  {selectedGenre.name}
                </h3>
                <p className="text-xs sm:text-sm text-[#F4EFE6]/78 leading-relaxed">
                  {selectedGenre.description}
                </p>
              </div>
            </div>
          </div>

          {/* Right Orbiting Pills */}
          <div className="lg:col-span-4 flex flex-wrap lg:flex-col gap-3 justify-center lg:items-start">
            {DISCOVER_GENRES.slice(5).map((genre, idx) => {
              const active = selectedGenre.id === genre.id;
              return (
                <motion.button
                  key={genre.id}
                  type="button"
                  onMouseEnter={() => handleSelect(genre)}
                  onClick={() => handleSelect(genre)}
                  whileHover={reducedMotion ? undefined : { scale: 1.04, x: 4 }}
                  className={`glass-pill rounded-full px-5 py-2.5 text-left transition-all duration-300 cursor-pointer flex items-center gap-3 ${
                    idx % 2 === 1 ? 'lg:ml-6' : ''
                  } ${
                    active
                      ? 'border-[#E5C158] bg-[#3D101C]/55 shadow-[0_0_24px_rgba(229,193,88,0.28)]'
                      : 'hover:border-[#E5C158]/55'
                  }`}
                >
                  <span
                    className="h-2 w-2 rounded-full shrink-0"
                    style={{ backgroundColor: genre.hex }}
                  />
                  <span className="font-quest text-xs sm:text-sm tracking-wide text-[#F4EFE6]">
                    {genre.name}
                  </span>
                </motion.button>
              );
            })}

            <div className="mt-2 lg:ml-2 glass-panel rounded-xl px-4 py-3 flex items-center gap-3 max-w-xs">
              <div className="flex -space-x-1 text-[#E5C158]">
                <Globe2 className="w-4 h-4" />
                <Feather className="w-4 h-4 text-[#9D8EC7]" />
              </div>
              <p className="text-xs text-[#F4EFE6]/75">
                Hover or tap any genre rune to shift the realm&apos;s atmosphere.
              </p>
              <Sparkles className="w-3.5 h-3.5 text-[#E5C158] shrink-0" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
