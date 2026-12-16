import { useEffect, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

/**
 * Renders a single PDF page to a high-DPI canvas with a transparent selectable text layer
 * so readers can highlight text directly on author-uploaded or collector PDFs.
 * Results are cached per (docKey, pageNumber) for smooth 60fps page spreads.
 */
export default function PdfPageCanvas({
  pdfDoc,
  pageNumber,
  pageCacheRef,
  highlights = [],
  eraserMode = false,
  onSelectText,
  onDeleteHighlight,
}) {
  const hostRef = useRef(null);
  const [rendered, setRendered] = useState(null);
  const [renderError, setRenderError] = useState('');

  useEffect(() => {
    let cancelled = false;
    if (!pdfDoc || !pageNumber || pageNumber > pdfDoc.numPages) {
      return undefined;
    }

    const cacheKey = `${pdfDoc.fingerprints?.[0] || 'doc'}:${pageNumber}`;
    const cached = pageCacheRef?.current?.get(cacheKey);
    if (cached) {
      setRendered(cached);
      setRenderError('');
      return undefined;
    }

    (async () => {
      try {
        const page = await pdfDoc.getPage(pageNumber);
        if (cancelled) return;
        const viewport = page.getViewport({ scale: 1.55 });
        const offscreen = document.createElement('canvas');
        offscreen.width = Math.floor(viewport.width);
        offscreen.height = Math.floor(viewport.height);
        const ctx = offscreen.getContext('2d');
        await page.render({ canvasContext: ctx, viewport }).promise;
        if (cancelled) return;

        const textContent = await page.getTextContent();
        if (cancelled) return;

        const textItems = (textContent.items || [])
          .filter((item) => item.str && item.str.trim())
          .map((item, idx) => {
            const tx = pdfjsLib.Util.transform(viewport.transform, item.transform);
            const fontHeight = Math.hypot(tx[2], tx[3]) || 12;
            const leftPct = (tx[4] / viewport.width) * 100;
            const topPct = ((tx[5] - fontHeight) / viewport.height) * 100;
            const widthPct = ((item.width * viewport.scale) / viewport.width) * 100;
            return {
              id: `${pageNumber}-${idx}`,
              str: item.str,
              leftPct,
              topPct,
              widthPct,
              fontHeight,
            };
          });

        const payload = {
          dataUrl: offscreen.toDataURL('image/png'),
          width: viewport.width,
          height: viewport.height,
          textItems,
        };
        pageCacheRef?.current?.set(cacheKey, payload);
        setRendered(payload);
        setRenderError('');
      } catch (err) {
        if (!cancelled) {
          setRenderError(err?.message || 'Unable to render PDF folio page.');
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [pdfDoc, pageNumber, pageCacheRef]);

  const handleMouseUp = () => {
    if (eraserMode) return;
    const sel = window.getSelection();
    const text = sel ? sel.toString().trim() : '';
    if (text && text.length >= 2) {
      onSelectText?.(pageNumber, text);
      sel.removeAllRanges();
    }
  };

  if (!pdfDoc || pageNumber > pdfDoc.numPages) {
    return (
      <div className="h-full flex items-center justify-center text-center px-6 text-xs font-quest uppercase tracking-widest text-[#7A6247]">
        End of PDF Folio
      </div>
    );
  }

  if (renderError) {
    return (
      <div className="h-full flex items-center justify-center text-center px-6 text-xs text-[#6E1A2A]">
        {renderError}
      </div>
    );
  }

  if (!rendered) {
    return (
      <div className="h-full flex items-center justify-center text-xs font-quest uppercase tracking-widest text-[#7A6247] animate-pulse">
        Illuminating PDF Leaf {pageNumber}...
      </div>
    );
  }

  const pageHighlights = highlights.filter((h) => Number(h.pageNumber) === Number(pageNumber));

  return (
    <div
      ref={hostRef}
      onMouseUp={handleMouseUp}
      className="relative w-full h-full flex items-center justify-center select-text"
    >
      <div
        className="relative w-full max-h-full rounded shadow-[inset_0_0_24px_rgba(94,68,36,0.12)] overflow-hidden"
        style={{ aspectRatio: `${rendered.width} / ${rendered.height}` }}
      >
        <img
          src={rendered.dataUrl}
          alt={`PDF Page ${pageNumber}`}
          className="w-full h-full object-contain mix-blend-multiply pointer-events-none"
        />

        {/* Transparent Selectable Text Layer for Highlights */}
        <div className="absolute inset-0">
          {rendered.textItems.map((item) => {
            const matchedHighlight = pageHighlights.find((h) =>
              item.str.toLowerCase().includes(h.selectedText.toLowerCase().slice(0, 18)) ||
              h.selectedText.toLowerCase().includes(item.str.toLowerCase())
            );
            return (
              <span
                key={item.id}
                onClick={() => {
                  if (eraserMode && matchedHighlight) {
                    onDeleteHighlight?.(matchedHighlight.id);
                  }
                }}
                style={{
                  left: `${item.leftPct}%`,
                  top: `${item.topPct}%`,
                  minWidth: `${Math.max(2, item.widthPct)}%`,
                  fontSize: `${Math.max(8, Math.round(item.fontHeight * 0.72))}px`,
                  backgroundColor: matchedHighlight ? matchedHighlight.colorRgba : 'transparent',
                  boxShadow: matchedHighlight ? `0 0 6px ${matchedHighlight.colorRgba}` : undefined,
                }}
                className={`absolute whitespace-pre leading-none text-transparent selection:bg-[#E5C158]/40 rounded-sm ${
                  eraserMode && matchedHighlight ? 'cursor-pointer ring-1 ring-[#6E1A2A]' : ''
                }`}
              >
                {item.str}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}
