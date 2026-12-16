import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, BookOpen, Feather } from 'lucide-react';
import QuestBadge from './QuestBadge';

export default function JoinGuildSection({ reducedMotion = false }) {
  return (
    <section
      id="join"
      data-quest-index="6"
      className="relative z-20 min-h-[85vh] flex items-center py-24 px-5 sm:px-8 lg:px-10 overflow-hidden"
    >
      <div className="mx-auto w-full max-w-7xl space-y-12">
        <motion.div
          initial={{ opacity: 0, y: reducedMotion ? 0 : 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: reducedMotion ? 0.01 : 0.75 }}
          className="text-center max-w-3xl mx-auto space-y-5"
        >
          <QuestBadge label="Quest 07 | Join the Guild" />

          <h2 className="font-display text-3xl sm:text-5xl lg:text-6xl font-semibold text-[#F4EFE6] leading-[1.08]">
            Your next chapter{' '}
            <span className="italic text-[#E5C158]">starts here.</span>
          </h2>

          <p className="text-sm sm:text-base text-[#F4EFE6]/78">
            Choose your oath inside the literary universe—enter as an explorer of worlds or rise as a creator of stories.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {/* Guild Card 1: For Readers */}
          <motion.div
            initial={{ opacity: 0, y: reducedMotion ? 0 : 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: reducedMotion ? 0.01 : 0.8 }}
            className="glass-panel rounded-3xl p-7 sm:p-9 flex flex-col justify-between space-y-8 hover:border-[#E5C158]/60 transition-colors"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-quest text-xs uppercase tracking-[0.22em] text-[#9D8EC7]">
                  Guild Oath I · For Readers
                </span>
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#9D8EC7]/15 border border-[#9D8EC7]/35 text-[#9D8EC7]">
                  <BookOpen className="w-5 h-5" />
                </span>
              </div>

              <h3 className="font-display text-3xl sm:text-4xl font-semibold text-[#F4EFE6]">
                Wander through living stories
              </h3>

              <p className="text-sm sm:text-base text-[#F4EFE6]/78 leading-relaxed">
                Discover new stories across Tamil and English realms, build your personal library, highlight lines, leave sticky notes, and enjoy deeply immersive reading.
              </p>
            </div>

            <Link
              to="/signup?role=reader"
              className="inline-flex items-center justify-center gap-2.5 rounded-full px-7 py-3.5 text-xs sm:text-sm font-quest font-semibold uppercase tracking-[0.16em] gold-glow-btn transition-all duration-300"
            >
              JOIN AS A READER
              <ArrowRight className="w-4 h-4" />
            </Link>
          </motion.div>

          {/* Guild Card 2: For Authors */}
          <motion.div
            initial={{ opacity: 0, y: reducedMotion ? 0 : 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: reducedMotion ? 0.01 : 0.8, delay: reducedMotion ? 0 : 0.1 }}
            className="glass-panel rounded-3xl p-7 sm:p-9 flex flex-col justify-between space-y-8 border-[#E5C158]/40 bg-gradient-to-br from-[#3D101C]/45 via-[#121113]/85 to-[#0B0A0C]/95 hover:border-[#E5C158]/75 transition-colors"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-quest text-xs uppercase tracking-[0.22em] text-[#E5C158]">
                  Guild Oath II · For Authors
                </span>
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#E5C158]/15 border border-[#E5C158]/35 text-[#E5C158]">
                  <Feather className="w-5 h-5" />
                </span>
              </div>

              <h3 className="font-display text-3xl sm:text-4xl font-semibold text-[#F4EFE6]">
                Publish your legacy with full ownership
              </h3>

              <p className="text-sm sm:text-base text-[#F4EFE6]/78 leading-relaxed">
                Publish your work, retain 100% ownership, manage pricing and editions, and reach dedicated readers across the world.
              </p>
            </div>

            <Link
              to="/signup?role=author"
              className="inline-flex items-center justify-center gap-2.5 rounded-full px-7 py-3.5 text-xs sm:text-sm font-quest font-semibold uppercase tracking-[0.16em] text-[#E5C158] border border-[#E5C158]/60 bg-[#0B0A0C]/70 hover:bg-[#E5C158] hover:text-[#0B0A0C] transition-all duration-300"
            >
              START YOUR AUTHOR JOURNEY
              <ArrowRight className="w-4 h-4" />
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
