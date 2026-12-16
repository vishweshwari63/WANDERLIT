import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Feather, ScrollText } from 'lucide-react';
import QuestBadge from './QuestBadge';
import HorizontalSmoothRail from './HorizontalSmoothRail';
import { AUTHOR_FEATURES } from '../data/landingData';

export default function AuthorSection({ reducedMotion = false }) {
  return (
    <section
      id="authors"
      data-quest-index="3"
      className="relative z-20 min-h-screen flex items-center py-24 px-5 sm:px-8 lg:px-10 overflow-hidden"
    >
      <div className="mx-auto w-full max-w-7xl space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Author Narrative & CTA */}
          <motion.div
            initial={{ opacity: 0, y: reducedMotion ? 0 : 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: reducedMotion ? 0.01 : 0.8 }}
            className="lg:col-span-7 space-y-6"
          >
            <QuestBadge label="Quest 04 | The Author's Ascent" />

            <h2 className="font-display text-3xl sm:text-5xl lg:text-6xl font-semibold text-[#F4EFE6] leading-[1.08]">
              Your story deserves{' '}
              <span className="italic text-[#E5C158]">to be discovered.</span>
            </h2>

            <p className="text-sm sm:text-base lg:text-lg text-[#F4EFE6]/78 max-w-2xl leading-relaxed">
              Built for independent writers who refuse to surrender their creative voice. Publish on your own terms, reach readers across borders, and earn directly from your craft.
            </p>

            <div className="pt-2 flex flex-wrap gap-4">
              <Link
                to="/signup?role=author"
                className="inline-flex items-center gap-2.5 rounded-full px-7 py-3.5 text-xs sm:text-sm font-quest font-semibold uppercase tracking-[0.16em] gold-glow-btn transition-all duration-300"
              >
                <Feather className="w-4 h-4" />
                Become an Author
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </motion.div>

          {/* Right Floating Translucent Manuscript Sheets with Animated Golden Writing Lines */}
          <div className="lg:col-span-5 relative flex items-center justify-center min-h-[340px]">
            <motion.div
              initial={{ opacity: 0, y: reducedMotion ? 0 : 28, rotate: reducedMotion ? 0 : -4 }}
              whileInView={{ opacity: 1, y: 0, rotate: -3 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: reducedMotion ? 0.01 : 0.9 }}
              className="glass-panel rounded-2xl p-6 w-full max-w-sm space-y-5 relative z-10"
            >
              <div className="flex items-center justify-between border-b border-[#E5C158]/20 pb-3">
                <div className="flex items-center gap-2 text-[#E5C158]">
                  <ScrollText className="w-4 h-4" />
                  <span className="font-quest text-[11px] uppercase tracking-[0.2em]">
                    Manuscript Draft · Folio I
                  </span>
                </div>
                <span className="rounded-full bg-[#E5C158]/15 px-2.5 py-0.5 text-[10px] font-quest uppercase tracking-wider text-[#E5C158]">
                  100% Ownership
                </span>
              </div>

              {/* Animated Golden Writing Lines */}
              <div className="space-y-3 py-2">
                {[88, 96, 74, 92, 65, 84].map((width, idx) => (
                  <div
                    key={idx}
                    className="h-2 rounded-full shimmer-gold-line"
                    style={{
                      width: `${width}%`,
                      animationDelay: `${idx * 0.25}s`,
                    }}
                  />
                ))}
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-[#E5C158]/15 text-xs font-quest text-[#F4EFE6]/75">
                <span>Status: Ready for Review</span>
                <span className="text-[#9D8EC7]">Global Royalties Active</span>
              </div>
            </motion.div>

            {/* Secondary floating translucent sheet behind */}
            <div
              aria-hidden="true"
              className={`hidden sm:block absolute -bottom-4 right-2 sm:right-6 w-64 rounded-2xl glass-panel p-5 opacity-75 rotate-3 ${
                reducedMotion ? '' : 'animate-float-slow'
              }`}
            >
              <p className="font-quest text-[10px] uppercase tracking-[0.2em] text-[#9D8EC7] mb-3">
                Publishing Desk
              </p>
              <div className="space-y-2.5">
                <div className="h-1.5 w-4/5 rounded-full bg-[#E5C158]/30" />
                <div className="h-1.5 w-3/5 rounded-full bg-[#9D8EC7]/30" />
                <div className="h-1.5 w-2/3 rounded-full bg-[#E5C158]/20" />
              </div>
            </div>
          </div>
        </div>

        {/* 7 Author Pillars — Horizontal Smooth Scrolling */}
        <HorizontalSmoothRail
          items={AUTHOR_FEATURES}
          reducedMotion={reducedMotion}
          speedPxPerSec={36}
          ariaLabel="Seven independent author publishing features"
          label="07 Author Privileges · Smooth Horizontal Scroll"
          renderItem={(item, index) => (
            <article className="h-full min-h-[168px] glass-panel rounded-2xl p-5 flex flex-col justify-between hover:border-[#E5C158]/60 transition-colors duration-300">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E5C158]/15 text-[#E5C158] border border-[#E5C158]/25">
                    <CheckCircle2 className="w-4 h-4" />
                  </span>
                  <span className="font-quest text-[11px] uppercase tracking-[0.2em] text-[#9D8EC7]">
                    0{index + 1} / 07
                  </span>
                </div>

                <h3 className="font-quest text-base font-semibold text-[#F4EFE6]">
                  {item.title}
                </h3>
              </div>

              <p className="text-xs sm:text-sm text-[#F4EFE6]/74 leading-relaxed pt-2">
                {item.description}
              </p>
            </article>
          )}
        />
      </div>
    </section>
  );
}
