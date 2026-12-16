import { useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { BookmarkCheck, ImagePlus, Sparkles, X } from 'lucide-react';
import GoldFiligreeCorner from '../GoldFiligreeCorner';
import { GoldSweepButton } from '../ReaderPrimitives';
import { BOOKMARK_PRESETS, BOOKMARK_SHAPES } from './sanctuaryConstants';

export default function BookmarkStudioPopover({
  currentPage = 1,
  bookmark,
  onSaveBookmark,
  onClose,
}) {
  const prefersReducedMotion = useReducedMotion();
  const fileInputRef = useRef(null);

  const [presetId, setPresetId] = useState(bookmark?.presetId || BOOKMARK_PRESETS[0].id);
  const [shape, setShape] = useState(bookmark?.shape || 'ribbon');
  const [customImageData, setCustomImageData] = useState(bookmark?.customImageData || '');

  const selectedPreset =
    BOOKMARK_PRESETS.find((p) => p.id === presetId) || BOOKMARK_PRESETS[0];

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCustomImageData(reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handlePlace = () => {
    onSaveBookmark({
      pageNumber: currentPage,
      presetId: selectedPreset.id,
      shape,
      label: customImageData ? 'Custom Illuminated Marker' : selectedPreset.label,
      customImageData: customImageData || null,
    });
    onClose?.();
  };

  return (
    <motion.div
      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: 20 }}
      transition={{ duration: prefersReducedMotion ? 0.01 : 0.22 }}
      className="relative w-full max-w-[360px] max-h-full overflow-y-auto rounded-2xl border border-[#E5C158]/35 bg-[#141015]/96 backdrop-blur-2xl p-4 sm:p-5 space-y-4 shadow-[0_28px_72px_rgba(0,0,0,0.9)]"
    >
      <GoldFiligreeCorner positionClass="top-1.5 left-1.5" sizeClass="w-4 h-4" />
      <GoldFiligreeCorner positionClass="bottom-1.5 right-1.5 rotate-180" sizeClass="w-4 h-4" />

      <div className="flex items-center justify-between border-b border-[#E5C158]/18 pb-2.5">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#E5C158]" />
          <h2 className="font-display text-lg font-semibold text-[#F5EFE2]">
            Ornate Bookmark Studio
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close bookmark studio"
          className="h-7 w-7 rounded-full border border-[#E5C158]/25 inline-flex items-center justify-center text-[#E5C158] hover:border-[#E5C158] cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Curated Ornate Bookmarks */}
      <div className="space-y-2">
        <div className="font-quest text-[10px] uppercase tracking-[0.2em] text-[#9D8EC7]">
          Curated Sanctuary Ribbons
        </div>
        <div className="grid grid-cols-1 gap-2">
          {BOOKMARK_PRESETS.map((preset) => {
            const active = presetId === preset.id && !customImageData;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  setPresetId(preset.id);
                  setShape(preset.shape);
                  setCustomImageData('');
                }}
                className={`flex items-center justify-between rounded-xl border p-2.5 text-left transition-all cursor-pointer ${
                  active
                    ? 'border-[#E5C158] bg-[#3D101C]/50'
                    : 'border-[#E5C158]/20 bg-[#0B0A0C]/65 hover:border-[#E5C158]/55'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className="h-8 w-5 rounded-sm border shrink-0 shadow"
                    style={{
                      background: `linear-gradient(175deg, ${preset.primary} 0%, #140D11 100%)`,
                      borderColor: preset.accent,
                    }}
                  />
                  <div className="min-w-0">
                    <div className="font-display text-sm font-semibold text-[#F5EFE2] truncate">
                      {preset.label}
                    </div>
                    <div className="text-[10px] text-[#9D8EC7] truncate">{preset.tagline}</div>
                  </div>
                </div>
                {active && (
                  <span className="font-quest text-[9px] uppercase tracking-widest text-[#E5C158] shrink-0">
                    Chosen
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Ribbon Shape Picker */}
      <div className="space-y-2 border-t border-[#E5C158]/15 pt-3">
        <div className="font-quest text-[10px] uppercase tracking-[0.2em] text-[#9D8EC7]">
          Ribbon Cut Shape
        </div>
        <div className="grid grid-cols-4 gap-1.5">
          {BOOKMARK_SHAPES.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setShape(s.id)}
              className={`rounded-lg border py-1.5 font-quest text-[10px] uppercase tracking-wider transition-all cursor-pointer ${
                shape === s.id
                  ? 'border-[#E5C158] bg-[#E5C158]/20 text-[#F2D675]'
                  : 'border-[#E5C158]/20 bg-[#0B0A0C]/70 text-[#F5EFE2]/75 hover:border-[#E5C158]/50'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Custom Bookmark Art Upload */}
      <div className="space-y-2 border-t border-[#E5C158]/15 pt-3">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleImageUpload}
        />
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl border border-dashed border-[#E5C158]/45 bg-[#0B0A0C]/65 py-2 font-quest text-[10px] uppercase tracking-wider text-[#E5C158] hover:border-[#E5C158] cursor-pointer"
          >
            <ImagePlus className="w-3.5 h-3.5" />
            <span>{customImageData ? 'Replace Custom Art' : 'Upload Custom Bookmark Image'}</span>
          </button>
          {customImageData && (
            <button
              type="button"
              onClick={() => setCustomImageData('')}
              className="rounded-xl border border-[#9D8EC7]/35 px-2.5 py-2 font-quest text-[10px] uppercase text-[#9D8EC7] hover:text-[#F5EFE2] cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      <GoldSweepButton onClick={handlePlace} className="w-full py-2.5 text-xs">
        <BookmarkCheck className="w-4 h-4" />
        <span>Tuck Bookmark into Page {currentPage}</span>
      </GoldSweepButton>
    </motion.div>
  );
}
