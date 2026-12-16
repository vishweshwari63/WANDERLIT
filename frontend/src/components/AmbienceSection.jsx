import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Clock,
  Layers,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/useAuth';
import { useReadingFlow } from '../context/useReadingFlow';
import { useTheme } from '../context/useTheme';
import { AMBIENCE_ITEMS, buildAmbienceSelectionPayload } from '../data/ambienceCatalog';
import { useAmbienceAudio } from '../hooks/useAmbienceAudio';
import GoldFiligreeCorner from './GoldFiligreeCorner';
import MyCornerProfile from './MyCornerProfile';
import { GoldSweepButton, ImmersiveReaderModal, ReaderTopBar } from './ReaderPrimitives';
import SparkleBackground from './SparkleBackground';

function formatSessionTimer(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function AmbienceSection({
  isDark = true,
  reducedMotion: propReducedMotion,
  selectedBook = null,
  onChangeBook = null,
  onEnterReading = null,
}) {
  const hookReducedMotion = useReducedMotion();
  const reducedMotion = propReducedMotion ?? hookReducedMotion;
  const scrollerRef = useRef(null);
  const [mixMenuOpen, setMixMenuOpen] = useState(false);

  const {
    activeId,
    mixId,
    isPlaying,
    volume,
    mixVolume,
    muted,
    elapsedSeconds,
    setVolume,
    setMixVolume,
    toggleMute,
    selectAndPlay,
    togglePlayPause,
    toggleMixLayer,
    resetTimer,
  } = useAmbienceAudio('moonlight');

  const activeAmbience = AMBIENCE_ITEMS.find((item) => item.id === activeId) || AMBIENCE_ITEMS[0];
  const mixAmbience = mixId ? AMBIENCE_ITEMS.find((item) => item.id === mixId) : null;

  const handleEnterWithAmbience = (item = activeAmbience) => {
    if (!onEnterReading) return;
    onEnterReading(buildAmbienceSelectionPayload(item, volume, mixId, mixVolume));
  };

  const scrollShelf = (direction) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * 330, behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  const glassSurface = isDark
    ? 'bg-[#141015]/80 border-[#E5C158]/28 text-[#F5F2EB]'
    : 'bg-[#FFFBF1]/90 border-[#B98E28]/35 text-[#1F1712]';
  const subText = isDark ? 'text-[#9D8EC7]' : 'text-[#6A5A7E]';
  const edgeFade = isDark ? 'from-[#0B0A0C]' : 'from-[#F6EEDD]';

  return (
    <section
      id="reading-ambience"
      aria-label="Reading Ambience Showcase"
      className="relative py-6 space-y-6"
    >
      {/* Subtle radial dark burgundy & champagne glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-x-6 -inset-y-4 rounded-3xl opacity-70"
        style={{
          background: isDark
            ? 'radial-gradient(circle at 50% 45%, rgba(61, 16, 28, 0.36) 0%, rgba(229, 193, 88, 0.06) 45%, transparent 76%)'
            : 'radial-gradient(circle at 50% 45%, rgba(229, 193, 88, 0.14) 0%, transparent 72%)',
        }}
      />

      {/* Section Header */}
      <div className="relative z-10 flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 font-logo text-[11px] uppercase tracking-[0.26em] text-[#E5C158]">
            <Sparkles className="w-3.5 h-3.5" />
            WANDERLIT · Reading Ambience
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight">
            Craft Your Sanctuary <span className="italic text-[#E5C158]">Atmosphere</span>
          </h2>
          <p className={`text-xs sm:text-sm max-w-2xl ${subText}`}>
            Pair your reading session with synchronized visual scenes and layered ambient soundscapes.
          </p>
          {selectedBook && (
            <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-[#E5C158]/35 bg-[#141015]/80 px-3.5 py-1.5 text-xs">
              <BookOpen className="w-3.5 h-3.5 text-[#E5C158]" />
              <span className="text-[#F5F2EB]">
                Reading: <strong className="text-[#E5C158]">{selectedBook.title}</strong> by{' '}
                {selectedBook.authorName}
              </span>
              {onChangeBook && (
                <button
                  type="button"
                  onClick={onChangeBook}
                  className="ml-1 font-quest text-[10px] uppercase tracking-wider text-[#9D8EC7] hover:text-[#E5C158] underline cursor-pointer"
                >
                  Change Book
                </button>
              )}
            </div>
          )}
        </div>

        <div className="hidden sm:flex items-center gap-2 font-quest text-[11px] uppercase tracking-wider text-[#E5C158]/85">
          <span
            className={`h-2 w-2 rounded-full ${
              isPlaying ? 'bg-[#E5C158] animate-pulse shadow-[0_0_8px_#E5C158]' : 'bg-[#9D8EC7]/50'
            }`}
          />
          <span>{isPlaying ? `Now Playing: ${activeAmbience.title}` : 'Select an ambience to begin'}</span>
        </div>
      </div>

      {/* Horizontal Scroll Shelf with Left & Right Edge Arrows */}
      <div className="relative z-10">
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-y-0 left-0 w-8 sm:w-12 z-20 bg-gradient-to-r ${edgeFade} to-transparent`}
        />
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-y-0 right-0 w-8 sm:w-12 z-20 bg-gradient-to-l ${edgeFade} to-transparent`}
        />

        {/* Previous (<) Arrow */}
        <motion.button
          type="button"
          onClick={() => scrollShelf(-1)}
          whileHover={reducedMotion ? undefined : { scale: 1.08 }}
          whileTap={reducedMotion ? undefined : { scale: 0.94 }}
          aria-label="Previous ambience cards"
          className="absolute left-1 sm:left-2 top-1/2 -translate-y-1/2 z-30 h-10 w-10 rounded-full bg-[#141015]/92 border border-[#E5C158]/50 text-[#E5C158] shadow-[0_0_20px_rgba(0,0,0,0.65)] hover:border-[#E5C158] hover:bg-[#3D101C]/80 inline-flex items-center justify-center cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
        </motion.button>

        {/* Next (>) Arrow */}
        <motion.button
          type="button"
          onClick={() => scrollShelf(1)}
          whileHover={reducedMotion ? undefined : { scale: 1.08 }}
          whileTap={reducedMotion ? undefined : { scale: 0.94 }}
          aria-label="Next ambience cards"
          className="absolute right-1 sm:right-2 top-1/2 -translate-y-1/2 z-30 h-10 w-10 rounded-full bg-[#141015]/92 border border-[#E5C158]/50 text-[#E5C158] shadow-[0_0_20px_rgba(0,0,0,0.65)] hover:border-[#E5C158] hover:bg-[#3D101C]/80 inline-flex items-center justify-center cursor-pointer"
        >
          <ChevronRight className="w-5 h-5" />
        </motion.button>

        <div
          ref={scrollerRef}
          className="flex gap-5 overflow-x-auto px-6 sm:px-10 py-3 snap-x snap-mandatory scroll-smooth"
          style={{ scrollbarWidth: 'thin' }}
        >
          {AMBIENCE_ITEMS.map((item) => {
            const isActive = activeId === item.id;
            const isThisPlaying = isActive && isPlaying;
            const isMixed = mixId === item.id;

            return (
              <motion.article
                key={item.id}
                initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                whileHover={reducedMotion ? undefined : { y: -5 }}
                transition={{ duration: reducedMotion ? 0.01 : 0.35 }}
                className={`relative snap-start shrink-0 w-64 sm:w-72 rounded-3xl border overflow-hidden backdrop-blur-xl transition-all duration-300 ${
                  isThisPlaying
                    ? 'border-[#E5C158] shadow-[0_0_34px_rgba(229,193,88,0.28),0_20px_50px_rgba(0,0,0,0.72)]'
                    : isActive
                      ? 'border-[#E5C158]/65 shadow-[0_18px_42px_rgba(0,0,0,0.6)]'
                      : glassSurface
                } ${isDark ? 'bg-[#141015]/82 text-[#F5F2EB]' : 'bg-[#FFFBF1]/92 text-[#1F1712]'}`}
              >
                <GoldFiligreeCorner positionClass="top-2 left-2 z-20" sizeClass="w-5 h-5" />
                <GoldFiligreeCorner positionClass="top-2 right-2 rotate-90 z-20" sizeClass="w-5 h-5" />

                {/* Portrait Media Frame (aspect-[3/4]) */}
                <div
                  className="relative aspect-[3/4] w-full overflow-hidden border-b border-[#E5C158]/20"
                  style={{ background: item.tint }}
                >
                  {item.mediaType === 'image' ? (
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                    />
                  ) : (
                    <iframe
                      src={item.embedUrl}
                      title={`${item.title} Ambience Visual`}
                      loading="lazy"
                      frameBorder="0"
                      scrolling="no"
                      allow="autoplay; encrypted-media; picture-in-picture"
                      className="h-full w-full border-0 bg-transparent"
                    />
                  )}

                  {/* Top status pill + floating play/pause button over frame */}
                  <div className="pointer-events-none absolute inset-x-0 top-0 p-3 flex items-center justify-between gap-2 bg-gradient-to-b from-[#0B0A0C]/80 via-[#0B0A0C]/35 to-transparent">
                    {isThisPlaying ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 bg-[#E5C158] text-[#0B0A0C] font-quest text-[10px] font-bold uppercase tracking-wider shadow-[0_0_12px_rgba(229,193,88,0.65)]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#0B0A0C] animate-ping" />
                        NOW PLAYING
                      </span>
                    ) : isMixed ? (
                      <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 bg-[#9D8EC7] text-[#0B0A0C] font-quest text-[10px] font-bold uppercase tracking-wider">
                        LAYERED
                      </span>
                    ) : (
                      <span className="rounded-full px-2.5 py-1 bg-[#0B0A0C]/75 border border-[#E5C158]/30 font-quest text-[9px] uppercase tracking-wider text-[#E5C158]">
                        {item.soundTag}
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => selectAndPlay(item.id)}
                      aria-label={isThisPlaying ? `Pause ${item.title}` : `Play ${item.title}`}
                      className="pointer-events-auto h-9 w-9 rounded-full bg-[#0B0A0C]/85 border border-[#E5C158]/60 text-[#E5C158] hover:bg-[#E5C158] hover:text-[#0B0A0C] transition-colors inline-flex items-center justify-center shadow-lg cursor-pointer"
                    >
                      {isThisPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
                    </button>
                  </div>

                  {/* Subtle bottom gradient blend */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#141015]/90 to-transparent"
                  />
                </div>

                {/* Card Copy & Bottom Status/Volume Pill */}
                <button
                  type="button"
                  onClick={() => selectAndPlay(item.id)}
                  className="w-full p-4 text-left space-y-2 cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-2xl font-semibold leading-tight">
                      {item.title}
                    </h3>
                    <Volume2
                      className={`w-4 h-4 shrink-0 ${
                        isThisPlaying ? 'text-[#E5C158]' : 'text-[#9D8EC7]/65'
                      }`}
                    />
                  </div>

                  <p className={`text-xs leading-relaxed line-clamp-2 ${subText}`}>{item.mood}</p>

                    <div className="pt-1 flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-quest text-[10px] uppercase tracking-wider border ${
                          isThisPlaying
                            ? 'bg-[#E5C158]/18 border-[#E5C158]/60 text-[#E5C158] font-semibold'
                            : isDark
                              ? 'bg-[#0B0A0C]/70 border-[#E5C158]/22 text-[#F5F2EB]/75'
                              : 'bg-[#FFFDF7] border-[#B98E28]/35 text-[#4F3B27]'
                        }`}
                      >
                        {isThisPlaying ? `Active · ${muted ? 0 : volume}%` : 'Tap to Play Audio'}
                      </span>
                      <span className="font-quest text-[10px] uppercase tracking-wider text-[#9D8EC7]">
                        {item.mediaType === 'image' ? 'Sanctuary Art' : 'Live Scene'}
                      </span>
                    </div>
                  </button>
                  {onEnterReading && (
                    <div className="px-4 pb-4">
                      <button
                        type="button"
                        onClick={() => handleEnterWithAmbience(item)}
                        className="w-full rounded-xl border border-[#E5C158]/45 bg-[#E5C158]/14 hover:bg-[#E5C158] text-[#E5C158] hover:text-[#0B0A0C] py-2 font-quest text-[10px] font-semibold uppercase tracking-[0.18em] transition-colors cursor-pointer"
                      >
                        Enter Reading with {item.title} →
                      </button>
                    </div>
                  )}
                </motion.article>
            );
          })}
        </div>
      </div>

      {/* Bottom Glassmorphic Mixer / Player Bar */}
      <div
        className={`relative z-20 rounded-2xl border p-4 sm:px-6 backdrop-blur-xl ${glassSurface}`}
        style={{
          boxShadow: isDark
            ? '0 20px 55px rgba(0,0,0,0.65), 0 0 28px rgba(229,193,88,0.1)'
            : '0 14px 36px rgba(45,28,12,0.12)',
        }}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Active Ambience + Play/Pause */}
          <div className="flex items-center gap-3.5">
            <button
              type="button"
              onClick={togglePlayPause}
              aria-label={isPlaying ? 'Pause ambience' : 'Play ambience'}
              className="h-11 w-11 rounded-full bg-gradient-to-r from-[#F2D675] via-[#E5C158] to-[#D4AF37] text-[#0B0A0C] shadow-[0_0_20px_rgba(229,193,88,0.38)] hover:shadow-[0_0_28px_rgba(229,193,88,0.58)] inline-flex items-center justify-center shrink-0 cursor-pointer transition-shadow"
            >
              {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
            </button>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-quest text-[10px] uppercase tracking-[0.22em] text-[#E5C158]">
                  {isPlaying ? 'NOW PLAYING' : 'PAUSED'}
                </span>
                {mixAmbience && (
                  <span className="rounded-full px-2 py-0.5 bg-[#9D8EC7]/20 border border-[#9D8EC7]/40 font-quest text-[9px] uppercase tracking-wider text-[#9D8EC7]">
                    + {mixAmbience.title} ({mixVolume}%)
                  </span>
                )}
              </div>
              <div className="font-display text-xl sm:text-2xl font-semibold leading-tight truncate">
                {activeAmbience.title}{' '}
                <span className="font-quest text-xs font-normal text-[#E5C158] ml-1">
                  {muted ? 'Muted' : `${volume}%`}
                </span>
              </div>
            </div>
          </div>

          {/* Volume Slider + Dual Mix Button + Session Timer */}
          <div className="flex flex-wrap items-center gap-4">
            {/* Mute & Volume */}
            <div className="flex items-center gap-2.5 min-w-[175px]">
              <button
                type="button"
                onClick={toggleMute}
                aria-label={muted ? 'Unmute audio' : 'Mute audio'}
                className="p-1.5 rounded-full border border-[#E5C158]/30 text-[#E5C158] hover:border-[#E5C158] cursor-pointer"
              >
                {muted || volume === 0 ? (
                  <VolumeX className="w-4 h-4" />
                ) : (
                  <Volume2 className="w-4 h-4" />
                )}
              </button>
              <input
                type="range"
                min={0}
                max={100}
                value={muted ? 0 : volume}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  if (muted && val > 0) toggleMute();
                  setVolume(val);
                }}
                aria-label="Master ambience volume"
                className="w-28 sm:w-32 accent-[#E5C158] cursor-pointer"
              />
            </div>

            {/* Mix Layer Button */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setMixMenuOpen((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 font-quest text-[11px] uppercase tracking-wider border transition-colors cursor-pointer ${
                  mixAmbience
                    ? 'bg-[#9D8EC7]/20 border-[#9D8EC7] text-[#9D8EC7]'
                    : isDark
                      ? 'border-[#E5C158]/35 text-[#E5C158] hover:bg-[#3D101C]/45'
                      : 'border-[#B98E28]/45 text-[#8B6211] hover:bg-[#F4E6C5]'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>{mixAmbience ? 'Mix Active' : 'Layer Mix'}</span>
              </button>

              <AnimatePresence>
                {mixMenuOpen && (
                  <motion.div
                    initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.97 }}
                    className={`absolute right-0 bottom-12 w-72 rounded-2xl border p-4 z-40 backdrop-blur-xl space-y-3 ${
                      isDark
                        ? 'bg-[#141015]/96 border-[#E5C158]/40 text-[#F5F2EB]'
                        : 'bg-[#FAF3E3]/98 border-[#B98E28]/45 text-[#1F1712]'
                    }`}
                    style={{ boxShadow: '0 22px 60px rgba(0,0,0,0.72)' }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-quest text-[10px] uppercase tracking-[0.2em] text-[#E5C158]">
                        Layer Second Ambience
                      </span>
                      {mixId && (
                        <button
                          type="button"
                          onClick={() => toggleMixLayer(null)}
                          className="font-quest text-[10px] text-[#9D8EC7] hover:text-[#E5C158] cursor-pointer"
                        >
                          Clear
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 gap-1.5 max-h-48 overflow-y-auto">
                      {AMBIENCE_ITEMS.filter((a) => a.id !== activeId).map((candidate) => {
                        const selected = mixId === candidate.id;
                        return (
                          <button
                            key={candidate.id}
                            type="button"
                            onClick={() => toggleMixLayer(candidate.id)}
                            className={`rounded-xl px-3 py-1.5 text-left text-xs border transition-colors cursor-pointer ${
                              selected
                                ? 'bg-[#E5C158]/18 border-[#E5C158] text-[#E5C158] font-semibold'
                                : 'border-transparent hover:border-[#E5C158]/30'
                            }`}
                          >
                            {candidate.title}
                          </button>
                        );
                      })}
                    </div>

                    {mixId && (
                      <div className="pt-2 border-t border-[#E5C158]/20 space-y-1">
                        <div className="flex justify-between font-quest text-[10px] uppercase tracking-wider text-[#9D8EC7]">
                          <span>Mix Balance</span>
                          <span>{mixVolume}%</span>
                        </div>
                        <input
                          type="range"
                          min={10}
                          max={100}
                          value={mixVolume}
                          onChange={(e) => setMixVolume(Number(e.target.value))}
                          aria-label="Secondary mix volume"
                          className="w-full accent-[#9D8EC7] cursor-pointer"
                        />
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Session Timer */}
            <div
              className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 border font-quest text-xs ${
                isDark
                  ? 'bg-[#0B0A0C]/75 border-[#E5C158]/28 text-[#F5F2EB]'
                  : 'bg-[#FFFDF7] border-[#B98E28]/35 text-[#1F1712]'
              }`}
            >
              <Clock className="w-3.5 h-3.5 text-[#E5C158]" />
              <span>{formatSessionTimer(elapsedSeconds)}</span>
              {elapsedSeconds > 0 && (
                <button
                  type="button"
                  onClick={resetTimer}
                  aria-label="Reset session timer"
                  className="text-[#9D8EC7] hover:text-[#E5C158] cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                </button>
              )}
            </div>

            {onEnterReading && (
              <GoldSweepButton
                onClick={() => handleEnterWithAmbience(activeAmbience)}
                className="px-5 py-2 text-[11px]"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Enter Reading →</span>
              </GoldSweepButton>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

/** Standalone page for selecting reading ambience after choosing a book from Book Rack or Explore Books. */
export function AmbiencePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const prefersReducedMotion = useReducedMotion();
  const { user } = useAuth();
  const { selectedBook: contextBook, selectBook, selectAmbience } = useReadingFlow();
  const { isDark } = useTheme();

  const initialBook = location.state?.book || contextBook || null;
  const initialNote = location.state?.highlightedNote || null;
  const queryBookId = searchParams.get('bookId');
  const queryWorldSlug = searchParams.get('world') || initialBook?.worldSlug || 'fantasy';

  const [exploreData, setExploreData] = useState(null);
  const [chosenBook, setChosenBook] = useState(initialBook);
  const [highlightedNote, setHighlightedNote] = useState(initialNote);
  const [readerOpen, setReaderOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const enterReadingSanctuary = useCallback(
    (ambiencePayload) => {
      const bookToSave = chosenBook || {
        id: 1,
        bookId: 1,
        title: 'Shadows of Madurai',
        authorName: 'Meera Venkat',
        realm: 'Fantasy',
        worldSlug: queryWorldSlug,
        rack: 1,
        shelf: 'High Fantasy',
        shelfTag: 'Rack 1 - Shelf 1',
      };
      selectBook(bookToSave);
      selectAmbience(ambiencePayload);
      navigate(
        `/reading?bookId=${encodeURIComponent(
          String(bookToSave.bookId || bookToSave.id || 1)
        )}&ambience=${encodeURIComponent(ambiencePayload.id)}`,
        {
          state: { book: bookToSave, ambience: ambiencePayload },
        }
      );
    },
    [chosenBook, queryWorldSlug, selectBook, selectAmbience, navigate]
  );

  const loadContext = useCallback(async () => {
    try {
      const response = await api.get('/reader/explore');
      const data = response.data;
      setExploreData(data);

      if (!initialBook && queryBookId && data) {
        const numericId = Number(queryBookId);
        const candidates = [
          ...(data.catalogBooks || []),
          ...(data.newArrivals || []),
          ...(data.savedBooks || []),
          ...(data.purchasedLibrary || []),
        ];
        const match = candidates.find(
          (item) =>
            String(item.bookId ?? '') === String(queryBookId) ||
            String(item.id ?? '') === String(queryBookId) ||
            (!Number.isNaN(numericId) && (item.bookId === numericId || item.id === numericId))
        );
        if (match) {
          setChosenBook(match);
        }
      }
    } catch {
      // Keep router state book available even if optional refresh fails
    }
  }, [initialBook, queryBookId]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const response = await api.get('/reader/explore');
        const data = response.data;
        if (!active) return;
        setExploreData(data);

        if (!initialBook && queryBookId && data) {
          const numericId = Number(queryBookId);
          const candidates = [
            ...(data.catalogBooks || []),
            ...(data.newArrivals || []),
            ...(data.savedBooks || []),
            ...(data.purchasedLibrary || []),
          ];
          const match = candidates.find(
            (item) =>
              String(item.bookId ?? '') === String(queryBookId) ||
              String(item.id ?? '') === String(queryBookId) ||
              (!Number.isNaN(numericId) && (item.bookId === numericId || item.id === numericId))
          );
          if (match) {
            setChosenBook(match);
          }
        }
      } catch {
        // Keep router state book available even if optional refresh fails
      }
    })();
    return () => {
      active = false;
    };
  }, [initialBook, queryBookId]);

  const handleNavSelect = (tabId) => {
    if (tabId === 'home') {
      navigate('/dashboard');
    } else if (tabId === 'explore') {
      navigate('/explore');
    } else if (tabId === 'shorts') {
      navigate('/shorts');
    } else if (tabId === 'orders') {
      navigate('/dashboard?tab=orders');
    }
  };

  const handleMarkNotificationRead = async (id) => {
    setExploreData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
      };
    });
    try {
      await api.post(`/reader/notifications/${id}/read`);
    } catch {
      // ignore
    }
  };

  const handleMarkAllRead = async () => {
    setExploreData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        notifications: prev.notifications.map((n) => ({ ...n, read: true })),
      };
    });
    try {
      await api.post('/reader/notifications/read-all');
    } catch {
      // ignore
    }
  };

  const handleUpdateProgress = async (bookId, progressPercent) => {
    await api.post(`/reader/stories/${bookId}/progress`, {
      progressPercent,
      addHours: 0.3,
    });
    await loadContext();
  };

  const handleSaveNote = async (payload) => {
    await api.post('/reader/notes', payload);
    await loadContext();
  };

  const profile = exploreData?.profile;
  const displayName = profile?.fullName || user?.fullName || 'Wanderer';
  const pageBg = isDark ? 'bg-[#0B0A0C] text-[#F5F2EB]' : 'bg-[#F6EEDD] text-[#1F1712]';
  const glassCard = isDark
    ? 'bg-[#141015]/82 border-[#E5C158]/30 text-[#F5F2EB]'
    : 'bg-[#FFFBF1]/92 border-[#B98E28]/38 text-[#1F1712]';
  const subText = isDark ? 'text-[#9D8EC7]' : 'text-[#6A5A7E]';

  return (
    <div className={`relative min-h-screen w-full overflow-x-hidden font-body transition-colors duration-300 ${pageBg}`}>
      {isDark && <SparkleBackground />}

      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background: isDark
            ? 'radial-gradient(circle at 22% 14%, rgba(61, 16, 28, 0.48) 0%, transparent 46%), radial-gradient(circle at 80% 24%, rgba(229, 193, 88, 0.12) 0%, transparent 48%)'
            : 'radial-gradient(circle at 22% 14%, rgba(229, 193, 88, 0.2) 0%, transparent 50%), radial-gradient(circle at 82% 22%, rgba(157, 142, 199, 0.14) 0%, transparent 46%)',
        }}
      />

      <ReaderTopBar
        activeTab="explore"
        onSelectTab={handleNavSelect}
        isDark={isDark}
        notifications={exploreData?.notifications || []}
        notificationsOpen={notificationsOpen}
        onToggleNotifications={() => setNotificationsOpen((p) => !p)}
        onMarkNotificationRead={handleMarkNotificationRead}
        onMarkAllRead={handleMarkAllRead}
        profile={profile}
        displayName={displayName}
        profileTriggerLabel="My Corner"
        onOpenProfile={() => {
          setNotificationsOpen(false);
          setProfileOpen(true);
        }}
      />

      <main className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
        <div>
          <button
            type="button"
            onClick={() => navigate('/explore')}
            className="group inline-flex items-center gap-2 font-quest text-xs uppercase tracking-[0.2em] text-[#E5C158] hover:underline cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
            <span>Back to Explore Books</span>
          </button>
        </div>

        {chosenBook && (
          <section
            aria-label="Selected Book Sanctuary"
            className={`relative rounded-3xl border p-6 sm:p-8 backdrop-blur-xl overflow-hidden ${glassCard}`}
            style={{
              boxShadow: isDark
                ? '0 24px 70px rgba(0,0,0,0.68), 0 0 38px rgba(229,193,88,0.12)'
                : '0 18px 46px rgba(45,28,12,0.12)',
            }}
          >
            <GoldFiligreeCorner positionClass="top-3 left-3" />
            <GoldFiligreeCorner positionClass="top-3 right-3 rotate-90" />

            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex items-start gap-4 min-w-0">
                <div
                  className="w-16 h-24 rounded-xl border border-[#E5C158]/45 shrink-0 shadow-lg"
                  style={{
                    background:
                      chosenBook.coverGradient ||
                      'linear-gradient(155deg, #3D101C 0%, #141015 100%)',
                  }}
                />
                <div className="min-w-0 space-y-1.5">
                  <span className="inline-flex items-center gap-1.5 font-quest text-[10px] uppercase tracking-[0.22em] text-[#E5C158]">
                    <Sparkles className="w-3 h-3" />
                    Selected Edition · {chosenBook.realm || chosenBook.genre || 'WANDERLIT'}
                    {chosenBook.language ? ` · ${chosenBook.language}` : ''}
                  </span>
                  <h1 className="font-display text-3xl sm:text-4xl font-semibold leading-tight">
                    {chosenBook.title}
                  </h1>
                  <p className={`text-xs sm:text-sm ${subText}`}>
                    {chosenBook.authorName}
                    {chosenBook.price ? ` · ${chosenBook.price}` : ''}
                  </p>
                  {chosenBook.blurb && (
                    <p className="text-xs sm:text-sm opacity-80 max-w-2xl line-clamp-2 pt-0.5">
                      {chosenBook.blurb}
                    </p>
                  )}
                  {highlightedNote?.quoteText && (
                    <p className="text-xs italic text-[#E5C158] pt-1 line-clamp-1">
                      Note pinned: &ldquo;{highlightedNote.quoteText}&rdquo;
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <GoldSweepButton
                  onClick={() => enterReadingSanctuary(buildAmbienceSelectionPayload(AMBIENCE_ITEMS[0], 75))}
                  className="px-6 py-3 text-xs"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>Enter Reading Sanctuary →</span>
                </GoldSweepButton>
                <button
                  type="button"
                  onClick={() => setReaderOpen(true)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 font-quest text-[11px] uppercase tracking-wider border transition-colors cursor-pointer ${
                    isDark
                      ? 'border-[#E5C158]/35 text-[#F2D675] hover:border-[#E5C158]'
                      : 'border-[#B98E28]/45 text-[#8B6211] hover:bg-[#F4E6C5]'
                  }`}
                >
                  <span>Quick 10-Page Preview</span>
                </button>
              </div>
            </div>
          </section>
        )}

        <AmbienceSection
          isDark={isDark}
          reducedMotion={prefersReducedMotion}
          selectedBook={chosenBook}
          onChangeBook={() => navigate(`/explore/world/${encodeURIComponent(queryWorldSlug)}`)}
          onEnterReading={enterReadingSanctuary}
        />
      </main>

      <AnimatePresence>
        {readerOpen && chosenBook && (
          <ImmersiveReaderModal
            key={`${chosenBook.bookId || chosenBook.id}-${chosenBook.title}-${highlightedNote?.id || 'none'}`}
            book={chosenBook}
            highlightedNote={highlightedNote}
            isDark={isDark}
            onClose={() => {
              setReaderOpen(false);
              setHighlightedNote(null);
            }}
            onUpdateProgress={handleUpdateProgress}
            onSaveNote={handleSaveNote}
          />
        )}
      </AnimatePresence>

      <MyCornerProfile
        isOpen={profileOpen}
        onClose={() => setProfileOpen(false)}
        profile={profile}
      />
    </div>
  );
}
