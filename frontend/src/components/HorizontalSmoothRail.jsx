import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

/**
 * Reusable horizontal smooth-scrolling rail with continuous gentle glide,
 * pause-on-hover/focus, pointer drag, and smooth step navigation buttons.
 */
export default function HorizontalSmoothRail({
  items,
  renderItem,
  reducedMotion = false,
  speedPxPerSec = 38,
  ariaLabel = 'Horizontally scrolling showcase',
  label,
}) {
  const railRef = useRef(null);
  const virtualScrollRef = useRef(0);
  const pausedRef = useRef(false);
  const dragStateRef = useRef({ active: false, startX: 0, scrollStart: 0, moved: false });
  const [isDragging, setIsDragging] = useState(false);

  const loopedItems = reducedMotion ? items : [...items, ...items];

  useEffect(() => {
    const el = railRef.current;
    if (!el || reducedMotion) return undefined;

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (!pausedRef.current && !dragStateRef.current.active) {
        const halfWidth = el.scrollWidth / 2;
        if (halfWidth > 0) {
          virtualScrollRef.current += speedPxPerSec * dt;
          if (virtualScrollRef.current >= halfWidth) {
            virtualScrollRef.current -= halfWidth;
          }
          el.scrollLeft = virtualScrollRef.current;
        }
      } else {
        virtualScrollRef.current = el.scrollLeft;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [reducedMotion, speedPxPerSec]);

  const handleScrollSync = useCallback(() => {
    const el = railRef.current;
    if (!el) return;
    if (pausedRef.current || dragStateRef.current.active) {
      virtualScrollRef.current = el.scrollLeft;
    }
  }, []);

  const stepScroll = useCallback(
    (direction) => {
      const el = railRef.current;
      if (!el) return;
      const step = Math.min(360, el.clientWidth * 0.72);
      const halfWidth = el.scrollWidth / 2;

      if (!reducedMotion && halfWidth > 0 && el.scrollLeft + direction * step < 0) {
        el.scrollLeft += halfWidth;
        virtualScrollRef.current = el.scrollLeft;
      }

      pausedRef.current = true;
      el.scrollBy({
        left: direction * step,
        behavior: reducedMotion ? 'auto' : 'smooth',
      });

      window.setTimeout(() => {
        if (railRef.current) {
          virtualScrollRef.current = railRef.current.scrollLeft;
        }
        pausedRef.current = false;
      }, 520);
    },
    [reducedMotion]
  );

  const handlePointerDown = (e) => {
    if (e.button !== 0 || !railRef.current) return;
    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      scrollStart: railRef.current.scrollLeft,
      moved: false,
    };
    setIsDragging(true);
  };

  const handlePointerMove = (e) => {
    const drag = dragStateRef.current;
    if (!drag.active || !railRef.current) return;
    const dx = e.clientX - drag.startX;
    if (Math.abs(dx) > 4) {
      drag.moved = true;
    }
    railRef.current.scrollLeft = drag.scrollStart - dx;
    virtualScrollRef.current = railRef.current.scrollLeft;
  };

  const stopDrag = () => {
    if (!dragStateRef.current.active) return;
    dragStateRef.current.active = false;
    setIsDragging(false);
    if (railRef.current) {
      virtualScrollRef.current = railRef.current.scrollLeft;
    }
  };

  return (
    <div
      className="relative space-y-4"
      onMouseEnter={() => {
        pausedRef.current = true;
      }}
      onMouseLeave={() => {
        pausedRef.current = false;
        stopDrag();
      }}
      onFocus={() => {
        pausedRef.current = true;
      }}
      onBlur={() => {
        pausedRef.current = false;
      }}
    >
      {/* Rail Header & Smooth Scroll Controls */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5 text-[11px] font-quest uppercase tracking-[0.22em] text-[#9D8EC7]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#E5C158]" />
          <span>{label || `${items.length} Highlights · Drag or Scroll`}</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => stepScroll(-1)}
            aria-label="Scroll left"
            className="flex h-9 w-9 items-center justify-center rounded-full glass-pill text-[#E5C158] hover:border-[#E5C158] hover:bg-[#3D101C]/50 transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => stepScroll(1)}
            aria-label="Scroll right"
            className="flex h-9 w-9 items-center justify-center rounded-full glass-pill text-[#E5C158] hover:border-[#E5C158] hover:bg-[#3D101C]/50 transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Smooth Horizontal Track with Soft Edge Fade */}
      <div
        ref={railRef}
        role="region"
        aria-label={ariaLabel}
        onScroll={handleScrollSync}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={stopDrag}
        onPointerCancel={stopDrag}
        className={`no-scrollbar flex gap-4 sm:gap-5 overflow-x-auto select-none py-2 px-1 ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
        style={{
          maskImage:
            'linear-gradient(to right, transparent 0%, black 3%, black 97%, transparent 100%)',
          WebkitMaskImage:
            'linear-gradient(to right, transparent 0%, black 3%, black 97%, transparent 100%)',
        }}
      >
        {loopedItems.map((item, idx) => {
          const originalIndex = idx % items.length;
          const isDuplicate = idx >= items.length;
          return (
            <div
              key={`${item.id || item.title}-${idx}`}
              aria-hidden={isDuplicate ? 'true' : undefined}
              className="w-[270px] sm:w-[310px] shrink-0"
            >
              {renderItem(item, originalIndex, isDuplicate)}
            </div>
          );
        })}
      </div>
    </div>
  );
}
