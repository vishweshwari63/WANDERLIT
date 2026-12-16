import { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ChevronLeft, ChevronRight, Layers } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/useAuth';
import { useReadingFlow } from '../context/useReadingFlow';
import { useTheme } from '../context/useTheme';
import GoldFiligreeCorner from './GoldFiligreeCorner';
import MyCornerProfile from './MyCornerProfile';
import { ReaderTopBar } from './ReaderPrimitives';
import SparkleBackground from './SparkleBackground';

function GoldBookend({ side = 'left' }) {
  return (
    <div
      aria-hidden="true"
      className={`hidden md:flex items-end pb-0.5 shrink-0 ${
        side === 'right' ? 'scale-x-[-1]' : ''
      }`}
    >
      <svg viewBox="0 0 28 56" className="w-6 h-12 text-[#D4AF37]/85 drop-shadow-[0_2px_6px_rgba(0,0,0,0.7)]" fill="none">
        <path
          d="M4 54 H26 V50 H11 C11 38, 22 36, 22 23 C22 13, 14 7, 7 8 C4 8.5, 4 14, 9 15 C13 16, 15 21, 13 26 C11 31, 6 33, 4 42 Z"
          fill="url(#bookendGrad)"
          stroke="#F5D77A"
          strokeWidth="0.9"
        />
        <defs>
          <linearGradient id="bookendGrad" x1="4" y1="8" x2="26" y2="54" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F0D278" />
            <stop offset="55%" stopColor="#B88B2E" />
            <stop offset="100%" stopColor="#6D4B16" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}

function OrnateHardcoverBook({ book, onClick, reducedMotion, highlighted = false }) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={reducedMotion ? undefined : { y: -8, scale: 1.04 }}
      whileTap={reducedMotion ? undefined : { scale: 0.98 }}
      transition={{ type: 'spring', stiffness: 320, damping: 22 }}
      className={`group relative w-full aspect-[3/4] max-w-[144px] mx-auto rounded-md text-center overflow-hidden cursor-pointer transition-shadow ${
        highlighted
          ? 'ring-2 ring-[#F2D675] shadow-[0_0_32px_rgba(229,193,88,0.65)] -translate-y-1.5'
          : 'shadow-[0_12px_22px_rgba(0,0,0,0.72)] hover:shadow-[0_18px_32px_rgba(229,193,88,0.34)]'
      }`}
      style={{ background: book.coverColor }}
    >
      {/* Left book spine shadow & ribs */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-2.5 bg-gradient-to-r from-black/55 via-white/10 to-transparent border-r border-[#E5C158]/25"
      />

      {/* Outer & inner gold-leaf embossed frame */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-1.5 rounded-[3px] border border-[#E5C158]/65"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-2.5 rounded-[2px] border border-[#E5C158]/30"
      />

      {/* Top/Bottom tiny diamond ornament */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-3.5 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rotate-45 bg-[#E5C158]/80"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-3.5 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rotate-45 bg-[#E5C158]/80"
      />

      {/* Cover typography */}
      <div className="relative z-10 h-full flex flex-col items-center justify-center px-3.5 py-5">
        <span className="font-display text-xs sm:text-sm font-semibold leading-snug text-[#F5E6C2] drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)] line-clamp-4">
          {book.title}
        </span>
        <span className="mt-1.5 font-quest text-[8px] uppercase tracking-wider text-[#E5C158]/80 opacity-0 group-hover:opacity-100 transition-opacity truncate max-w-full">
          {book.authorName}
        </span>
      </div>

      {highlighted ? (
        <span className="absolute top-2 left-1/2 -translate-x-1/2 z-20 whitespace-nowrap rounded-full px-2 py-0.5 bg-[#E5C158] text-[#0B0A0C] font-quest text-[8px] font-bold uppercase tracking-wider shadow-md">
          From Shorts
        </span>
      ) : (
        book.progressPercent > 0 && (
          <span className="absolute top-2 right-2 rounded-full px-1.5 py-0.5 bg-[#0B0A0C]/85 border border-[#E5C158]/50 font-quest text-[8px] text-[#E5C158]">
            {book.progressPercent}%
          </span>
        )
      )}
    </motion.button>
  );
}

export default function WorldLibraryRackPage() {
  const { worldSlug } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();
  const { user } = useAuth();
  const { selectBook } = useReadingFlow();
  const { isDark } = useTheme();
  const targetBookParam = (searchParams.get('book') || '').trim();

  const [rackData, setRackData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [activeRackIndex, setActiveRackIndex] = useState(0);

  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      setActiveRackIndex(0);
      try {
        const response = await api.get(`/reader/worlds/${encodeURIComponent(worldSlug || 'fantasy')}`);
        if (active) {
          setRackData(response.data);
          if (targetBookParam && Array.isArray(response.data?.racks)) {
            const matchedRackIndex = response.data.racks.findIndex((rack) =>
              rack.shelves?.some((shelf) =>
                shelf.books?.some(
                  (b) => b.title?.toLowerCase() === targetBookParam.toLowerCase()
                )
              )
            );
            if (matchedRackIndex >= 0) {
              setActiveRackIndex(matchedRackIndex);
            }
          }
          setErrorMsg('');
        }
      } catch (err) {
        if (active) {
          setErrorMsg(
            err.response?.data?.message || 'Unable to load this literary world rack from the backend.'
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    })();
    return () => {
      active = false;
    };
  }, [worldSlug, targetBookParam]);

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
    setRackData((prev) => {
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
    setRackData((prev) => {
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

  const profile = rackData?.profile;
  const displayName = profile?.fullName || user?.fullName || 'Wanderer';
  const world = rackData?.world;
  const racks = rackData?.racks || [];
  const currentRack = racks[activeRackIndex] || null;
  const totalRacks = racks.length || 1;
  const tintColor = world?.tintColor || '#E5C158';

  const handleSelectRackBook = (book, shelf) => {
    const payload = {
      id: book.bookId,
      bookId: book.bookId,
      title: book.title,
      authorName: book.authorName,
      shelf: shelf.shelfTitle,
      shelfTag: shelf.shelfTag,
      shelfNumber: shelf.shelfNumber,
      rack: currentRack?.rackNumber ?? 1,
      realm: world?.name || 'Fantasy',
      worldSlug: world?.id || worldSlug || 'fantasy',
      coverGradient: book.coverColor,
      accentColor: book.accentColor,
      blurb: book.blurb,
      samplePassage: book.samplePassage,
      previewPages: book.previewPages,
      totalChapters: book.totalChapters,
      progressPercent: book.progressPercent,
      language: book.language,
    };
    selectBook(payload);
    navigate(
      `/ambience?bookId=${encodeURIComponent(String(book.bookId))}&world=${encodeURIComponent(
        payload.worldSlug
      )}&title=${encodeURIComponent(book.title)}`,
      { state: { book: payload } }
    );
  };

  return (
    <div
      className={`relative min-h-screen w-full overflow-x-hidden font-body transition-colors duration-300 ${
        isDark ? 'bg-[#0B0A0C] text-[#F5F2EB]' : 'bg-[#F6EEDD] text-[#1F1712]'
      }`}
    >
      {isDark && <SparkleBackground />}

      {/* Warm atmospheric radial glow around the library rack */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background: isDark
            ? `radial-gradient(circle at 50% 48%, ${tintColor}22 0%, rgba(61, 16, 28, 0.42) 38%, rgba(11, 10, 12, 0.96) 76%)`
            : `radial-gradient(circle at 50% 45%, ${tintColor}26 0%, rgba(229, 193, 88, 0.14) 44%, rgba(246, 238, 221, 0.96) 78%)`,
        }}
      />

      <ReaderTopBar
        activeTab="explore"
        onSelectTab={handleNavSelect}
        isDark={isDark}
        notifications={rackData?.notifications || []}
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

      <main className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-6 pb-12 space-y-6">
        {loading ? (
          <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
            <div className="h-10 w-10 rounded-full border-2 border-[#E5C158]/30 border-t-[#E5C158] animate-spin" />
            <p className="font-quest text-xs uppercase tracking-[0.22em] text-[#E5C158]">
              Unlocking Traditional Book Rack...
            </p>
          </div>
        ) : errorMsg ? (
          <div className="rounded-3xl border border-[#E5C158]/30 bg-[#141015]/85 p-8 text-center space-y-4 text-[#F5F2EB]">
            <p className="text-sm text-[#E05252]">{errorMsg}</p>
            <button
              type="button"
              onClick={() => navigate('/explore')}
              className="rounded-full px-5 py-2 font-quest text-xs uppercase tracking-wider bg-[#E5C158] text-[#0B0A0C] font-semibold cursor-pointer"
            >
              Back to Explore Books
            </button>
          </div>
        ) : (
          <>
            {/* Welcome Heading */}
            <header className="text-center space-y-1.5">
              <h1 className="font-logo text-2xl sm:text-4xl font-bold tracking-[0.14em] text-[#E5C158] drop-shadow-[0_0_18px_rgba(229,193,88,0.28)]">
                WELCOME TO {(world?.name || worldSlug || 'FANTASY').toUpperCase()} WORLD
              </h1>
              <p
                className={`text-xs sm:text-sm tracking-wide ${
                  isDark ? 'text-[#F5F2EB]/72' : 'text-[#4F3B27]'
                }`}
              >
                Library Theme • Traditional Book Rack
              </p>
            </header>

            {/* Traditional Mahogany Library Rack */}
            <section aria-label={`${world?.name} Book Rack`} className="relative mx-auto max-w-5xl">
              {/* Top Cornice */}
              <div
                aria-hidden="true"
                className="mx-1 h-4 rounded-t-lg border-t border-x border-[#E5C158]/35 shadow-lg"
                style={{
                  background: 'linear-gradient(180deg, #4E2C1B 0%, #2B170F 100%)',
                }}
              />

              {/* Main Carved Wooden Case */}
              <div
                className="relative rounded-b-xl border-x-4 border-b-4 border-[#3D2114] px-4 sm:px-8 py-6 space-y-6 overflow-hidden"
                style={{
                  background:
                    'linear-gradient(180deg, #21110B 0%, #160B07 52%, #1D0F0A 100%)',
                  boxShadow:
                    '0 32px 80px rgba(0, 0, 0, 0.85), inset 0 0 60px rgba(0, 0, 0, 0.78), 0 0 46px rgba(229, 193, 88, 0.14)',
                }}
              >
                <GoldFiligreeCorner positionClass="top-2 left-2" sizeClass="w-8 h-8" />
                <GoldFiligreeCorner positionClass="top-2 right-2 rotate-90" sizeClass="w-8 h-8" />
                <GoldFiligreeCorner positionClass="bottom-2 right-2 rotate-180" sizeClass="w-8 h-8" />
                <GoldFiligreeCorner positionClass="bottom-2 left-2 -rotate-90" sizeClass="w-8 h-8" />

                <AnimatePresence mode="wait">
                  {currentRack && (
                    <motion.div
                      key={currentRack.rackNumber}
                      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: 18 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: -18 }}
                      transition={{ duration: prefersReducedMotion ? 0.01 : 0.28, ease: 'easeOut' }}
                      className="space-y-6"
                    >
                      {currentRack.shelves.map((shelf) => (
                        <div key={shelf.shelfNumber} className="relative pt-1">
                          {/* Backlit shelf cavity */}
                          <div
                            className="relative rounded-lg px-3 sm:px-5 pt-3 pb-4 overflow-hidden"
                            style={{
                              background:
                                'radial-gradient(ellipse at 50% 0%, rgba(255, 209, 128, 0.22) 0%, rgba(58, 30, 18, 0.35) 55%, rgba(16, 9, 6, 0.9) 100%)',
                              boxShadow: 'inset 0 8px 24px rgba(0,0,0,0.65)',
                            }}
                          >
                            {/* Shelf Badge */}
                            <div className="mb-3 inline-flex flex-col rounded-xl bg-[#0B0A0C]/82 border border-[#E5C158]/35 px-3.5 py-1.5 shadow-md">
                              <span className="text-xs font-semibold text-[#F5F2EB]">
                                Shelf {shelf.shelfNumber} • {shelf.shelfTitle}
                              </span>
                              <span className="font-quest text-[10px] text-[#E5C158]/80">
                                {shelf.shelfTag}
                              </span>
                            </div>

                            {/* Books Row flanked by Gold Bookends */}
                            <div className="flex items-end justify-between gap-2 sm:gap-4">
                              <GoldBookend side="left" />

                              <div className="flex-1 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 sm:gap-5 items-end">
                                {shelf.books.map((book) => (
                                  <OrnateHardcoverBook
                                    key={`${shelf.shelfNumber}-${book.title}`}
                                    book={book}
                                    highlighted={
                                      Boolean(targetBookParam) &&
                                      book.title?.toLowerCase() === targetBookParam.toLowerCase()
                                    }
                                    onClick={() => handleSelectRackBook(book, shelf)}
                                    reducedMotion={prefersReducedMotion}
                                  />
                                ))}
                              </div>

                              <GoldBookend side="right" />
                            </div>
                          </div>

                          {/* Wooden Shelf Plank */}
                          <div
                            aria-hidden="true"
                            className="h-3.5 rounded-sm border-t border-[#E5C158]/30 shadow-[0_8px_16px_rgba(0,0,0,0.75)]"
                            style={{
                              background:
                                'linear-gradient(180deg, #5F3621 0%, #3B2013 55%, #23110A 100%)',
                            }}
                          />
                        </div>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Base Plinth */}
              <div
                aria-hidden="true"
                className="mx-1 h-3 rounded-b-lg border-b border-x border-[#E5C158]/25 shadow-2xl"
                style={{
                  background: 'linear-gradient(180deg, #3A2014 0%, #1A0D08 100%)',
                }}
              />
            </section>

            {/* Bottom Navigation: Back, Centered Rack Paginator, View All Stacks */}
            <div className="relative flex flex-col sm:flex-row items-center justify-between gap-4 pt-2 max-w-5xl mx-auto">
              <button
                type="button"
                onClick={() => navigate('/explore')}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 font-quest text-xs uppercase tracking-wider border transition-colors cursor-pointer ${
                  isDark
                    ? 'bg-[#141015]/85 border-[#E5C158]/30 text-[#E5C158] hover:border-[#E5C158]'
                    : 'bg-[#FFFDF7] border-[#B98E28]/40 text-[#8B6211] hover:border-[#B98E28]'
                }`}
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Worlds &amp; Vibes</span>
              </button>

              {/* Centered Rack Paginator */}
              <div
                className="inline-flex items-center gap-5 rounded-2xl border border-[#E5C158]/40 bg-[#141015]/92 px-4 py-2 text-[#F5F2EB] shadow-[0_14px_34px_rgba(0,0,0,0.65)]"
              >
                <button
                  type="button"
                  disabled={activeRackIndex === 0}
                  onClick={() => setActiveRackIndex((prev) => Math.max(0, prev - 1))}
                  aria-label="Previous rack"
                  className="h-8 w-8 rounded-full border border-[#E5C158]/45 inline-flex items-center justify-center text-[#E5C158] hover:bg-[#3D101C]/45 disabled:opacity-35 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                <div className="text-center min-w-[84px]">
                  <div className="font-display text-lg font-semibold leading-none text-[#F5F2EB]">
                    Rack {currentRack?.rackNumber ?? 1}
                  </div>
                  <div className="font-quest text-[10px] text-[#E5C158]/80 mt-1">
                    Page {activeRackIndex + 1} of {totalRacks}
                  </div>
                </div>

                <button
                  type="button"
                  disabled={activeRackIndex >= totalRacks - 1}
                  onClick={() => setActiveRackIndex((prev) => Math.min(totalRacks - 1, prev + 1))}
                  aria-label="Next rack"
                  className="h-8 w-8 rounded-full border border-[#E5C158]/45 inline-flex items-center justify-center text-[#E5C158] hover:bg-[#3D101C]/45 disabled:opacity-35 cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => navigate('/explore#collection-of-stacks')}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 font-quest text-xs font-medium tracking-wide border transition-colors cursor-pointer ${
                  isDark
                    ? 'bg-[#141015]/85 border-[#E5C158]/35 text-[#F2D675] hover:border-[#E5C158] hover:bg-[#3D101C]/45'
                    : 'bg-[#FFFDF7] border-[#B98E28]/45 text-[#8B6211] hover:bg-[#F4E6C5]'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>View All Stacks</span>
              </button>
            </div>
          </>
        )}
      </main>

      <MyCornerProfile
        isOpen={profileOpen}
        onClose={() => setProfileOpen(false)}
        profile={profile}
      />
    </div>
  );
}
