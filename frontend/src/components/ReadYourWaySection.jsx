import { useState } from 'react';
import { motion } from 'framer-motion';
import { BookOpenCheck, Download, Package, Sparkles } from 'lucide-react';
import QuestBadge from './QuestBadge';
import { READING_PATHS } from '../data/landingData';

const PATH_ICONS = {
  online: BookOpenCheck,
  pdf: Download,
  physical: Package,
};

function TiltPanel({ path, reducedMotion }) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const Icon = PATH_ICONS[path.id] || BookOpenCheck;

  const handleMouseMove = (e) => {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -py * 10, ry: px * 12 });
  };

  const resetTilt = () => setTilt({ rx: 0, ry: 0 });

  return (
    <motion.article
      onMouseMove={handleMouseMove}
      onMouseLeave={resetTilt}
      initial={{ opacity: 0, y: reducedMotion ? 0 : 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: reducedMotion ? 0.01 : 0.75 }}
      style={{
        transform: reducedMotion
          ? undefined
          : `perspective(1000px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
      }}
      className="glass-panel rounded-2xl p-6 sm:p-7 flex flex-col justify-between transition-transform duration-200 hover:border-[#E5C158]/60"
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="font-quest text-[11px] uppercase tracking-[0.22em] text-[#9D8EC7]">
            {path.badge}
          </span>
          <span
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E5C158]/30 bg-[#E5C158]/10"
            style={{ color: path.accent }}
          >
            <Icon className="w-5 h-5" />
          </span>
        </div>

        <div>
          <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#F4EFE6]">
            {path.title}
          </h3>
          <p className="font-quest text-xs uppercase tracking-wider text-[#E5C158] mt-1">
            {path.subtitle}
          </p>
        </div>

        <p className="text-sm text-[#F4EFE6]/78 leading-relaxed">
          {path.description}
        </p>
      </div>

      <div className="pt-6 mt-6 border-t border-[#E5C158]/15 flex items-center justify-between text-xs font-quest uppercase tracking-[0.18em] text-[#E5C158]">
        <span>{path.cta}</span>
        <span>✧</span>
      </div>
    </motion.article>
  );
}

export default function ReadYourWaySection({ reducedMotion = false }) {
  return (
    <section
      id="paths"
      data-quest-index="4"
      className="relative z-20 min-h-screen flex items-center py-24 px-5 sm:px-8 lg:px-10 overflow-hidden"
    >
      <div className="mx-auto w-full max-w-7xl space-y-12">
        <motion.div
          initial={{ opacity: 0, y: reducedMotion ? 0 : 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: reducedMotion ? 0.01 : 0.75 }}
          className="text-center max-w-3xl mx-auto space-y-5"
        >
          <QuestBadge label="Quest 05 | Path of Reading" />

          <h2 className="font-display text-3xl sm:text-5xl lg:text-6xl font-semibold text-[#F4EFE6] leading-[1.08]">
            One story.{' '}
            <span className="italic text-[#E5C158]">Your way of reading.</span>
          </h2>

          <p className="text-sm sm:text-base text-[#F4EFE6]/78">
            Choose the format that fits your moment—live inside the online sanctuary, carry a portable edition, or hold printed pages in your hands.
          </p>
        </motion.div>

        {/* Three 3D-Hover Glassmorphic Panels */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {READING_PATHS.map((path) => (
            <TiltPanel key={path.id} path={path} reducedMotion={reducedMotion} />
          ))}
        </div>

        {/* 10-Page Free Preview Highlight Banner */}
        <motion.div
          initial={{ opacity: 0, y: reducedMotion ? 0 : 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: reducedMotion ? 0.01 : 0.75 }}
          className="glass-panel rounded-2xl p-6 sm:p-8 border-[#E5C158]/45 bg-gradient-to-r from-[#3D101C]/45 via-[#121113]/85 to-[#3D101C]/35 flex flex-col md:flex-row items-center justify-between gap-6"
        >
          <div className="flex items-start sm:items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#E5C158]/15 border border-[#E5C158]/40 text-[#E5C158]">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <p className="font-quest text-xs uppercase tracking-[0.22em] text-[#E5C158]">
                10-Page Free Preview
              </p>
              <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#F4EFE6]">
                Step inside before you commit.
              </h3>
              <p className="text-sm text-[#F4EFE6]/78 mt-1">
                Explore the opening ten pages of any story in the interactive reader before deciding to purchase.
              </p>
            </div>
          </div>

          <div className="shrink-0 rounded-full px-5 py-2.5 text-xs font-quest uppercase tracking-[0.2em] border border-[#E5C158]/45 text-[#E5C158] bg-[#0B0A0C]/70">
            Pages 01 – 10 · Unlocked
          </div>
        </motion.div>
      </div>
    </section>
  );
}
