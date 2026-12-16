import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  FileText,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import GoldFiligreeCorner from '../GoldFiligreeCorner';
import { GoldSweepButton } from '../ReaderPrimitives';
import PdfPageCanvas from './PdfPageCanvas';
import { BOOKMARK_PRESETS } from './sanctuaryConstants';

/** Renders prose paragraphs with feathered translucent highlighter strokes and Eraser click-removal. */
function HighlightedParagraph({
  text,
  highlights = [],
  eraserMode = false,
  onDeleteHighlight,
}) {
  if (!text || highlights.length === 0) {
    return <>{text}</>;
  }

  // Exact match check for full-paragraph highlights first
  const normalizedPara = text.replace(/\s+/g, ' ').trim().toLowerCase();
  const fullBlockHighlight = highlights.find(
    (h) => (h.selectedText || '').replace(/\s+/g, ' ').trim().toLowerCase() === normalizedPara
  );
  if (fullBlockHighlight) {
    return (
      <mark
        onClick={(e) => {
          if (eraserMode) {
            e.stopPropagation();
            onDeleteHighlight?.(fullBlockHighlight.id);
          }
        }}
        title={
          eraserMode
            ? 'Click to erase highlight'
            : `Highlighted (${fullBlockHighlight.colorKey})`
        }
        style={{
          backgroundColor: fullBlockHighlight.colorRgba,
          boxShadow: `0 0 8px ${fullBlockHighlight.colorRgba}`,
          color: 'inherit',
        }}
        className={`group/hl relative inline rounded-[4px] px-1 py-[1px] transition-all ${
          eraserMode
            ? 'cursor-pointer hover:line-through hover:opacity-55 ring-1 ring-[#6E1A2A]/75'
            : ''
        }`}
      >
        {text}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDeleteHighlight?.(fullBlockHighlight.id);
          }}
          aria-label="Remove highlight"
          className="opacity-0 group-hover/hl:opacity-100 ml-1 inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#3D101C] text-[#F5EFE2] text-[9px] align-middle transition-opacity cursor-pointer"
        >
          <X className="w-2.5 h-2.5" />
        </button>
      </mark>
    );
  }

  // Inline phrase highlights
  const segments = [{ text, highlight: null }];
  highlights.forEach((h) => {
    const query = (h.selectedText || '').replace(/\s+/g, ' ').trim();
    if (!query || query.length < 2) return;
    const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+');
    const regex = new RegExp(`(${escaped})`, 'gi');

    for (let i = segments.length - 1; i >= 0; i--) {
      if (segments[i].highlight) continue;
      const parts = segments[i].text.split(regex);
      if (parts.length > 1) {
        const replacement = parts
          .filter((p) => p !== '')
          .map((p) =>
            p.replace(/\s+/g, ' ').trim().toLowerCase() === query.toLowerCase()
              ? { text: p, highlight: h }
              : { text: p, highlight: null }
          );
        segments.splice(i, 1, ...replacement);
      }
    }
  });

  return (
    <>
      {segments.map((seg, idx) =>
        seg.highlight ? (
          <mark
            key={`${seg.highlight.id || 'h'}-${idx}`}
            onClick={(e) => {
              if (eraserMode) {
                e.stopPropagation();
                onDeleteHighlight?.(seg.highlight.id);
              }
            }}
            title={
              eraserMode
                ? 'Click to erase highlight'
                : `Highlighted (${seg.highlight.colorKey})`
            }
            style={{
              backgroundColor: seg.highlight.colorRgba,
              boxShadow: `0 0 7px ${seg.highlight.colorRgba}`,
              color: 'inherit',
            }}
            className={`group/hl relative rounded-[4px] px-1 py-[1px] transition-all ${
              eraserMode
                ? 'cursor-pointer hover:line-through hover:opacity-55 ring-1 ring-[#6E1A2A]/75'
                : ''
            }`}
          >
            {seg.text}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onDeleteHighlight?.(seg.highlight.id);
              }}
              aria-label="Remove highlight"
              className="opacity-0 group-hover/hl:opacity-100 ml-1 inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#3D101C] text-[#F5EFE2] text-[9px] align-middle transition-opacity cursor-pointer"
            >
              <X className="w-2.5 h-2.5" />
            </button>
          </mark>
        ) : (
          <span key={idx}>{seg.text}</span>
        )
      )}
    </>
  );
}

