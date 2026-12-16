import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import api from '../services/api';
import { useAuth } from '../context/useAuth';
import { useReadingFlow } from '../context/useReadingFlow';
import { AMBIENCE_ITEMS, buildAmbienceSelectionPayload } from '../data/ambienceCatalog';
import { useContinuousAmbienceAudio } from '../hooks/useAmbienceAudio';
import { useSanctuarySoundEffects } from '../hooks/useSanctuarySoundEffects';
import MyCornerProfile from './MyCornerProfile';
import SparkleBackground from './SparkleBackground';
import AmbienceAudioController from './sanctuary/AmbienceAudioController';
import AmbienceBackdropStage from './sanctuary/AmbienceBackdropStage';
import Book3DReader from './sanctuary/Book3DReader';
import BookmarkStudioPopover from './sanctuary/BookmarkStudioPopover';
import HighlighterPenStand, { PenStudioDrawer } from './sanctuary/HighlighterPenStand';
import PastedStickyNote from './sanctuary/PastedStickyNote';
import ReaderFooterBar from './sanctuary/ReaderFooterBar';
import ReaderHeaderBar from './sanctuary/ReaderHeaderBar';
import ReaderUtilityDock from './sanctuary/ReaderUtilityDock';
import {
  HIGHLIGHTER_COLORS,
  STICKY_NOTE_COLORS,
  TEXT_INK_COLORS,
  buildSanctuaryBookPages,
} from './sanctuary/sanctuaryConstants';
import StickyNotePadStudio from './sanctuary/StickyNotePadStudio';
import TocDrawer from './sanctuary/TocDrawer';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

const LOCAL_STORAGE_PREFIX = 'wanderlit.sanctuary.v1';

function readLocalSanctuary(bookId) {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(`${LOCAL_STORAGE_PREFIX}:${bookId}`);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeLocalSanctuary(bookId, payload) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(`${LOCAL_STORAGE_PREFIX}:${bookId}`, JSON.stringify(payload));
  } catch {
    // ignore storage quota errors
  }
}

