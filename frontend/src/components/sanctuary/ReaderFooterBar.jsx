import { ChevronLeft, ChevronRight, Maximize2, Minimize2, ZoomIn, ZoomOut } from 'lucide-react';

export default function ReaderFooterBar({
  bookTitle,
  chapterNumber,
  currentPage,
  totalPages,
  zoomPct,
  isFullscreen,
  isClosed,
  onScrubPage,
  onTurnPage,
  onChangeZoom,
  onToggleFullscreen,
}) {
  return (
    <footer className="relative z-30 px-3 sm:px-6 pb-3 pt-1">
      <div className="mx-auto max-w-[1440px] rounded-2xl border border-[#E5C158]/28 bg-[#141015]/86 backdrop-blur-xl px-4 sm:px-6 py-2.5 flex flex-col md:flex-row items-center justify-between gap-3 shadow-[0_-10px_36px_rgba(0,0,0,0.62)]">
        {/* Left: Book Name • Chap X */}
        <div className="flex items-center gap-2 min-w-0 w-full md:w-auto justify-center md:justify-start">
          <span className="h-2 w-2 rounded-full bg-[#E5C158] shrink-0" />
          <span className="font-display text-sm sm:text-base font-semibold text-[#F5EFE2] truncate max-w-[200px]">
            {bookTitle}
          </span>
          <span className="font-quest text-[10px] uppercase tracking-[0.2em] text-[#E5C158] shrink-0">
            • Chap {chapterNumber}
          </span>
        </div>

        {/* Center: Champagne-Gold Page Scrubber Slider */}
        <div className="flex items-center gap-3 w-full md:max-w-md flex-1">
          <button
            type="button"
            disabled={isClosed || currentPage <= 1}
            onClick={() => onTurnPage(-1)}
            aria-label="Previous page spread"
            className="h-7 w-7 rounded-full border border-[#E5C158]/35 inline-flex items-center justify-center text-[#E5C158] hover:border-[#E5C158] disabled:opacity-35 cursor-pointer shrink-0"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>

          <div className="flex-1 flex flex-col gap-0.5">
            <input
              type="range"
              min={1}
              max={Math.max(1, totalPages)}
              value={Math.min(currentPage, Math.max(1, totalPages))}
              disabled={isClosed}
              onChange={(e) => onScrubPage(Number(e.target.value))}
              aria-label="Scrub book page"
              className="w-full accent-[#E5C158] cursor-pointer disabled:opacity-45"
            />
          </div>

          <button
            type="button"
            disabled={isClosed || currentPage + 1 >= totalPages}
            onClick={() => onTurnPage(1)}
            aria-label="Next page spread"
            className="h-7 w-7 rounded-full border border-[#E5C158]/35 inline-flex items-center justify-center text-[#E5C158] hover:border-[#E5C158] disabled:opacity-35 cursor-pointer shrink-0"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>

          <span className="font-quest text-[10px] uppercase tracking-wider text-[#F2D675] shrink-0 min-w-[105px] text-right">
            Page {currentPage} / {totalPages} Pages
          </span>
        </div>

        {/* Right: Zoom Controls + Full Screen / Minimize */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="inline-flex items-center rounded-full border border-[#E5C158]/28 bg-[#0B0A0C]/75 px-2 py-1 gap-1.5">
            <button
              type="button"
              onClick={() => onChangeZoom(Math.max(80, zoomPct - 10))}
              disabled={zoomPct <= 80}
              aria-label="Zoom out"
              className="text-[#E5C158] hover:text-[#F5EFE2] disabled:opacity-35 cursor-pointer"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onChangeZoom(100)}
              className="font-quest text-[10px] uppercase tracking-wider text-[#F5EFE2] min-w-[38px] text-center cursor-pointer"
              title="Reset zoom to 100%"
            >
              {zoomPct}%
            </button>
            <button
              type="button"
              onClick={() => onChangeZoom(Math.min(125, zoomPct + 10))}
              disabled={zoomPct >= 125}
              aria-label="Zoom in"
              className="text-[#E5C158] hover:text-[#F5EFE2] disabled:opacity-35 cursor-pointer"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={onToggleFullscreen}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E5C158]/35 bg-[#0B0A0C]/75 px-3 py-1.5 font-quest text-[10px] uppercase tracking-wider text-[#E5C158] hover:border-[#E5C158] cursor-pointer"
          >
            {isFullscreen ? (
              <>
                <Minimize2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Minimize</span>
              </>
            ) : (
              <>
                <Maximize2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Full Screen</span>
              </>
            )}
          </button>
        </div>
      </div>
    </footer>
  );
}
