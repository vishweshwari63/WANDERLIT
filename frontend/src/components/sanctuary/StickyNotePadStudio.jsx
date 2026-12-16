import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Minus,
  Plus,
  Scissors,
  StickyNote,
  X,
} from 'lucide-react';
import GoldFiligreeCorner from '../GoldFiligreeCorner';
import { GoldSweepButton } from '../ReaderPrimitives';
import {
  STICKY_FONT_STYLES,
  STICKY_NOTE_COLORS,
  STICKY_TEXT_COLORS,
} from './sanctuaryConstants';

const INITIAL_PAD_SHEETS = [
  { content: '', pageColor: 'warm-ivory', textColor: '#241913', fontStyle: 'serif', fontSize: 16 },
  { content: '', pageColor: 'soft-lavender', textColor: '#1B1D24', fontStyle: 'script', fontSize: 18 },
  { content: '', pageColor: 'champagne', textColor: '#521523', fontStyle: 'sans', fontSize: 15 },
];

export default function StickyNotePadStudio({
  currentPage = 1,
  onTearAndPaste,
  onClose,
}) {
  const prefersReducedMotion = useReducedMotion();
  const [sheetIndex, setSheetIndex] = useState(0);
  const [sheets, setSheets] = useState(INITIAL_PAD_SHEETS);
  const [tearing, setTearing] = useState(false);

  const activeSheet = sheets[sheetIndex];
  const colorMeta =
    STICKY_NOTE_COLORS.find((c) => c.id === activeSheet.pageColor) || STICKY_NOTE_COLORS[0];
  const fontMeta =
    STICKY_FONT_STYLES.find((f) => f.id === activeSheet.fontStyle) || STICKY_FONT_STYLES[0];

  const updateActiveSheet = (patch) => {
    setSheets((prev) =>
      prev.map((s, idx) => (idx === sheetIndex ? { ...s, ...patch } : s))
    );
  };

  const handleTear = () => {
    if (!activeSheet.content.trim() || tearing) return;
    setTearing(true);
    onTearAndPaste({
      pageNumber: currentPage,
      sheetPageIndex: sheetIndex + 1,
      content: activeSheet.content.trim(),
      pageColor: activeSheet.pageColor,
      textColor: activeSheet.textColor,
      fontStyle: activeSheet.fontStyle,
      fontSize: activeSheet.fontSize,
    });
    setTimeout(
      () => {
        updateActiveSheet({ content: '' });
        setTearing(false);
      },
      prefersReducedMotion ? 40 : 280
    );
  };

  return (
    <motion.div
      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: 20 }}
      transition={{ duration: prefersReducedMotion ? 0.01 : 0.22 }}
      className="relative w-full max-w-[360px] max-h-full overflow-y-auto rounded-2xl border border-[#E5C158]/35 bg-[#141015]/96 backdrop-blur-2xl p-4 sm:p-5 space-y-3.5 shadow-[0_28px_72px_rgba(0,0,0,0.9)]"
    >
      <GoldFiligreeCorner positionClass="top-1.5 left-1.5" sizeClass="w-4 h-4" />
      <GoldFiligreeCorner positionClass="bottom-1.5 right-1.5 rotate-180" sizeClass="w-4 h-4" />

      <div className="flex items-center justify-between border-b border-[#E5C158]/18 pb-2">
        <div className="flex items-center gap-2">
          <StickyNote className="w-4 h-4 text-[#E5C158]" />
          <h2 className="font-display text-lg font-semibold text-[#F5EFE2]">
            Multi-Page Sticky Pad
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close sticky note pad"
          className="h-7 w-7 rounded-full border border-[#E5C158]/25 inline-flex items-center justify-center text-[#E5C158] hover:border-[#E5C158] cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Sheet Stepper: Page 1 of 3 */}
      <div className="flex items-center justify-between text-[10px] font-quest uppercase tracking-wider text-[#9D8EC7]">
        <span>Page {sheetIndex + 1} of {sheets.length} • Swipe pad</span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={sheetIndex === 0}
            onClick={() => setSheetIndex((prev) => Math.max(0, prev - 1))}
            className="h-6 w-6 rounded-full border border-[#E5C158]/30 inline-flex items-center justify-center text-[#E5C158] disabled:opacity-35 cursor-pointer"
            aria-label="Previous note sheet"
          >
            <ChevronLeft className="w-3 h-3" />
          </button>
          <button
            type="button"
            disabled={sheetIndex === sheets.length - 1}
            onClick={() => setSheetIndex((prev) => Math.min(sheets.length - 1, prev + 1))}
            className="h-6 w-6 rounded-full border border-[#E5C158]/30 inline-flex items-center justify-center text-[#E5C158] disabled:opacity-35 cursor-pointer"
            aria-label="Next note sheet"
          >
            <ChevronRight className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Physical Thick Pad Stack + Interactive Top Sheet */}
      <div className="relative pt-1 pb-2.5">
        {/* Stacked Underlying Pad Layers */}
        <div
          aria-hidden="true"
          className="absolute inset-x-2 bottom-0 h-3 rounded-b-xl border border-[#B98E28]/35 bg-[#CBB891] shadow"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-1 bottom-1 h-3 rounded-b-xl border border-[#B98E28]/40 bg-[#DFCFAF]"
        />

        <motion.div
          animate={
            tearing && !prefersReducedMotion
              ? { y: -26, rotate: -4, opacity: 0.25 }
              : { y: 0, rotate: 0, opacity: 1 }
          }
          transition={{ duration: prefersReducedMotion ? 0.01 : 0.26 }}
          className="relative rounded-xl border shadow-[0_14px_30px_rgba(0,0,0,0.45)] overflow-hidden"
          style={{
            background: colorMeta.bg,
            borderColor: colorMeta.border,
          }}
        >
          {/* Perforated Gummed Top Strip */}
          <div
            className="h-4 w-full border-b border-dashed flex items-center justify-between px-3 text-[8px] font-quest uppercase tracking-[0.2em] opacity-70"
            style={{ borderColor: colorMeta.border, color: activeSheet.textColor }}
          >
            <span>Leaf p.{currentPage}</span>
            <span>Tear Strip</span>
          </div>

          <textarea
            rows={4}
            value={activeSheet.content}
            onChange={(e) => updateActiveSheet({ content: e.target.value })}
            placeholder="Write a margin thought, clue, or line worth keeping..."
            className={`w-full bg-transparent px-3.5 py-2.5 resize-none focus:outline-none leading-snug placeholder:opacity-45 ${fontMeta.className}`}
            style={{
              color: activeSheet.textColor,
              fontSize: `${activeSheet.fontSize}px`,
            }}
          />
        </motion.div>
      </div>

      {/* Page Color Swatches */}
      <div className="space-y-1.5">
        <div className="font-quest text-[9px] uppercase tracking-[0.2em] text-[#9D8EC7]">
          Paper Tint
        </div>
        <div className="flex items-center gap-2">
          {STICKY_NOTE_COLORS.map((c) => {
            const active = activeSheet.pageColor === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => updateActiveSheet({ pageColor: c.id })}
                title={c.label}
                className={`h-6 w-6 rounded-full border transition-transform cursor-pointer ${
                  active ? 'scale-115 ring-2 ring-[#E5C158]' : 'opacity-80 hover:opacity-100'
                }`}
                style={{ backgroundColor: c.solid, borderColor: c.border }}
              />
            );
          })}
        </div>
      </div>

      {/* Text Ink + Font Style + Size */}
      <div className="grid grid-cols-2 gap-2.5 border-t border-[#E5C158]/15 pt-2.5">
        <div className="space-y-1">
          <div className="font-quest text-[9px] uppercase tracking-[0.2em] text-[#9D8EC7]">
            Ink Color
          </div>
          <div className="flex items-center gap-1.5">
            {STICKY_TEXT_COLORS.map((ink) => (
              <button
                key={ink.id}
                type="button"
                onClick={() => updateActiveSheet({ textColor: ink.hex })}
                title={ink.label}
                className={`h-5 w-5 rounded-full border cursor-pointer ${
                  activeSheet.textColor === ink.hex
                    ? 'ring-2 ring-[#E5C158] border-white'
                    : 'border-[#E5C158]/40'
                }`}
                style={{ backgroundColor: ink.hex }}
              />
            ))}
          </div>
        </div>

        <div className="space-y-1">
          <div className="font-quest text-[9px] uppercase tracking-[0.2em] text-[#9D8EC7]">
            Type Size ({activeSheet.fontSize}px)
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() =>
                updateActiveSheet({ fontSize: Math.max(12, activeSheet.fontSize - 1) })
              }
              className="h-6 px-2 rounded border border-[#E5C158]/30 text-[#E5C158] text-[10px] inline-flex items-center gap-0.5 cursor-pointer"
            >
              <Minus className="w-2.5 h-2.5" />A
            </button>
            <button
              type="button"
              onClick={() =>
                updateActiveSheet({ fontSize: Math.min(24, activeSheet.fontSize + 1) })
              }
              className="h-6 px-2 rounded border border-[#E5C158]/30 text-[#E5C158] text-[10px] inline-flex items-center gap-0.5 cursor-pointer"
            >
              <Plus className="w-2.5 h-2.5" />A
            </button>
          </div>
        </div>
      </div>

      {/* Font Style */}
      <div className="grid grid-cols-3 gap-1.5">
        {STICKY_FONT_STYLES.map((style) => (
          <button
            key={style.id}
            type="button"
            onClick={() => updateActiveSheet({ fontStyle: style.id })}
            className={`rounded-lg border py-1 text-xs transition-all cursor-pointer ${style.className} ${
              activeSheet.fontStyle === style.id
                ? 'border-[#E5C158] bg-[#E5C158]/20 text-[#F2D675]'
                : 'border-[#E5C158]/20 bg-[#0B0A0C]/70 text-[#F5EFE2]/75'
            }`}
          >
            {style.label}
          </button>
        ))}
      </div>

      <GoldSweepButton
        disabled={!activeSheet.content.trim() || tearing}
        onClick={handleTear}
        className="w-full py-2.5 text-xs disabled:opacity-45"
      >
        <Scissors className="w-3.5 h-3.5" />
        <span>Tear &amp; Paste Note</span>
      </GoldSweepButton>
    </motion.div>
  );
}