export default function BookReadingSanctuaryPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const prefersReducedMotion = useReducedMotion();
  const { user } = useAuth();
  const {
    selectedBook: contextBook,
    selectedAmbience: contextAmbience,
    selectBook,
    selectAmbience,
  } = useReadingFlow();

  const deskRootRef = useRef(null);
  const pdfPageCacheRef = useRef(new Map());

  const stateBook = location.state?.book || null;
  const stateAmbience = location.state?.ambience || null;
  const queryBookId = searchParams.get('bookId');
  const queryAmbienceId = searchParams.get('ambience');

  const resolvedAmbienceMeta =
    AMBIENCE_ITEMS.find(
      (item) => item.id === (stateAmbience?.id || queryAmbienceId || contextAmbience?.id)
    ) || AMBIENCE_ITEMS[6]; // Default to Rain on Windowpane if unset

  const activeAmbience =
    stateAmbience || contextAmbience || buildAmbienceSelectionPayload(resolvedAmbienceMeta, 75);

  const activeBook = useMemo(() => {
    const fallback = {
      id: Number(queryBookId) || 1,
      bookId: Number(queryBookId) || 1,
      title: 'The Lost Realm',
      authorName: 'Meera Venkat',
      realm: 'Fantasy',
      worldSlug: 'fantasy',
      rack: 1,
      shelf: 'High Fantasy',
      shelfTag: 'Rack 1 - Shelf 1',
      totalChapters: 6,
      samplePassage:
        '"Every star we name is a lantern lent to strangers walking the dark centuries after us," she whispered, tracing the gilded meridian across the vellum.',
    };
    return stateBook || contextBook || fallback;
  }, [stateBook, contextBook, queryBookId]);

  const numericBookId = Number(activeBook.bookId || activeBook.id || 1);

  useEffect(() => {
    if (stateBook) selectBook(stateBook);
    if (stateAmbience) selectAmbience(stateAmbience);
  }, [stateBook, stateAmbience, selectBook, selectAmbience]);

  // Continuous soundscape + Mute + Procedural Foley engine
  const { volume, setVolume, isMuted, setIsMuted } = useContinuousAmbienceAudio(
    activeAmbience.id,
    activeAmbience.volume ?? 75,
    activeAmbience.mixId ?? null,
    activeAmbience.mixVolume ?? 45
  );
  const [foleyEnabled, setFoleyEnabled] = useState(true);
  const foley = useSanctuarySoundEffects(foleyEnabled && !isMuted, volume);

  // Backend / Local persisted Sanctuary State
  const [backendSanctuary, setBackendSanctuary] = useState(null);
  const [highlights, setHighlights] = useState(() => readLocalSanctuary(numericBookId)?.highlights || []);
  const [bookmark, setBookmark] = useState(() => readLocalSanctuary(numericBookId)?.bookmark || null);
  const [stickyNotes, setStickyNotes] = useState(() => readLocalSanctuary(numericBookId)?.stickyNotes || []);
  const [isClosed, setIsClosed] = useState(() => Boolean(readLocalSanctuary(numericBookId)?.bookmark?.closed));

  // Reading typography & desk controls
  const [penPopoverOpen, setPenPopoverOpen] = useState(false);
  const [activeColorKey, setActiveColorKey] = useState(HIGHLIGHTER_COLORS[0].key);
  const [eraserMode, setEraserMode] = useState(false);
  const [fontSize, setFontSize] = useState(17);
  const [inkColorKey, setInkColorKey] = useState(TEXT_INK_COLORS[0].key);
  const [zoomPct, setZoomPct] = useState(100);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Right dock panel & profile drawer
  const [activeDockPanel, setActiveDockPanel] = useState(null); // 'bookmark' | 'toc' | 'sound' | 'notes' | null
  const [profileOpen, setProfileOpen] = useState(false);

  // 3D Page turn state & PDF state
  const [currentPage, setCurrentPage] = useState(() => {
    const stored = readLocalSanctuary(numericBookId);
    return stored?.bookmark?.pageNumber || stored?.lastPage || 1;
  });
  const [flipDirection, setFlipDirection] = useState(null);
  const [flipNonce, setFlipNonce] = useState(0);
  const [viewMode, setViewMode] = useState('prose'); // 'prose' | 'pdf'
  const [pdfDoc, setPdfDoc] = useState(null);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
  }, []);

  useEffect(() => {
    if (!toastMsg) return undefined;
    const t = setTimeout(() => setToastMsg(''), 2600);
    return () => clearTimeout(t);
  }, [toastMsg]);

  // Load book sanctuary state from Spring Boot REST API
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await api.get(`/reader/books/${numericBookId}/sanctuary`);
        if (!active || !res?.data) return;
        const data = res.data;
        setBackendSanctuary(data);
        if (Array.isArray(data.highlights)) setHighlights(data.highlights);
        if (Array.isArray(data.stickyNotes)) setStickyNotes(data.stickyNotes);
        if (data.bookmark) {
          setBookmark(data.bookmark);
          setCurrentPage(data.bookmark.pageNumber || 1);
          setIsClosed(Boolean(data.bookmark.closed));
        }
      } catch {
        // Offline / fallback book ID gracefully uses localStorage state
      }
    })();
    return () => {
      active = false;
    };
  }, [numericBookId]);

  // Mirror sanctuary state to localStorage for instant resume
  useEffect(() => {
    writeLocalSanctuary(numericBookId, {
      highlights,
      bookmark,
      stickyNotes,
      lastPage: currentPage,
    });
  }, [numericBookId, highlights, bookmark, stickyNotes, currentPage]);

  // Build book chapters & pages
  const structuredBook = useMemo(
    () => buildSanctuaryBookPages(activeBook, backendSanctuary),
    [activeBook, backendSanctuary]
  );

  const totalPages =
    viewMode === 'pdf' && pdfDoc ? pdfDoc.numPages : structuredBook.totalPages;

  const activeChapter = useMemo(() => {
    const found = structuredBook.chapters.find(
      (ch) => currentPage >= ch.startPage && currentPage <= ch.endPage
    );
    return found || structuredBook.chapters[0];
  }, [structuredBook.chapters, currentPage]);

  const activeInkHex =
    TEXT_INK_COLORS.find((i) => i.key === inkColorKey)?.hex || TEXT_INK_COLORS[0].hex;
  const activeHighlightPalette =
    HIGHLIGHTER_COLORS.find((c) => c.key === activeColorKey) || HIGHLIGHTER_COLORS[0];
  const activeHighlightColor = eraserMode ? null : activeHighlightPalette.hex;

  // Load backend/book PDF when user switches to PDF Folio mode
  const loadBackendPdfIfNeeded = useCallback(async () => {
    if (pdfDoc || pdfLoading) return;
    setPdfLoading(true);
    try {
      const pdfUrl =
        activeBook.pdfUrl ||
        backendSanctuary?.pdfDownloadUrl ||
        `/reader/books/${numericBookId}/download`;
      const normalized = pdfUrl.startsWith('/api/') ? pdfUrl.replace(/^\/api/, '') : pdfUrl;
      const res = await api.get(normalized, { responseType: 'arraybuffer' });
      const loadingTask = pdfjsLib.getDocument({ data: res.data });
      const loaded = await loadingTask.promise;
      pdfPageCacheRef.current.clear();
      setPdfDoc(loaded);
      setCurrentPage(1);
    } catch {
      showToast('PDF folio unavailable for this volume; showing hardcover prose.');
      setViewMode('prose');
    } finally {
      setPdfLoading(false);
    }
  }, [pdfDoc, pdfLoading, activeBook, backendSanctuary, numericBookId, showToast]);

  const handleChangeViewMode = (mode) => {
    setViewMode(mode);
    if (mode === 'pdf') {
      loadBackendPdfIfNeeded();
    }
  };

  const handleUploadLocalPdf = async (file) => {
    setPdfLoading(true);
    try {
      const buf = await file.arrayBuffer();
      const loadingTask = pdfjsLib.getDocument({ data: buf });
      const loaded = await loadingTask.promise;
      pdfPageCacheRef.current.clear();
      setPdfDoc(loaded);
      setViewMode('pdf');
      setCurrentPage(1);
      setIsClosed(false);
      foley.playPageTurn();
      showToast(`Loaded "${file.name}" (${loaded.numPages} pages) into 3D binding.`);
    } catch {
      showToast('Could not parse that PDF manuscript.');
    } finally {
      setPdfLoading(false);
    }
  };

  // Page turning with 3D animation + foley + progress sync
  const persistReadingProgress = useCallback(
    (pageNum) => {
      const pct = Math.max(
        5,
        Math.min(100, Math.round((pageNum / Math.max(1, totalPages)) * 100))
      );
      const chapNum =
        structuredBook.chapters.find(
          (ch) => pageNum >= ch.startPage && pageNum <= ch.endPage
        )?.chapterNumber || 1;
      api
        .post(`/reader/stories/${numericBookId}/progress`, {
          progressPercent: pct,
          currentChapter: chapNum,
          addHours: 0.05,
        })
        .catch(() => {});
    },
    [numericBookId, totalPages, structuredBook.chapters]
  );

  const handleTurnPage = useCallback(
    (delta) => {
      if (isClosed) return;
      const baseOdd = currentPage % 2 === 1 ? currentPage : Math.max(1, currentPage - 1);
      const nextOdd = Math.max(1, Math.min(totalPages, baseOdd + delta * 2));
      if (nextOdd === baseOdd && delta !== 0) return;

      setFlipDirection(delta > 0 ? 'next' : 'prev');
      setFlipNonce((n) => n + 1);
      foley.playPageTurn();
      setCurrentPage(nextOdd);
      persistReadingProgress(nextOdd);

      setTimeout(() => {
        setFlipDirection(null);
      }, 560);
    },
    [isClosed, currentPage, totalPages, foley, persistReadingProgress]
  );

  const handleJumpToPage = useCallback(
    (pageNumber) => {
      const target = Math.max(1, Math.min(totalPages, Number(pageNumber) || 1));
      const aligned = target % 2 === 1 ? target : Math.max(1, target - 1);
      if (aligned !== currentPage) {
        setFlipDirection(aligned > currentPage ? 'next' : 'prev');
        setFlipNonce((n) => n + 1);
        foley.playPageTurn();
        setTimeout(() => setFlipDirection(null), 560);
      }
      setIsClosed(false);
      setCurrentPage(aligned);
      persistReadingProgress(target);
    },
    [totalPages, currentPage, foley, persistReadingProgress]
  );

  // Keyboard ArrowLeft / ArrowRight & Escape support
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.target.closest('input, textarea, select')) return;
      if (e.key === 'ArrowRight') {
        handleTurnPage(1);
      } else if (e.key === 'ArrowLeft') {
        handleTurnPage(-1);
      } else if (e.key === 'Escape') {
        setPenPopoverOpen(false);
        setActiveDockPanel(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleTurnPage]);

  // Fullscreen listener
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const handleToggleFullscreen = () => {
    if (!document.fullscreenElement) {
      deskRootRef.current?.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  // Highlight CRUD
  const handleSelectTextForHighlight = async (pageNumber, selectedText) => {
    foley.playHighlighterStroke();
    const optimistic = {
      id: `local-hl-${Date.now()}`,
      bookId: numericBookId,
      pageNumber,
      selectedText,
      colorKey: activeHighlightPalette.key,
      colorRgba: activeHighlightPalette.rgba,
      createdAt: new Date().toISOString(),
    };
    setHighlights((prev) => [...prev, optimistic]);
    showToast(`Highlighted on Page ${pageNumber} (${activeHighlightPalette.label})`);

    try {
      const res = await api.post(`/reader/books/${numericBookId}/highlights`, {
        pageNumber,
        selectedText,
        colorKey: activeHighlightPalette.key,
        colorRgba: activeHighlightPalette.rgba,
      });
      if (res?.data?.id) {
        setHighlights((prev) =>
          prev.map((h) => (h.id === optimistic.id ? res.data : h))
        );
      }
    } catch {
      // localStorage already preserved
    }
  };

  const handleDeleteHighlight = async (highlightId) => {
    foley.playHighlighterStroke();
    setHighlights((prev) => prev.filter((h) => h.id !== highlightId));
    showToast('Highlight erased.');
    if (typeof highlightId === 'number') {
      api.delete(`/reader/books/${numericBookId}/highlights/${highlightId}`).catch(() => {});
    }
  };

  const handleParagraphToggleHighlight = async (pageNumber, paragraphText) => {
    const clean = (paragraphText || '').replace(/\s+/g, ' ').trim();
    if (!clean) return;
    const lower = clean.toLowerCase();

    const matchingFull = highlights.find(
      (h) =>
        Number(h.pageNumber) === Number(pageNumber) &&
        (h.selectedText || '').replace(/\s+/g, ' ').trim().toLowerCase() === lower
    );

    if (eraserMode) {
      const anyInside =
        matchingFull ||
        highlights.find(
          (h) =>
            Number(h.pageNumber) === Number(pageNumber) &&
            lower.includes((h.selectedText || '').replace(/\s+/g, ' ').trim().toLowerCase())
        );
      if (anyInside) {
        await handleDeleteHighlight(anyInside.id);
      }
      return;
    }

    if (matchingFull) {
      await handleDeleteHighlight(matchingFull.id);
      return;
    }

    await handleSelectTextForHighlight(pageNumber, clean);
  };

  // Bookmark save & Close / Reopen volume
  const handleSaveBookmark = async (payload) => {
    foley.playBookmarkSilk();
    const nextBookmark = {
      bookId: numericBookId,
      pageNumber: payload.pageNumber,
      presetId: payload.presetId,
      shape: payload.shape,
      label: payload.label,
      customImageData: payload.customImageData,
      closed: Boolean(payload.closed ?? isClosed),
      updatedAt: new Date().toISOString(),
    };
    setBookmark(nextBookmark);
    showToast(`Bookmark tucked into Page ${payload.pageNumber}`);
    try {
      const res = await api.put(`/reader/books/${numericBookId}/bookmark`, nextBookmark);
      if (res?.data) setBookmark(res.data);
    } catch {
      // preserved locally
    }
  };

  const handleToggleCloseBook = async () => {
    const nextClosed = !isClosed;
    if (nextClosed) {
      foley.playBookClose();
      setActiveDockPanel(null);
      setPenPopoverOpen(false);
    } else {
      foley.playPageTurn();
    }
    setIsClosed(nextClosed);
    const updated = {
      bookId: numericBookId,
      pageNumber: bookmark?.pageNumber || currentPage,
      presetId: bookmark?.presetId || 'burgundy-silk',
      shape: bookmark?.shape || 'ribbon',
      label: bookmark?.label || 'Burgundy Silk Tassel',
      customImageData: bookmark?.customImageData || null,
      closed: nextClosed,
    };
    setBookmark(updated);
    api.put(`/reader/books/${numericBookId}/bookmark`, updated).catch(() => {});
  };

  const handleCloseBookAndReturn = () => {
    if (!isClosed) {
      foley.playBookClose();
      const updated = {
        bookId: numericBookId,
        pageNumber: bookmark?.pageNumber || currentPage,
        presetId: bookmark?.presetId || 'burgundy-silk',
        shape: bookmark?.shape || 'ribbon',
        label: bookmark?.label || 'Burgundy Silk Tassel',
        customImageData: bookmark?.customImageData || null,
        closed: true,
      };
      writeLocalSanctuary(numericBookId, {
        highlights,
        bookmark: updated,
        stickyNotes,
        lastPage: currentPage,
      });
      api.put(`/reader/books/${numericBookId}/bookmark`, updated).catch(() => {});
    }
    navigate(`/explore/world/${encodeURIComponent(activeBook.worldSlug || 'fantasy')}`);
  };

  // Sticky notes CRUD + Paper Tear
  const handleTearAndPasteNote = async (sheetPayload) => {
    foley.playPaperTear();
    const offsetIndex = stickyNotes.length % 5;
    const optimistic = {
      id: `local-sn-${Date.now()}`,
      bookId: numericBookId,
      pageNumber: sheetPayload.pageNumber,
      sheetPageIndex: sheetPayload.sheetPageIndex,
      content: sheetPayload.content,
      pageColor: sheetPayload.pageColor,
      textColor: sheetPayload.textColor,
      fontStyle: sheetPayload.fontStyle,
      fontSize: sheetPayload.fontSize,
      posX: 66 - offsetIndex * 3,
      posY: 18 + offsetIndex * 7,
    };
    setStickyNotes((prev) => [...prev, optimistic]);
    setActiveDockPanel(null);
    showToast('Sticky note torn & pinned to your desk. Drag anywhere!');

    try {
      const res = await api.post(`/reader/books/${numericBookId}/sticky-notes`, {
        ...sheetPayload,
        posX: optimistic.posX,
        posY: optimistic.posY,
      });
      if (res?.data?.id) {
        setStickyNotes((prev) =>
          prev.map((n) => (n.id === optimistic.id ? res.data : n))
        );
      }
    } catch {
      // preserved locally
    }
  };

  const handleUpdateStickyPosition = (noteId, posX, posY) => {
    setStickyNotes((prev) =>
      prev.map((n) => (n.id === noteId ? { ...n, posX, posY } : n))
    );
    if (typeof noteId === 'number') {
      api
        .patch(`/reader/books/${numericBookId}/sticky-notes/${noteId}`, { posX, posY })
        .catch(() => {});
    }
  };

  const handleEditStickyNote = (noteId, content) => {
    setStickyNotes((prev) =>
      prev.map((n) => (n.id === noteId ? { ...n, content } : n))
    );
    showToast('Sticky note updated.');
    if (typeof noteId === 'number') {
      api
        .patch(`/reader/books/${numericBookId}/sticky-notes/${noteId}`, { content })
        .catch(() => {});
    }
  };

  const handleReplaceStickyNote = (note) => {
    foley.playPaperTear();
    const nextColorIdx =
      (STICKY_NOTE_COLORS.findIndex((c) => c.id === note.pageColor) + 1) %
      STICKY_NOTE_COLORS.length;
    const nextColor = STICKY_NOTE_COLORS[nextColorIdx].id;
    setStickyNotes((prev) =>
      prev.map((n) => (n.id === note.id ? { ...n, pageColor: nextColor } : n))
    );
    showToast(`Swapped sheet to ${STICKY_NOTE_COLORS[nextColorIdx].label}.`);
    if (typeof note.id === 'number') {
      api
        .patch(`/reader/books/${numericBookId}/sticky-notes/${note.id}`, {
          pageColor: nextColor,
        })
        .catch(() => {});
    }
  };

  const handleDeleteStickyNote = (noteId) => {
    foley.playPaperTear();
    setStickyNotes((prev) => prev.filter((n) => n.id !== noteId));
    showToast('Sticky note removed.');
    if (typeof noteId === 'number') {
      api.delete(`/reader/books/${numericBookId}/sticky-notes/${noteId}`).catch(() => {});
    }
  };

  const openAmbiencePicker = () => {
    navigate(
      `/ambience?bookId=${encodeURIComponent(String(numericBookId))}&world=${encodeURIComponent(
        activeBook.worldSlug || 'fantasy'
      )}`,
      { state: { book: activeBook } }
    );
  };

  return (
    <div
      ref={deskRootRef}
      className="relative min-h-screen w-full overflow-x-hidden bg-[#140F12] text-[#F5EFE2] font-body flex flex-col"
    >
      {/* Full-Bleed Live Ambience Video / Procedural Canvas Scene + Continuous <audio loop> */}
      <AmbienceBackdropStage
        ambience={activeAmbience}
        volume={volume}
        isMuted={isMuted}
      />

      <SparkleBackground />

      {/* Zone A: Top Frosted Glass Reader Header */}
      <ReaderHeaderBar
        bookTitle={structuredBook.title}
        chapterLabel={activeChapter?.title || 'Chapter 1'}
        authorName={structuredBook.authorName}
        coverGradient={activeBook.coverGradient}
        accentColor={activeBook.accentColor || '#E5C158'}
        ambienceName={activeAmbience.name}
        isAmbienceMuted={isMuted}
        displayName={user?.fullName || 'Wanderer'}
        isClosed={isClosed}
        onOpenAmbienceControls={() => {
          setPenPopoverOpen(false);
          setActiveDockPanel((prev) => (prev === 'sound' ? null : 'sound'));
        }}
        onChangeAmbience={openAmbiencePicker}
        onToggleProfile={() => setProfileOpen(true)}
        onCloseBookAndReturn={handleCloseBookAndReturn}
      />

      {/* Middle 3-Column Sanctuary Desk Workspace: Left Pen Stand | Centered 3D Book | Right Utility Dock */}
      <main className="relative z-10 flex-1 w-full max-w-[1440px] mx-auto px-3 sm:px-6 py-3 flex flex-col lg:flex-row items-center justify-between gap-4 lg:gap-6">
        {/* Zone B: Left Desk — Brass & Gold Highlighter Pen Stand */}
        <HighlighterPenStand
          isOpen={penPopoverOpen}
          onToggleOpen={() => {
            setActiveDockPanel(null);
            setPenPopoverOpen((p) => !p);
          }}
          activeColorKey={activeColorKey}
          onSelectColorKey={(key) => {
            setActiveColorKey(key);
            setEraserMode(false);
            foley.playPenPick();
          }}
          eraserMode={eraserMode}
          onSelectEraser={() => {
            setEraserMode((prev) => !prev);
            foley.playPenPick();
          }}
          fontSize={fontSize}
          onChangeFontSize={setFontSize}
          inkColorKey={inkColorKey}
          onSelectInkColorKey={setInkColorKey}
          highlightCount={highlights.length}
        />

        {/* Zone C: Center Stage — Unobstructed 3D Open Hardcover Book & PDF Engine */}
        <Book3DReader
          book={activeBook}
          chapters={structuredBook.chapters}
          pages={structuredBook.pages}
          currentPage={currentPage}
          totalPages={totalPages}
          fontSize={fontSize}
          inkHex={activeInkHex}
          zoomPct={zoomPct}
          highlights={highlights}
          eraserMode={eraserMode}
          activeHighlightColor={activeHighlightColor}
          bookmark={bookmark}
          isClosed={isClosed}
          viewMode={viewMode}
          pdfDoc={pdfDoc}
          pdfLoading={pdfLoading}
          pdfPageCacheRef={pdfPageCacheRef}
          flipDirection={flipDirection}
          flipNonce={flipNonce}
          onChangeViewMode={handleChangeViewMode}
          onUploadLocalPdf={handleUploadLocalPdf}
          onTurnPage={handleTurnPage}
          onSelectText={handleSelectTextForHighlight}
          onParagraphToggleHighlight={handleParagraphToggleHighlight}
          onDeleteHighlight={handleDeleteHighlight}
          onBookmarkTap={() => {
            foley.playBookmarkSilk();
            setPenPopoverOpen(false);
            setActiveDockPanel('bookmark');
          }}
          onReopenBook={handleToggleCloseBook}
        />

        {/* Zone D: Right Floating Utility Dock */}
        <ReaderUtilityDock
          activePanel={activeDockPanel}
          onSelectPanel={(panel) => {
            setPenPopoverOpen(false);
            setActiveDockPanel(panel);
          }}
          hasBookmark={Boolean(bookmark)}
          bookmarkPage={bookmark?.pageNumber}
          stickyNotesCount={stickyNotes.length}
          isSoundMuted={isMuted}
          isClosed={isClosed}
          onCloseBookToggle={handleToggleCloseBook}
        />
      </main>

      {/* Side-Anchored Overlay Container (Drawers never cover both book pages at once) */}
      <AnimatePresence>
        {(penPopoverOpen || activeDockPanel) && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0.01 : 0.18 }}
            onClick={() => {
              setPenPopoverOpen(false);
              setActiveDockPanel(null);
            }}
            className={`fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex pt-20 pb-20 px-4 sm:px-6 ${
              penPopoverOpen ? 'justify-start' : 'justify-end'
            }`}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex h-full items-start"
            >
              {penPopoverOpen && (
                <PenStudioDrawer
                  activeColorKey={activeColorKey}
                  onSelectColorKey={(key) => {
                    setActiveColorKey(key);
                    setEraserMode(false);
                    foley.playPenPick();
                  }}
                  eraserMode={eraserMode}
                  onSelectEraser={() => {
                    setEraserMode((prev) => !prev);
                    foley.playPenPick();
                  }}
                  fontSize={fontSize}
                  onChangeFontSize={setFontSize}
                  inkColorKey={inkColorKey}
                  onSelectInkColorKey={setInkColorKey}
                  highlightCount={highlights.length}
                  onClose={() => setPenPopoverOpen(false)}
                />
              )}
              {activeDockPanel === 'bookmark' && (
                <BookmarkStudioPopover
                  currentPage={currentPage}
                  bookmark={bookmark}
                  onSaveBookmark={handleSaveBookmark}
                  onClose={() => setActiveDockPanel(null)}
                />
              )}
              {activeDockPanel === 'toc' && (
                <TocDrawer
                  chapters={structuredBook.chapters}
                  currentPage={currentPage}
                  totalPages={totalPages}
                  highlights={highlights}
                  onJumpToPage={handleJumpToPage}
                  onClose={() => setActiveDockPanel(null)}
                />
              )}
              {activeDockPanel === 'sound' && (
                <AmbienceAudioController
                  ambienceName={activeAmbience.name}
                  ambienceTag={activeAmbience.tag}
                  volume={volume}
                  isMuted={isMuted}
                  foleyEnabled={foleyEnabled}
                  onChangeVolume={(val) => {
                    setVolume(val);
                    if (isMuted && val > 0) setIsMuted(false);
                  }}
                  onToggleMuted={() => setIsMuted((m) => !m)}
                  onToggleFoley={() => setFoleyEnabled((f) => !f)}
                  onSwitchScene={openAmbiencePicker}
                  onClose={() => setActiveDockPanel(null)}
                />
              )}
              {activeDockPanel === 'notes' && (
                <StickyNotePadStudio
                  currentPage={currentPage}
                  onTearAndPaste={handleTearAndPasteNote}
                  onClose={() => setActiveDockPanel(null)}
                />
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Pinned & Draggable Torn-Paper Sticky Notes Across Sanctuary Screen */}
      <AnimatePresence>
        {stickyNotes.map((note) => (
          <PastedStickyNote
            key={note.id}
            note={note}
            dragConstraintsRef={deskRootRef}
            onUpdatePosition={handleUpdateStickyPosition}
            onEditNote={handleEditStickyNote}
            onReplaceNote={handleReplaceStickyNote}
            onDeleteNote={handleDeleteStickyNote}
          />
        ))}
      </AnimatePresence>

      {/* Bottom Reader Progress & Viewport Footer Bar */}
      <ReaderFooterBar
        bookTitle={structuredBook.title}
        chapterNumber={activeChapter?.chapterNumber || 1}
        currentPage={currentPage}
        totalPages={totalPages}
        zoomPct={zoomPct}
        isFullscreen={isFullscreen}
        isClosed={isClosed}
        onScrubPage={handleJumpToPage}
        onTurnPage={handleTurnPage}
        onChangeZoom={setZoomPct}
        onToggleFullscreen={handleToggleFullscreen}
      />

      {/* Subtle Sanctuary Feedback Toast */}
      <AnimatePresence>
        {toastMsg && (
          <motion.div
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
            className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 rounded-full border border-[#E5C158]/45 bg-[#141015]/95 backdrop-blur-xl px-4 py-1.5 font-quest text-[11px] tracking-wide text-[#F2D675] shadow-[0_14px_34px_rgba(0,0,0,0.8)]"
          >
            {toastMsg}
          </motion.div>
        )}
      </AnimatePresence>

      {/* My Corner Profile Drawer */}
      <MyCornerProfile
        isOpen={profileOpen}
        onClose={() => setProfileOpen(false)}
        profile={user}
      />
    </div>
  );
}