/** Ornate physical bookmark tucked out of an open page or closed hardcover edge. */
function PhysicalBookmarkRibbon({ bookmark, compact = false, onClick }) {
  if (!bookmark) return null;
  const preset =
    BOOKMARK_PRESETS.find((p) => p.id === bookmark.presetId) || BOOKMARK_PRESETS[0];
  const shape = bookmark.shape || preset.shape || 'ribbon';
  const primary = preset.primary;
  const accent = preset.accent;

  const clipPath =
    shape === 'banner'
      ? 'polygon(0 0, 100% 0, 100% 100%, 50% 82%, 0 100%)'
      : shape === 'feather'
        ? 'polygon(50% 0, 92% 24%, 78% 85%, 50% 100%, 22% 85%, 8% 24%)'
        : shape === 'seal'
          ? 'polygon(0 0, 100% 0, 100% 78%, 50% 100%, 0 78%)'
          : 'polygon(0 0, 100% 0, 100% 100%, 50% 88%, 0 100%)';

  return (
    <motion.button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onClick?.();
      }}
      whileHover={{ y: 4 }}
      title={`${bookmark.label || preset.label} • Page ${bookmark.pageNumber}`}
      className={`group relative cursor-pointer select-none focus:outline-none ${
        compact ? 'w-9 h-24' : 'w-11 h-28'
      }`}
    >
      <div
        className="w-full h-full shadow-[0_10px_22px_rgba(0,0,0,0.65)] flex flex-col items-center justify-between py-2 px-1 border-x border-t transition-transform"
        style={{
          clipPath,
          background: bookmark.customImageData
            ? `url(${bookmark.customImageData}) center/cover no-repeat`
            : `linear-gradient(175deg, ${primary} 0%, #19090D 100%)`,
          borderColor: accent,
        }}
      >
        <span
          className="h-2.5 w-2.5 rounded-full border shadow-sm"
          style={{ backgroundColor: accent, borderColor: '#FFF4D0' }}
        />
        <span
          className="font-quest text-[8px] font-bold uppercase tracking-wider px-1 rounded bg-[#0B0A0C]/65"
          style={{ color: accent }}
        >
          p.{bookmark.pageNumber}
        </span>
      </div>
    </motion.button>
  );
}

