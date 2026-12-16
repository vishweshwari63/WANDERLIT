import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowDown, ArrowRight, Feather, Sparkles } from 'lucide-react';
import QuestBadge from './QuestBadge';
import { OpenBookEmblem } from './Navbar';

export default function HeroSection({ onExplore, reducedMotion = false }) {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: reducedMotion ? 0 : 0.14,
        delayChildren: reducedMotion ? 0 : 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: reducedMotion ? 0 : 24 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: reducedMotion ? 0.01 : 0.85, ease: [0.22, 1, 0.36, 1] },
    },
  };

  return (
    <section
      id="home"
      data-quest-index="0"
      className="relative z-20 min-h-[calc(100vh-64px)] flex items-center py-16 sm:py-24 px-5 sm:px-8 lg:px-10 overflow-hidden"
    >
      {/* Subtle atmospheric golden portal & mist behind the 3D book */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[-8%] top-1/2 -translate-y-1/2 w-[520px] h-[520px] sm:w-[680px] sm:h-[680px] rounded-full opacity-55"
        style={{
          background:
            'radial-gradient(circle, rgba(229,193,88,0.22) 0%, rgba(61,16,28,0.34) 42%, rgba(11,10,12,0) 72%)',
          filter: 'blur(36px)',
        }}
      />

      <div className="mx-auto w-full max-w-7xl grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left Story Column */}
        <motion.div
          className="lg:col-span-7 space-y-6"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.div variants={itemVariants} className="flex flex-wrap items-center gap-3">
            <QuestBadge label="Quest 01 | The Awakening" />
          </motion.div>

          <motion.div variants={itemVariants} className="flex items-center gap-3 pt-1">
            <OpenBookEmblem className="w-7 h-7" />
            <span className="font-logo text-sm sm:text-base tracking-[0.3em] text-[#E5C158]">
              WANDERLIT · GET LOST BEYOND REALITY.
            </span>
          </motion.div>

          <motion.h1
            variants={itemVariants}
            className="font-display text-4xl sm:text-5xl lg:text-6xl xl:text-[4.25rem] font-semibold leading-[1.06] tracking-tight text-[#F4EFE6]"
          >
            Between reality and imagination,{' '}
            <span className="italic text-[#E5C158]">
              there&apos;s a world waiting for you.
            </span>
          </motion.h1>

          <motion.p
            variants={itemVariants}
            className="max-w-xl text-base sm:text-lg leading-relaxed text-[#F4EFE6]/78 font-light"
          >
            Discover stories, explore independent authors and experience reading in a whole new way.
          </motion.p>

          <motion.div
            variants={itemVariants}
            className="flex flex-wrap items-center gap-4 pt-2"
          >
            <button
              type="button"
              onClick={onExplore}
              className="inline-flex items-center gap-2.5 rounded-full px-7 py-3.5 text-xs sm:text-sm font-quest font-semibold uppercase tracking-[0.16em] gold-glow-btn transition-all duration-300 cursor-pointer"
            >
              EXPLORE WANDERLIT
              <ArrowRight className="w-4 h-4" />
            </button>

            <Link
              to="/signup?role=author"
              className="inline-flex items-center gap-2.5 rounded-full px-7 py-3.5 text-xs sm:text-sm font-quest font-medium uppercase tracking-[0.16em] text-[#E5C158] glass-pill hover:border-[#E5C158]/70 hover:bg-[#3D101C]/45 transition-all duration-300"
            >
              <Feather className="w-4 h-4" />
              BECOME AN AUTHOR
            </Link>
          </motion.div>

          <motion.div
            variants={itemVariants}
            className="pt-6 flex items-center gap-4 text-xs font-quest uppercase tracking-[0.22em] text-[#9D8EC7]"
          >
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#E5C158]" />
              Interactive Literary Universe
            </span>
            <span className="h-3 w-px bg-[#E5C158]/30" />
            <button
              type="button"
              onClick={onExplore}
              className="inline-flex items-center gap-1.5 text-[#F4EFE6]/65 hover:text-[#E5C158] transition-colors cursor-pointer"
            >
              Begin Quest <ArrowDown className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        </motion.div>

        {/* Right Showcase Space framing the persistent 3D open book */}
        <div className="lg:col-span-5 min-h-[260px] sm:min-h-[340px] lg:min-h-[440px] flex items-end justify-center lg:justify-end">
          <motion.div
            initial={{ opacity: 0, y: reducedMotion ? 0 : 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reducedMotion ? 0.01 : 1, delay: reducedMotion ? 0 : 0.45 }}
            className="glass-panel rounded-2xl px-5 py-4 max-w-xs text-center lg:text-left"
          >
            <p className="font-quest text-[11px] uppercase tracking-[0.22em] text-[#E5C158] mb-1">
              Living Folio · Chapter I
            </p>
            <p className="text-xs sm:text-sm text-[#F4EFE6]/80 leading-relaxed">
              Scroll through eight quests as the illuminated tome turns its pages and awakens each realm.
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
