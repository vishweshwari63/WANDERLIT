import { motion, useReducedMotion } from 'framer-motion';
import { BookOpen, Highlighter, ListTree, X } from 'lucide-react';
import GoldFiligreeCorner from '../GoldFiligreeCorner';

export default function TocDrawer({
  chapters = [],
  currentPage = 1,
  totalPages = 1,
  highlights = [],
  onJumpToPage,
  onClose,
}) {
  const prefersReducedMotion = useReducedMotion();
  const progressPct = Math.min(100, Math.round((currentPage / Math.max(1, totalPages)) * 100));

  return (
    <motion.div
      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: 20 }}
      transition={{ duration: prefersReducedMotion ? 0.01 : 0.22 }}
      className="relative w-full max-w-[360px] max-h-full rounded-2xl border border-[#E5C158]/35 bg-[#141015]/96 backdrop-blur-2xl p-4 sm:p-5 space-y-4 shadow-[0_28px_72px_rgba(0,0,0,0.9)] flex flex-col overflow-hidden"
    >
      <GoldFiligreeCorner positionClass="top-1.5 left-1.5" sizeClass="w-4 h-4" />
      <GoldFiligreeCorner positionClass="bottom-1.5 right-1.5 rotate-180" sizeClass="w-4 h-4" />

      <div className="flex items-center justify-between border-b border-[#E5C158]/18 pb-2.5 shrink-0">
        <div className="flex items-center gap-2">
          <ListTree className="w-4 h-4 text-[#E5C158]" />
          <h2 className="font-display text-lg font-semibold text-[#F5EFE2]">
            Table of Contents
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close table of contents"
          className="h-7 w-7 rounded-full border border-[#E5C158]/25 inline-flex items-center justify-center text-[#E5C158] hover:border-[#E5C158] cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Reading Progress Summary */}
      <div className="rounded-xl border border-[#E5C158]/22 bg-[#0B0A0C]/70 p-3 space-y-1.5 shrink-0">
        <div className="flex items-center justify-between font-quest text-[10px] uppercase tracking-wider">
          <span className="text-[#9D8EC7]">Volume Progress</span>
          <span className="text-[#E5C158]">
            Page {currentPage} / {totalPages} ({progressPct}%)
          </span>
        </div>
        <div className="h-1.5 w-full rounded-full bg-[#241A21] overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#E5C158] to-[#D4AF37] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Chapter List */}
      <div className="overflow-y-auto pr-1 space-y-2 flex-1">
        {chapters.map((ch) => {
          const isCurrent = currentPage >= ch.startPage && currentPage <= ch.endPage;
          const isCompleted = currentPage > ch.endPage;
          return (
            <button
              key={ch.chapterNumber}
              type="button"
              onClick={() => {
                onJumpToPage(ch.startPage);
                onClose?.();
              }}
              className={`w-full rounded-xl border p-3 text-left transition-all cursor-pointer flex items-center justify-between gap-3 ${
                isCurrent
                  ? 'border-[#E5C158] bg-[#3D101C]/50 shadow-[0_0_18px_rgba(229,193,88,0.2)]'
                  : 'border-[#E5C158]/18 bg-[#0B0A0C]/65 hover:border-[#E5C158]/55'
              }`}
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-quest text-[9px] uppercase tracking-[0.2em] text-[#E5C158]">
                    Part {ch.chapterNumber}
                  </span>
                  {isCurrent && (
                    <span className="rounded-full bg-[#E5C158]/20 border border-[#E5C158]/40 px-2 py-[1px] font-quest text-[8px] uppercase text-[#F2D675]">
                      Reading
                    </span>
                  )}
                  {isCompleted && (
                    <span className="rounded-full bg-[#9D8EC7]/18 border border-[#9D8EC7]/35 px-2 py-[1px] font-quest text-[8px] uppercase text-[#D2C7F2]">
                      Read
                    </span>
                  )}
                </div>
                <div className="font-display text-base font-semibold text-[#F5EFE2] truncate mt-0.5">
                  {ch.title}
                </div>
              </div>
              <div className="inline-flex items-center gap-1 font-quest text-[10px] text-[#9D8EC7] shrink-0">
                <BookOpen className="w-3 h-3 text-[#E5C158]" />
                <span>p.{ch.startPage}</span>
              </div>
            </button>
          );
        })}

        {highlights.length > 0 && (
          <div className="pt-2 border-t border-[#E5C158]/18 space-y-1.5">
            <div className="flex items-center gap-1.5 font-quest text-[10px] uppercase tracking-[0.2em] text-[#9D8EC7]">
              <Highlighter className="w-3 h-3 text-[#E5C158]" />
              <span>Illuminated Passages ({highlights.length})</span>
            </div>
            {highlights.slice(0, 6).map((h) => (
              <button
                key={h.id}
                type="button"
                onClick={() => {
                  onJumpToPage(h.pageNumber);
                  onClose?.();
                }}
                className="w-full rounded-lg border border-[#E5C158]/15 bg-[#0B0A0C]/60 px-2.5 py-2 text-left hover:border-[#E5C158]/50 cursor-pointer"
              >
                <div className="flex items-center justify-between text-[9px] font-quest uppercase text-[#E5C158]">
                  <span>Page {h.pageNumber}</span>
                  <span>{h.colorKey}</span>
                </div>
                <p className="font-display italic text-xs text-[#F5EFE2]/85 line-clamp-1 mt-0.5">
                  &ldquo;{h.selectedText}&rdquo;
                </p>
              </button>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}