/** Single open parchment leaf (left or right side of the hardcover spread). */
function ParchmentPageLeaf({
  side,
  page,
  bookTitle,
  fontSize,
  inkHex,
  highlights = [],
  eraserMode = false,
  activeHighlightColor,
  bookmark,
  viewMode,
  pdfDoc,
  pdfPageCacheRef,
  onSelectText,
  onParagraphToggleHighlight,
  onDeleteHighlight,
  onBookmarkTap,
  onTurnEdge,
  canTurn,
  didSelectRef,
}) {
  const isLeft = side === 'left';
  const pageNumber = page?.pageNumber;
  const downPosRef = useRef(null);
  const leafBodyRef = useRef(null);
  const pageHighlights = useMemo(
    () => highlights.filter((h) => Number(h.pageNumber) === Number(pageNumber)),
    [highlights, pageNumber]
  );
  const showBookmark =
    bookmark && pageNumber && Number(bookmark.pageNumber) === Number(pageNumber);

  const handleMouseUp = useCallback(() => {
    if (viewMode === 'pdf' || !pageNumber) return;
    const sel = window.getSelection();
    if (!sel || !leafBodyRef.current) return;
    if (
      sel.anchorNode &&
      !leafBodyRef.current.contains(sel.anchorNode) &&
      sel.focusNode &&
      !leafBodyRef.current.contains(sel.focusNode)
    ) {
      return;
    }
    const raw = sel.toString();
    const selectedText = raw.replace(/\s+/g, ' ').trim();
    if (selectedText && selectedText.length >= 2) {
      didSelectRef.current = true;
      if (!eraserMode) {
        onSelectText?.(pageNumber, selectedText);
      }
      sel.removeAllRanges();
    }
  }, [viewMode, pageNumber, eraserMode, onSelectText, didSelectRef]);

  useEffect(() => {
    window.addEventListener('mouseup', handleMouseUp);
    return () => window.removeEventListener('mouseup', handleMouseUp);
  }, [handleMouseUp]);

  const handleParagraphClick = (e, paraText) => {
    if (viewMode === 'pdf' || !pageNumber) return;
    // Do not treat text-drag releases as a single-click paragraph toggle
    if (didSelectRef.current) {
      didSelectRef.current = false;
      return;
    }
    const sel = window.getSelection();
    if (sel && sel.toString().trim().length >= 2) return;
    if (downPosRef.current) {
      const dx = Math.abs(e.clientX - downPosRef.current.x);
      const dy = Math.abs(e.clientY - downPosRef.current.y);
      if (dx > 8 || dy > 8) return;
    }
    onParagraphToggleHighlight?.(pageNumber, paraText);
  };

  return (
    <div
      className={`relative flex-1 min-h-[450px] sm:min-h-[520px] lg:min-h-[555px] px-6 sm:px-9 lg:px-11 py-7 sm:py-8 flex flex-col justify-between overflow-hidden ${
        isLeft
          ? 'rounded-l-[12px] border-r border-[#C8B28E]/65'
          : 'rounded-r-[12px]'
      }`}
      style={{
        background: isLeft
          ? 'linear-gradient(90deg, #ECE0C9 0%, #F5EFE2 16%, #F6F0E4 86%, #DFD0B4 100%)'
          : 'linear-gradient(90deg, #DFD0B4 0%, #F6F0E4 14%, #F5EFE2 84%, #ECE0C9 100%)',
        boxShadow: isLeft
          ? 'inset -18px 0 34px rgba(42, 24, 14, 0.16), inset 3px 0 8px rgba(255, 252, 244, 0.7)'
          : 'inset 18px 0 34px rgba(42, 24, 14, 0.16), inset -3px 0 8px rgba(255, 252, 244, 0.7)',
      }}
    >
      {/* Subtle parchment fiber & vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-35"
        style={{
          backgroundImage:
            'radial-gradient(circle at 30% 25%, rgba(255,255,255,0.65), transparent 55%), radial-gradient(circle at 80% 80%, rgba(168,136,86,0.16), transparent 60%)',
        }}
      />

      {/* Visible Tucked Bookmark on Active Page */}
      {showBookmark && (
        <div className={`absolute -top-2 z-30 ${isLeft ? 'left-7' : 'right-7'}`}>
          <PhysicalBookmarkRibbon bookmark={bookmark} onClick={onBookmarkTap} />
        </div>
      )}

      {/* Running Header */}
      <div className="relative z-10 flex items-center justify-between text-[10px] font-quest uppercase tracking-[0.22em] text-[#7B6244] border-b border-[#B99E72]/30 pb-2 select-none">
        <span className="truncate max-w-[72%]">
          {isLeft ? bookTitle : page?.chapterTitle || 'Sanctuary Edition'}
        </span>
        {pageNumber && <span>Leaf {pageNumber}</span>}
      </div>

      {/* Main Leaf Body: Selectable Prose OR PDF Canvas */}
      <div
        ref={leafBodyRef}
        onMouseDown={(e) => {
          downPosRef.current = { x: e.clientX, y: e.clientY };
        }}
        className={`relative z-10 flex-1 py-4 sm:py-5 overflow-y-auto pr-1 select-text ${
          eraserMode ? 'cursor-crosshair' : 'selection:bg-[#E5C158]/50'
        }`}
        style={{ color: inkHex }}
      >
        {viewMode === 'pdf' && pdfDoc && pageNumber ? (
          <PdfPageCanvas
            pdfDoc={pdfDoc}
            pageNumber={pageNumber}
            pageCacheRef={pdfPageCacheRef}
            highlights={highlights}
            eraserMode={eraserMode}
            onSelectText={onSelectText}
            onDeleteHighlight={onDeleteHighlight}
          />
        ) : page ? (
          <article className="space-y-4 select-text">
            {page.isChapterOpener && (
              <div className="pb-2 border-b border-[#B99E72]/30">
                <div className="font-quest text-[9px] uppercase tracking-[0.26em] text-[#8B5E2A]">
                  Part {page.chapterNumber}
                </div>
                <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#3D101C] mt-0.5 leading-snug">
                  {page.chapterTitle}
                </h2>
              </div>
            )}

            <div
              className="font-display leading-[1.72] space-y-4 transition-[font-size] duration-200 select-text"
              style={{ fontSize: `${fontSize}px`, color: inkHex }}
            >
              {page.paragraphs.map((para, pIdx) => (
                <p
                  key={pIdx}
                  onClick={(e) => handleParagraphClick(e, para)}
                  title={
                    eraserMode
                      ? 'Click a highlighted mark to remove it'
                      : activeHighlightColor
                        ? 'Drag across text or click paragraph to toggle highlight'
                        : undefined
                  }
                  className={`rounded-md transition-colors hover:bg-[#B98E28]/[0.05] ${
                    page.isChapterOpener && pIdx === 0
                      ? 'first-letter:float-left first-letter:mr-2.5 first-letter:mt-1 first-letter:font-logo first-letter:text-4xl first-letter:leading-none first-letter:text-[#6E1A2A] first-letter:font-bold'
                      : 'indent-5'
                  }`}
                >
                  <HighlightedParagraph
                    text={para}
                    highlights={pageHighlights}
                    eraserMode={eraserMode}
                    onDeleteHighlight={onDeleteHighlight}
                  />
                </p>
              ))}
            </div>
          </article>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-center px-6 space-y-3 opacity-70">
            <Sparkles className="w-6 h-6 text-[#9C762F]" />
            <p className="font-display italic text-lg text-[#5A442C]">
              End of this collector volume&apos;s current leaves.
            </p>
          </div>
        )}
      </div>

      {/* Running Footer */}
      <div className="relative z-10 flex items-center justify-between pt-2 border-t border-[#B99E72]/30 text-[10px] font-quest uppercase tracking-[0.2em] text-[#7B6244] select-none">
        <span>{isLeft ? 'Verso' : 'Recto'}</span>
        <span>{pageNumber ? `Page ${pageNumber}` : 'Colophon'}</span>
      </div>

      {/* Subtle Interactive Corner Peel / Turn Button */}
      {canTurn && (
        <button
          type="button"
          onClick={onTurnEdge}
          aria-label={isLeft ? 'Turn to previous spread' : 'Turn to next spread'}
          className={`group/edge absolute bottom-8 top-12 z-20 w-9 sm:w-11 flex items-center justify-center transition-opacity cursor-pointer ${
            isLeft ? 'left-0' : 'right-0'
          }`}
        >
          <span
            className={`opacity-0 group-hover/edge:opacity-100 transition-all h-10 w-10 rounded-full border border-[#B98E28]/55 bg-[#141015]/84 text-[#E5C158] shadow-lg flex items-center justify-center ${
              isLeft
                ? '-translate-x-1 group-hover/edge:translate-x-1'
                : 'translate-x-1 group-hover/edge:-translate-x-1'
            }`}
          >
            {isLeft ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </span>
        </button>
      )}
    </div>
  );
}

export default function Book3DReader({
  book,
  chapters = [],
  pages = [],
  currentPage = 1,
  totalPages = 1,
  fontSize = 17,
  inkHex = '#1E1B18',
  zoomPct = 100,
  highlights = [],
  eraserMode = false,
  activeHighlightColor = '#E5C158',
  bookmark = null,
  isClosed = false,
  viewMode = 'prose',
  pdfDoc = null,
  pdfLoading = false,
  pdfPageCacheRef,
  flipDirection = null,
  flipNonce = 0,
  onChangeViewMode,
  onUploadLocalPdf,
  onTurnPage,
  onSelectText,
  onParagraphToggleHighlight,
  onDeleteHighlight,
  onBookmarkTap,
  onReopenBook,
}) {
  const prefersReducedMotion = useReducedMotion();
  const dragStartXRef = useRef(null);
  const didSelectRef = useRef(false);
  const pdfFileInputRef = useRef(null);
  const [dragHint, setDragHint] = useState(0);

  const spreadStart = currentPage % 2 === 1 ? currentPage : Math.max(1, currentPage - 1);
  const leftNumber = spreadStart;
  const rightNumber = spreadStart + 1 <= totalPages ? spreadStart + 1 : null;

  const leftPage =
    viewMode === 'pdf'
      ? { pageNumber: leftNumber, chapterTitle: book?.title }
      : pages[leftNumber - 1] || null;
  const rightPage = rightNumber
    ? viewMode === 'pdf'
      ? { pageNumber: rightNumber, chapterTitle: chapters[0]?.title || book?.title }
      : pages[rightNumber - 1] || null
    : null;

  const canGoPrev = spreadStart > 1;
  const canGoNext = spreadStart + 2 <= totalPages;
  const resumePageNumber = bookmark?.pageNumber || currentPage || 1;

  const progressRatio = Math.max(0.05, Math.min(1, spreadStart / Math.max(1, totalPages)));
  const leftStackWidth = Math.round(4 + progressRatio * 10);
  const rightStackWidth = Math.round(4 + (1 - progressRatio) * 10);

  const handlePointerDown = (e) => {
    if (e.target.closest('button, input, textarea, mark, p')) return;
    dragStartXRef.current = e.clientX;
  };

  const handlePointerMove = (e) => {
    if (dragStartXRef.current == null) return;
    const delta = e.clientX - dragStartXRef.current;
    setDragHint(Math.max(-36, Math.min(36, delta * 0.2)));
  };

  const handlePointerUp = (e) => {
    if (dragStartXRef.current == null) return;
    const delta = e.clientX - dragStartXRef.current;
    dragStartXRef.current = null;
    setDragHint(0);
    if (didSelectRef.current) {
      didSelectRef.current = false;
      return;
    }
    const sel = window.getSelection();
    if (sel && sel.toString().trim().length > 0) return;
    if (delta < -72 && canGoNext) {
      onTurnPage(1);
    } else if (delta > 72 && canGoPrev) {
      onTurnPage(-1);
    }
  };

  return (
    <div className="relative flex-1 flex flex-col items-center justify-center w-full max-w-5xl mx-auto px-1 sm:px-3 min-w-0">
      {/* Top Desk Edition Switcher (Hardcover Prose vs PDF Folio + Open Author PDF) */}
      <div className="mb-2.5 flex flex-wrap items-center justify-center gap-2 z-20">
        <div className="inline-flex items-center rounded-full border border-[#E5C158]/30 bg-[#141015]/82 backdrop-blur-xl p-1 shadow-lg">
          <button
            type="button"
            onClick={() => onChangeViewMode('prose')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-quest text-[10px] uppercase tracking-wider transition-all cursor-pointer ${
              viewMode === 'prose'
                ? 'bg-[#E5C158] text-[#0B0A0C] font-semibold'
                : 'text-[#F5EFE2]/75 hover:text-[#E5C158]'
            }`}
          >
            <BookOpen className="w-3 h-3" />
            <span>Hardcover Prose</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeViewMode('pdf')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-quest text-[10px] uppercase tracking-wider transition-all cursor-pointer ${
              viewMode === 'pdf'
                ? 'bg-[#E5C158] text-[#0B0A0C] font-semibold'
                : 'text-[#F5EFE2]/75 hover:text-[#E5C158]'
            }`}
          >
            <FileText className="w-3 h-3" />
            <span>{pdfLoading ? 'Loading PDF...' : 'PDF Folio'}</span>
          </button>
        </div>

        <input
          ref={pdfFileInputRef}
          type="file"
          accept="application/pdf,.pdf"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onUploadLocalPdf?.(file);
            e.target.value = '';
          }}
        />
        <button
          type="button"
          onClick={() => pdfFileInputRef.current?.click()}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#9D8EC7]/35 bg-[#141015]/78 backdrop-blur-md px-3 py-1.5 font-quest text-[10px] uppercase tracking-wider text-[#D2C7F2] hover:border-[#E5C158] hover:text-[#E5C158] transition-colors cursor-pointer"
          title="Load an author PDF manuscript straight into the 3D hardcover"
        >
          <Upload className="w-3 h-3 text-[#E5C158]" />
          <span>Load PDF</span>
        </button>

        <span className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-[#E5C158]/22 bg-[#141015]/72 px-3 py-1 font-quest text-[9px] uppercase tracking-wider text-[#F5EFE2]/75">
          <span
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: eraserMode ? '#9D8EC7' : activeHighlightColor }}
          />
          <span>
            {eraserMode
              ? 'Eraser Active — click any highlight'
              : 'Select text or click paragraph to highlight'}
          </span>
        </span>
      </div>

      {/* 3D Perspective Stage */}
      <div
        className="relative w-full transition-transform duration-300"
        style={{
          perspective: '2200px',
          transform: `scale(${zoomPct / 100})`,
          transformOrigin: 'center center',
        }}
      >
        <AnimatePresence mode="wait">
          {isClosed ? (
            /* CLOSED HARDCOVER VOLUME + NEXT-DAY RESUME SESSION */
            <motion.div
              key="closed-hardcover"
              initial={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, rotateY: -35, scale: 0.94 }
              }
              animate={
                prefersReducedMotion
                  ? { opacity: 1 }
                  : { opacity: 1, rotateY: -8, scale: 1 }
              }
              exit={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, rotateY: -55, scale: 0.96 }
              }
              transition={{ type: 'spring', stiffness: 220, damping: 24 }}
              style={{ transformStyle: 'preserve-3d' }}
              className="mx-auto max-w-2xl flex flex-col md:flex-row items-center gap-7 py-4"
            >
              <div
                onClick={onReopenBook}
                className="relative w-64 sm:w-72 h-[370px] sm:h-[400px] shrink-0 rounded-r-2xl rounded-l-md border border-[#E5C158]/50 p-6 flex flex-col justify-between cursor-pointer shadow-[24px_34px_75px_rgba(0,0,0,0.88),0_0_50px_rgba(229,193,88,0.16)] hover:-translate-y-1 transition-transform"
                style={{
                  background:
                    book?.coverGradient ||
                    'linear-gradient(155deg, #4A1422 0%, #230A11 58%, #10090C 100%)',
                }}
              >
                <GoldFiligreeCorner positionClass="top-3 left-4" sizeClass="w-6 h-6" />
                <GoldFiligreeCorner positionClass="top-3 right-3 rotate-90" sizeClass="w-6 h-6" />
                <GoldFiligreeCorner positionClass="bottom-3 right-3 rotate-180" sizeClass="w-6 h-6" />
                <GoldFiligreeCorner positionClass="bottom-3 left-4 -rotate-90" sizeClass="w-6 h-6" />

                <div
                  aria-hidden="true"
                  className="absolute inset-y-0 left-0 w-4 rounded-l-md border-r border-[#E5C158]/35 bg-gradient-to-r from-[#0B0A0C]/80 via-[#3D101C]/65 to-transparent"
                />

                <div
                  aria-hidden="true"
                  className="absolute inset-y-3 -right-2.5 w-2.5 rounded-r bg-gradient-to-r from-[#DFD0B4] via-[#EFE6D5] to-[#B98E28] border-y border-r border-[#8A6822]/60 shadow-inner"
                />

                <div className="absolute -bottom-10 right-8 z-30">
                  <PhysicalBookmarkRibbon
                    bookmark={
                      bookmark || {
                        pageNumber: resumePageNumber,
                        presetId: 'burgundy-silk',
                        shape: 'ribbon',
                        label: 'Burgundy Silk Tassel',
                      }
                    }
                    compact
                    onClick={onReopenBook}
                  />
                </div>

                <div className="relative z-10 pl-3 pt-4 space-y-2">
                  <div className="font-logo text-[10px] tracking-[0.28em] text-[#E5C158]">
                    WANDERLIT ARCHIVE
                  </div>
                  <div className="h-px w-16 bg-[#E5C158]/50" />
                </div>

                <div className="relative z-10 pl-3 space-y-3 my-auto">
                  <h2 className="font-display text-3xl font-semibold leading-tight text-[#F5EFE2]">
                    {book?.title}
                  </h2>
                  <p className="font-quest text-[11px] uppercase tracking-[0.2em] text-[#E5C158]">
                    {book?.authorName}
                  </p>
                </div>

                <div className="relative z-10 pl-3 flex items-center justify-between text-[10px] font-quest uppercase tracking-[0.2em] text-[#F5EFE2]/75">
                  <span>{book?.realm || 'Collector Edition'}</span>
                  <span className="text-[#E5C158]">Tap Cover</span>
                </div>
              </div>

              <div className="relative flex-1 rounded-3xl border border-[#E5C158]/35 bg-[#141015]/88 backdrop-blur-2xl p-6 sm:p-7 space-y-4 shadow-[0_28px_72px_rgba(0,0,0,0.85)]">
                <GoldFiligreeCorner positionClass="top-2.5 left-2.5" sizeClass="w-5 h-5" />
                <GoldFiligreeCorner positionClass="bottom-2.5 right-2.5 rotate-180" sizeClass="w-5 h-5" />

                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5C158]/40 bg-[#E5C158]/15 px-3 py-1 font-quest text-[10px] uppercase tracking-[0.22em] text-[#F2D675]">
                  <Sparkles className="w-3 h-3 text-[#E5C158]" />
                  <span>Welcome Back • Resume Session</span>
                </span>

                <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#F5EFE2]">
                  Your silk ribbon awaits on Page {resumePageNumber}
                </h3>

                <p className="text-xs sm:text-sm text-[#D2C7F2]/88 leading-relaxed">
                  Your highlights, sticky notes, and active bookmark (
                  <span className="text-[#E5C158] font-medium">
                    {bookmark?.label || 'Burgundy Silk Tassel'}
                  </span>
                  ) are tucked safely inside the pages. Reopen the volume right where evening left off.
                </p>

                <div className="pt-1 flex flex-wrap items-center gap-3">
                  <GoldSweepButton onClick={onReopenBook} className="px-5 py-2.5 text-xs">
                    <BookOpen className="w-4 h-4" />
                    <span>Resume at Page {resumePageNumber} →</span>
                  </GoldSweepButton>
                </div>
              </div>
            </motion.div>
          ) : (
            /* OPEN 3D HARDCOVER SPREAD */
            <motion.div
              key="open-hardcover"
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, rotateX: 8 }}
              animate={{ opacity: 1, scale: 1, rotateX: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94, rotateY: -22 }}
              transition={{ duration: prefersReducedMotion ? 0.01 : 0.38 }}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              style={{ transformStyle: 'preserve-3d' }}
              className="relative mx-auto w-full rounded-[22px] p-2.5 sm:p-3.5 shadow-[0_38px_96px_rgba(0,0,0,0.92),0_0_70px_rgba(229,193,88,0.13)] border border-[#E5C158]/42"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-[22px]"
                style={{
                  background:
                    'linear-gradient(155deg, #3D101C 0%, #240B12 48%, #140D11 100%)',
                  boxShadow:
                    'inset 0 0 0 2px rgba(229,193,88,0.22), inset 0 18px 40px rgba(255,236,184,0.08)',
                }}
              />

              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-8 left-12 right-12 h-12 rounded-full blur-2xl opacity-55"
                style={{
                  background:
                    'radial-gradient(ellipse at center, rgba(229,193,88,0.35), rgba(61,16,28,0.25), transparent 72%)',
                }}
              />

              <GoldFiligreeCorner positionClass="top-1.5 left-1.5 z-20" sizeClass="w-5 h-5" />
              <GoldFiligreeCorner positionClass="top-1.5 right-1.5 rotate-90 z-20" sizeClass="w-5 h-5" />
              <GoldFiligreeCorner positionClass="bottom-1.5 right-1.5 rotate-180 z-20" sizeClass="w-5 h-5" />
              <GoldFiligreeCorner positionClass="bottom-1.5 left-1.5 -rotate-90 z-20" sizeClass="w-5 h-5" />

              <div
                aria-hidden="true"
                style={{ width: `${leftStackWidth}px` }}
                className="hidden sm:block pointer-events-none absolute top-4 bottom-4 left-2 rounded-l bg-[repeating-linear-gradient(90deg,#DDD0B8_0px,#EFE6D5_2px,#C5B395_3px)] shadow-inner z-10"
              />
              <div
                aria-hidden="true"
                style={{ width: `${rightStackWidth}px` }}
                className="hidden sm:block pointer-events-none absolute top-4 bottom-4 right-2 rounded-r bg-[repeating-linear-gradient(90deg,#C5B395_0px,#EFE6D5_2px,#DDD0B8_3px)] shadow-inner z-10"
              />

              <div
                className="relative z-10 flex flex-col md:flex-row rounded-[12px] overflow-visible shadow-[0_14px_34px_rgba(0,0,0,0.65)]"
                style={{
                  transformStyle: 'preserve-3d',
                  transform:
                    !prefersReducedMotion && dragHint !== 0
                      ? `rotateY(${dragHint * 0.12}deg)`
                      : undefined,
                }}
              >
                <ParchmentPageLeaf
                  side="left"
                  page={leftPage}
                  bookTitle={book?.title}
                  fontSize={fontSize}
                  inkHex={inkHex}
                  highlights={highlights}
                  eraserMode={eraserMode}
                  activeHighlightColor={activeHighlightColor}
                  bookmark={bookmark}
                  viewMode={viewMode}
                  pdfDoc={pdfDoc}
                  pdfPageCacheRef={pdfPageCacheRef}
                  onSelectText={onSelectText}
                  onParagraphToggleHighlight={onParagraphToggleHighlight}
                  onDeleteHighlight={onDeleteHighlight}
                  onBookmarkTap={onBookmarkTap}
                  onTurnEdge={() => onTurnPage(-1)}
                  canTurn={canGoPrev}
                  didSelectRef={didSelectRef}
                />

                <ParchmentPageLeaf
                  side="right"
                  page={rightPage}
                  bookTitle={book?.title}
                  fontSize={fontSize}
                  inkHex={inkHex}
                  highlights={highlights}
                  eraserMode={eraserMode}
                  activeHighlightColor={activeHighlightColor}
                  bookmark={bookmark}
                  viewMode={viewMode}
                  pdfDoc={pdfDoc}
                  pdfPageCacheRef={pdfPageCacheRef}
                  onSelectText={onSelectText}
                  onParagraphToggleHighlight={onParagraphToggleHighlight}
                  onDeleteHighlight={onDeleteHighlight}
                  onBookmarkTap={onBookmarkTap}
                  onTurnEdge={() => onTurnPage(1)}
                  canTurn={canGoNext}
                  didSelectRef={didSelectRef}
                />

                <div
                  aria-hidden="true"
                  className="hidden md:block pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-12 z-20"
                  style={{
                    background:
                      'linear-gradient(90deg, transparent 0%, rgba(36,18,12,0.14) 35%, rgba(16,8,6,0.42) 50%, rgba(36,18,12,0.14) 65%, transparent 100%)',
                  }}
                />

                <AnimatePresence>
                  {flipDirection && !prefersReducedMotion && (
                    <motion.div
                      key={`flip-${flipNonce}`}
                      aria-hidden="true"
                      initial={{
                        rotateY: 0,
                        opacity: 0.96,
                      }}
                      animate={{
                        rotateY: flipDirection === 'next' ? -175 : 175,
                        opacity: [0.96, 1, 0.25],
                      }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.56, ease: [0.32, 0.08, 0.24, 1] }}
                      style={{
                        transformStyle: 'preserve-3d',
                        transformOrigin: flipDirection === 'next' ? 'left center' : 'right center',
                      }}
                      className={`hidden md:block pointer-events-none absolute top-0 bottom-0 w-1/2 z-30 rounded-[10px] border border-[#C7B390]/75 shadow-[0_24px_50px_rgba(0,0,0,0.45)] ${
                        flipDirection === 'next' ? 'right-0' : 'left-0'
                      }`}
                    >
                      <div
                        className="absolute inset-0 rounded-[10px]"
                        style={{
                          backfaceVisibility: 'hidden',
                          background:
                            'linear-gradient(110deg, #E2D3B8 0%, #F7F1E5 46%, #EADBC0 100%)',
                        }}
                      >
                        <div
                          className="absolute inset-0 opacity-45"
                          style={{
                            background:
                              'linear-gradient(90deg, transparent 20%, rgba(255,248,224,0.72) 50%, rgba(38,20,10,0.18) 95%)',
                          }}
                        />
                      </div>
                      <div
                        className="absolute inset-0 rounded-[10px]"
                        style={{
                          backfaceVisibility: 'hidden',
                          transform: 'rotateY(180deg)',
                          background:
                            'linear-gradient(90deg, #E7D9BE 0%, #F5EFE2 55%, #DFD0B4 100%)',
                        }}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
