import { motion, useReducedMotion } from 'framer-motion';
import { Eraser, Highlighter, Minus, Plus, SlidersHorizontal, Type, X } from 'lucide-react';
import GoldFiligreeCorner from '../GoldFiligreeCorner';
import { HIGHLIGHTER_COLORS, TEXT_INK_COLORS } from './sanctuaryConstants';

/**
 * Left-side ornate Brass & Gold Highlighter Pen Stand positioned on the desk beside the open book.
 * Displays angled glowing pens + Eraser + quick font/ink controls without obscuring the book.
 */
export default function HighlighterPenStand({
  isOpen,
  onToggleOpen,
  activeColorKey,
  onSelectColorKey,
  eraserMode,
  onSelectEraser,
  fontSize,
  onChangeFontSize,
  inkColorKey,
  onSelectInkColorKey,
  highlightCount = 0,
}) {
  const prefersReducedMotion = useReducedMotion();

  const activeColor =
    HIGHLIGHTER_COLORS.find((c) => c.key === activeColorKey) || HIGHLIGHTER_COLORS[0];

  return (
    <aside
      aria-label="Brass & Gold Highlighter Pen Stand"
      className="relative z-20 flex lg:flex-col items-center gap-3 shrink-0"
    >
      {/* Sculpted Brass & Mahogany Desk Pen Caddy */}
      <div
        className="relative rounded-2xl border border-[#E5C158]/42 px-3 py-3.5 flex lg:flex-col items-center gap-3 shadow-[0_24px_52px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(229,193,88,0.28)]"
        style={{
          background:
            'linear-gradient(165deg, rgba(61,16,28,0.62) 0%, rgba(20,16,21,0.94) 52%, rgba(11,10,12,0.98) 100%)',
        }}
      >
        {/* Top Kicker Badge */}
        <div className="flex lg:flex-col items-center gap-1 text-center">
          <span className="font-quest text-[8px] uppercase tracking-[0.22em] text-[#E5C158] font-semibold">
            Pen Stand
          </span>
          <span
            className="rounded-full px-2 py-[1px] font-quest text-[8px] uppercase tracking-wider border"
            style={{
              borderColor: eraserMode ? '#9D8EC7' : activeColor.hex,
              color: eraserMode ? '#D2C7F2' : activeColor.hex,
              backgroundColor: 'rgba(11,10,12,0.72)',
            }}
          >
            {eraserMode ? 'Eraser' : activeColor.label.split(' ')[0]}
          </span>
        </div>

        {/* Distinct Angled Styluses in Brass Holder */}
        <div className="flex lg:flex-col items-center gap-2.5 py-0.5">
          {HIGHLIGHTER_COLORS.map((color) => {
            const isSelected = !eraserMode && activeColorKey === color.key;
            return (
              <motion.button
                key={color.key}
                type="button"
                onClick={() => onSelectColorKey(color.key)}
                whileHover={prefersReducedMotion ? undefined : { scale: 1.08, x: 4 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.94 }}
                title={`${color.label} Highlighter (${color.hex})`}
                aria-pressed={isSelected}
                className={`group relative flex items-center gap-1.5 rounded-xl border px-2 py-1.5 transition-all cursor-pointer ${
                  isSelected
                    ? 'border-[#F5EFE2] -translate-y-0.5 lg:translate-x-1.5'
                    : 'border-[#E5C158]/25 bg-[#0B0A0C]/65 opacity-85 hover:opacity-100 hover:border-[#E5C158]/60'
                }`}
                style={{
                  background: isSelected
                    ? `linear-gradient(125deg, ${color.swatch}38 0%, #1B1218 75%)`
                    : undefined,
                  boxShadow: isSelected
                    ? `0 0 20px ${color.glow}, inset 0 1px 0 rgba(255,255,255,0.28)`
                    : undefined,
                }}
              >
                {/* Chisel Felt-Tip Highlighter Pen Illustration */}
                <span className="relative flex items-center -rotate-12">
                  <span
                    aria-hidden="true"
                    className="h-3.5 w-2 rounded-l-sm border border-[#E5C158]/60"
                    style={{ backgroundColor: color.swatch }}
                  />
                  <span
                    aria-hidden="true"
                    className="h-3 w-1 bg-[#D4AF37]"
                  />
                  <span
                    aria-hidden="true"
                    className="h-3.5 w-6 rounded-r-full border border-[#E5C158]/40"
                    style={{
                      background: `linear-gradient(90deg, ${color.swatch} 0%, #24191F 100%)`,
                    }}
                  />
                </span>
              </motion.button>
            );
          })}

          {/* Brass-Trimmed Eraser Tool */}
          <motion.button
            type="button"
            onClick={onSelectEraser}
            whileHover={prefersReducedMotion ? undefined : { scale: 1.08, x: 3 }}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.94 }}
            title="Eraser Mode — click any highlight to remove"
            aria-pressed={eraserMode}
            className={`flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-1.5 transition-all cursor-pointer ${
              eraserMode
                ? 'border-[#E5C158] bg-[#E5C158] text-[#0B0A0C] shadow-[0_0_20px_rgba(229,193,88,0.52)] lg:translate-x-1.5 font-semibold'
                : 'border-[#9D8EC7]/35 bg-[#0B0A0C]/78 text-[#D2C7F2] hover:border-[#E5C158]/65'
            }`}
          >
            <Eraser className="w-3.5 h-3.5" />
            <span className="font-quest text-[9px] uppercase tracking-wider">Erase</span>
          </motion.button>
        </div>

        {/* Carved Brass Desk Base Divider */}
        <div
          aria-hidden="true"
          className="hidden lg:block w-14 h-2 rounded-full border border-[#E5C158]/55 shadow"
          style={{
            background: 'linear-gradient(90deg, #6B4D1E 0%, #E5C158 50%, #6B4D1E 100%)',
          }}
        />

        {/* Compact Quick Type Size + Ink Controls */}
        <div className="hidden sm:flex lg:flex-col items-center gap-2 pt-0.5">
          <div className="inline-flex items-center gap-1 rounded-lg border border-[#E5C158]/25 bg-[#0B0A0C]/75 px-1.5 py-1">
            <button
              type="button"
              onClick={() => onChangeFontSize(Math.max(14, fontSize - 1))}
              disabled={fontSize <= 14}
              aria-label="Decrease reading font size"
              className="text-[10px] font-quest text-[#E5C158] hover:text-white disabled:opacity-35 px-1 cursor-pointer"
            >
              A-
            </button>
            <span className="font-quest text-[9px] text-[#F5EFE2]/80">{fontSize}</span>
            <button
              type="button"
              onClick={() => onChangeFontSize(Math.min(22, fontSize + 1))}
              disabled={fontSize >= 22}
              aria-label="Increase reading font size"
              className="text-[10px] font-quest text-[#E5C158] hover:text-white disabled:opacity-35 px-1 cursor-pointer"
            >
              A+
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            {TEXT_INK_COLORS.map((ink) => (
              <button
                key={ink.key}
                type="button"
                onClick={() => onSelectInkColorKey(ink.key)}
                title={ink.label}
                className={`h-4 w-4 rounded-full border transition-transform cursor-pointer ${
                  inkColorKey === ink.key
                    ? 'scale-115 ring-2 ring-[#E5C158] border-white'
                    : 'border-[#E5C158]/40 opacity-80 hover:opacity-100'
                }`}
                style={{ backgroundColor: ink.hex }}
              />
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={onToggleOpen}
          className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 font-quest text-[9px] uppercase tracking-wider transition-all cursor-pointer ${
            isOpen
              ? 'border-[#E5C158] bg-[#3D101C]/80 text-[#E5C158]'
              : 'border-[#E5C158]/30 bg-[#0B0A0C]/75 text-[#E5C158] hover:border-[#E5C158]'
          }`}
          title="Open Typography & Pen Studio"
        >
          <SlidersHorizontal className="w-3 h-3" />
          <span className="hidden lg:inline">{highlightCount} Marks</span>
        </button>
      </div>
    </aside>
  );
}

/** Side-anchored Typography & Pen Studio Drawer (never overlaps the center book spread). */
export function PenStudioDrawer({
  activeColorKey,
  onSelectColorKey,
  eraserMode,
  onSelectEraser,
  fontSize,
  onChangeFontSize,
  inkColorKey,
  onSelectInkColorKey,
  highlightCount = 0,
  onClose,
}) {
  const prefersReducedMotion = useReducedMotion();
  const activeColor =
    HIGHLIGHTER_COLORS.find((c) => c.key === activeColorKey) || HIGHLIGHTER_COLORS[0];

  return (
    <motion.div
      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: -24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: -20 }}
      transition={{ duration: prefersReducedMotion ? 0.01 : 0.22 }}
      className="relative w-full max-w-[330px] rounded-2xl border border-[#E5C158]/38 bg-[#141015]/96 backdrop-blur-2xl p-4 sm:p-5 space-y-4 shadow-[0_28px_72px_rgba(0,0,0,0.9)] max-h-full overflow-y-auto"
    >
      <GoldFiligreeCorner positionClass="top-1.5 left-1.5" sizeClass="w-4 h-4" />
      <GoldFiligreeCorner positionClass="bottom-1.5 right-1.5 rotate-180" sizeClass="w-4 h-4" />

      <div className="flex items-center justify-between border-b border-[#E5C158]/18 pb-2.5">
        <div className="flex items-center gap-2">
          <Highlighter className="w-4 h-4 text-[#E5C158]" />
          <h2 className="font-display text-lg font-semibold text-[#F5EFE2]">
            Desk Pen &amp; Ink Studio
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close pen customization drawer"
          className="h-7 w-7 rounded-full border border-[#E5C158]/30 inline-flex items-center justify-center text-[#E5C158] hover:border-[#E5C158] cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Highlighter Swatches */}
      <div className="space-y-2">
        <div className="flex items-center justify-between font-quest text-[10px] uppercase tracking-[0.2em] text-[#9D8EC7]">
          <span>Highlighter Ink ({highlightCount})</span>
          <span className="text-[#E5C158]">
            {eraserMode ? 'Eraser Active' : activeColor.label}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {HIGHLIGHTER_COLORS.map((color) => {
            const selected = !eraserMode && activeColorKey === color.key;
            return (
              <button
                key={color.key}
                type="button"
                onClick={() => onSelectColorKey(color.key)}
                className={`flex items-center gap-2 rounded-xl border px-2.5 py-2 text-left transition-all cursor-pointer ${
                  selected
                    ? 'border-[#E5C158] bg-[#3D101C]/55 text-[#F5EFE2]'
                    : 'border-[#E5C158]/20 bg-[#0B0A0C]/65 text-[#F5EFE2]/80 hover:border-[#E5C158]/55'
                }`}
              >
                <span
                  className="h-3.5 w-3.5 rounded-full shrink-0 border border-white/30"
                  style={{ backgroundColor: color.swatch }}
                />
                <span className="font-quest text-[10px] uppercase tracking-wider truncate">
                  {color.label}
                </span>
              </button>
            );
          })}
        </div>
        <button
          type="button"
          onClick={onSelectEraser}
          className={`w-full flex items-center justify-center gap-2 rounded-xl border py-2 font-quest text-[10px] uppercase tracking-wider transition-all cursor-pointer ${
            eraserMode
              ? 'border-[#E5C158] bg-[#E5C158] text-[#0B0A0C] font-semibold'
              : 'border-[#9D8EC7]/30 bg-[#0B0A0C]/70 text-[#D2C7F2] hover:border-[#E5C158]/60'
          }`}
        >
          <Eraser className="w-3.5 h-3.5" />
          <span>{eraserMode ? 'Eraser Active (Tap any highlight)' : 'Switch to Eraser Mode'}</span>
        </button>
        <p className="text-[11px] text-[#9D8EC7]/90 leading-snug">
          Drag to highlight any phrase on either page, or click a paragraph block to toggle highlight ink.
        </p>
      </div>

      {/* Font Size */}
      <div className="space-y-2 border-t border-[#E5C158]/15 pt-3">
        <div className="flex items-center justify-between font-quest text-[10px] uppercase tracking-[0.2em] text-[#9D8EC7]">
          <span className="inline-flex items-center gap-1.5">
            <Type className="w-3 h-3 text-[#E5C158]" />
            <span>Reading Type Size</span>
          </span>
          <span className="text-[#E5C158]">{fontSize}px</span>
        </div>
        <div className="flex items-center justify-between gap-2 rounded-xl border border-[#E5C158]/22 bg-[#0B0A0C]/75 p-1.5">
          <button
            type="button"
            onClick={() => onChangeFontSize(Math.max(14, fontSize - 1))}
            disabled={fontSize <= 14}
            className="inline-flex items-center gap-1 rounded-lg border border-[#E5C158]/30 px-2.5 py-1.5 font-quest text-xs text-[#F5EFE2] hover:border-[#E5C158] disabled:opacity-40 cursor-pointer"
          >
            <Minus className="w-3 h-3" />
            <span>A-</span>
          </button>
          <input
            type="range"
            min={14}
            max={22}
            step={1}
            value={fontSize}
            onChange={(e) => onChangeFontSize(Number(e.target.value))}
            aria-label="Reading font size"
            className="flex-1 accent-[#E5C158] cursor-pointer"
          />
          <button
            type="button"
            onClick={() => onChangeFontSize(Math.min(22, fontSize + 1))}
            disabled={fontSize >= 22}
            className="inline-flex items-center gap-1 rounded-lg border border-[#E5C158]/30 px-2.5 py-1.5 font-quest text-xs text-[#F5EFE2] hover:border-[#E5C158] disabled:opacity-40 cursor-pointer"
          >
            <span>A+</span>
            <Plus className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Book Ink Color */}
      <div className="space-y-2 border-t border-[#E5C158]/15 pt-3">
        <div className="font-quest text-[10px] uppercase tracking-[0.2em] text-[#9D8EC7]">
          Page Font Ink
        </div>
        <div className="grid grid-cols-1 gap-1.5">
          {TEXT_INK_COLORS.map((ink) => {
            const selected = inkColorKey === ink.key;
            return (
              <button
                key={ink.key}
                type="button"
                onClick={() => onSelectInkColorKey(ink.key)}
                className={`flex items-center justify-between rounded-xl border px-3 py-2 transition-all cursor-pointer ${
                  selected
                    ? 'border-[#E5C158] bg-[#3D101C]/45 text-[#F5EFE2]'
                    : 'border-[#E5C158]/18 bg-[#0B0A0C]/65 text-[#F5EFE2]/80 hover:border-[#E5C158]/50'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <span
                    className="h-4 w-4 rounded-full border border-[#E5C158]/50"
                    style={{ backgroundColor: ink.hex }}
                  />
                  <span className="font-quest text-[11px] tracking-wide">{ink.label}</span>
                </span>
                {selected && (
                  <span className="font-quest text-[9px] uppercase tracking-widest text-[#E5C158]">
                    Active
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
