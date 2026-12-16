import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  BookOpen,
  Check,
  Clock,
  Compass,
  Feather,
  Globe2,
  Library,
  Package,
  Sparkles,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/useAuth';
import { useTheme } from '../context/useTheme';
import GoldFiligreeCorner from './GoldFiligreeCorner';
import MyCornerProfile from './MyCornerProfile';
import {
  HorizontalShelf,
  ImmersiveReaderModal,
  ReaderTopBar,
  TiltCard,
} from './ReaderPrimitives';
import SparkleBackground from './SparkleBackground';

function getTimeGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function OpenBookCenterpiece({ reducedMotion }) {
  return (
    <div className="relative flex items-center justify-center w-40 h-32 sm:w-48 sm:h-36 shrink-0">
      <div
        aria-hidden="true"
        className="absolute inset-2 rounded-full blur-2xl opacity-55"
        style={{
          background:
            'radial-gradient(circle, rgba(229, 193, 88, 0.35), rgba(61, 16, 28, 0.4), transparent 72%)',
        }}
      />

      {!reducedMotion && (
        <>
          <motion.span
            aria-hidden="true"
            animate={{ y: [-4, -14, -4], opacity: [0.3, 0.9, 0.3] }}
            transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute top-3 left-8 w-1.5 h-1.5 rounded-full bg-[#E5C158] shadow-[0_0_8px_#E5C158]"
          />
          <motion.span
            aria-hidden="true"
            animate={{ y: [-2, -16, -2], opacity: [0.25, 0.85, 0.25] }}
            transition={{ duration: 4.1, repeat: Infinity, ease: 'easeInOut', delay: 0.8 }}
            className="absolute top-5 right-9 w-1 h-1 rounded-full bg-[#F5F2EB] shadow-[0_0_8px_#E5C158]"
          />
          <motion.span
            aria-hidden="true"
            animate={{ y: [-3, -12, -3], opacity: [0.35, 0.95, 0.35] }}
            transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut', delay: 1.4 }}
            className="absolute bottom-6 left-12 w-1 h-1 rounded-full bg-[#9D8EC7] shadow-[0_0_8px_#9D8EC7]"
          />
        </>
      )}

      <motion.svg
        viewBox="0 0 180 128"
        fill="none"
        aria-hidden="true"
        animate={reducedMotion ? undefined : { y: [0, -6, 0] }}
        transition={reducedMotion ? undefined : { duration: 4.6, repeat: Infinity, ease: 'easeInOut' }}
        className="relative w-36 h-28 sm:w-44 sm:h-32 drop-shadow-[0_14px_24px_rgba(229,193,88,0.28)]"
      >
        <defs>
          <linearGradient id="bookPageLeft" x1="20" y1="30" x2="90" y2="100" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F5ECD4" />
            <stop offset="100%" stopColor="#DFC793" />
          </linearGradient>
          <linearGradient id="bookPageRight" x1="90" y1="30" x2="160" y2="100" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#EADAB5" />
            <stop offset="100%" stopColor="#CFAF6E" />
          </linearGradient>
        </defs>

        <path
          d="M90 36 C68 24, 38 22, 18 30 L18 98 C38 90, 68 92, 90 104 C112 92, 142 90, 162 98 L162 30 C142 22, 112 24, 90 36 Z"
          fill="#3D101C"
          stroke="#E5C158"
          strokeWidth="2"
        />
        <path
          d="M90 38 C69 27, 42 26, 24 33 L24 92 C42 85, 69 86, 90 98 Z"
          fill="url(#bookPageLeft)"
        />
        <path
          d="M90 38 C111 27, 138 26, 156 33 L156 92 C138 85, 111 86, 90 98 Z"
          fill="url(#bookPageRight)"
        />
        <line x1="90" y1="38" x2="90" y2="100" stroke="#8C6720" strokeWidth="1.5" />
        <path d="M36 46 H74 M36 56 H72 M36 66 H68" stroke="#6E4F1D" strokeOpacity="0.45" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M106 46 H144 M106 56 H142 M106 66 H136" stroke="#6E4F1D" strokeOpacity="0.45" strokeWidth="1.6" strokeLinecap="round" />
        <path
          d="M90 10 L93.2 18.8L102 22L93.2 25.2L90 34L86.8 25.2L78 22L86.8 18.8L90 10Z"
          fill="#E5C158"
        />
      </motion.svg>
    </div>
  );
}

export default function ReaderDashboard() {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const prefersReducedMotion = useReducedMotion();
  const { user } = useAuth();
  const { isDark } = useTheme();

  const tabParam = searchParams.get('tab');
  const initialTab = tabParam === 'shorts' || tabParam === 'orders' ? tabParam : 'home';

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [activeTabOverride, setActiveTabOverride] = useState(null);
  const activeTab = activeTabOverride ?? initialTab;
  const setActiveTab = useCallback(
    (tab) => {
      if (tab === 'explore') {
        navigate('/explore');
        return;
      }
      if (tab === 'shorts') {
        navigate('/shorts');
        return;
      }
      setActiveTabOverride(tab);
      if (tab === 'home') {
        setSearchParams({}, { replace: true });
      } else {
        setSearchParams({ tab }, { replace: true });
      }
    },
    [navigate, setSearchParams]
  );

  useEffect(() => {
    if (tabParam === 'shorts') {
      navigate('/shorts', { replace: true });
    }
  }, [tabParam, navigate]);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [selectedBook, setSelectedBook] = useState(null);
  const [highlightedNote, setHighlightedNote] = useState(null);
  const [followPendingIds, setFollowPendingIds] = useState({});
  const [highlightJourney, setHighlightJourney] = useState(false);

  const journeyRef = useRef(null);
  const notesRef = useRef(null);

  const fetchDashboard = useCallback(async () => {
    try {
      const response = await api.get('/reader/dashboard');
      setDashboard(response.data);
      setErrorMsg('');
    } catch (err) {
      setErrorMsg(
        err.response?.data?.message ||
          'Unable to load your Reader Dashboard from the backend right now.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const response = await api.get('/reader/dashboard');
        if (active) {
          setDashboard(response.data);
          setErrorMsg('');
        }
      } catch (err) {
        if (active) {
          setErrorMsg(
            err.response?.data?.message ||
              'Unable to load your Reader Dashboard from the backend right now.'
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
  }, []);

  const scrollToJourney = useCallback(() => {
    setActiveTab('home');
    window.setTimeout(() => {
      journeyRef.current?.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'center',
      });
      setHighlightJourney(true);
      window.setTimeout(() => setHighlightJourney(false), 1800);
    }, 60);
  }, [prefersReducedMotion, setActiveTab]);

  const scrollToNotes = useCallback(() => {
    setActiveTab('home');
    window.setTimeout(() => {
      notesRef.current?.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'center',
      });
    }, 60);
  }, [prefersReducedMotion, setActiveTab]);

  useEffect(() => {
    if (loading || !dashboard) return undefined;
    if (location.hash === '#time-out-of-reality') {
      const timer = window.setTimeout(scrollToJourney, 40);
      return () => window.clearTimeout(timer);
    }
    if (location.hash === '#notes-you-have-left') {
      const timer = window.setTimeout(scrollToNotes, 40);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [loading, dashboard, location.hash, scrollToJourney, scrollToNotes]);

  const handleToggleFollow = async (authorId) => {
    if (followPendingIds[authorId]) return;
    setFollowPendingIds((prev) => ({ ...prev, [authorId]: true }));

    setDashboard((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        favouriteEscapeArtists: prev.favouriteEscapeArtists.map((author) =>
          author.id === authorId
            ? {
                ...author,
                following: !author.following,
                followersCount: author.followersCount + (author.following ? -1 : 1),
              }
            : author
        ),
      };
    });

    try {
      const res = await api.post(`/authors/${authorId}/follow`);
      setDashboard((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          favouriteEscapeArtists: prev.favouriteEscapeArtists.map((author) =>
            author.id === authorId
              ? {
                  ...author,
                  following: res.data.following,
                  followersCount: res.data.followersCount,
                }
              : author
          ),
        };
      });
    } catch {
      fetchDashboard();
    } finally {
      setFollowPendingIds((prev) => ({ ...prev, [authorId]: false }));
    }
  };

  const handleUpdateProgress = async (bookId, progressPercent) => {
    await api.post(`/reader/stories/${bookId}/progress`, {
      progressPercent,
      addHours: 0.3,
    });
    await fetchDashboard();
  };

  const handleSaveNote = async (payload) => {
    await api.post('/reader/notes', payload);
    await fetchDashboard();
  };

  const handleMarkNotificationRead = async (id) => {
    setDashboard((prev) => {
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
    setDashboard((prev) => {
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

  const handleOpenNote = (note) => {
    const matchedStory =
      dashboard?.storiesYouHaveLived?.find((s) => s.bookId === note.bookId) ||
      dashboard?.exploreBooks?.find((b) => b.id === note.bookId);

    if (matchedStory) {
      setHighlightedNote(note);
      setSelectedBook(matchedStory);
    }
  };

  const profile = dashboard?.profile;
  const displayName = profile?.fullName || user?.fullName || 'Wanderer';

  const pageBg = isDark ? 'bg-[#0B0A0C] text-[#F5F2EB]' : 'bg-[#F6EEDD] text-[#1F1712]';
  const glassCard = isDark
    ? 'bg-[#141015]/80 border-[#E5C158]/28 text-[#F5F2EB]'
    : 'bg-[#FFFBF1]/88 border-[#B98E28]/35 text-[#1F1712]';
  const subText = isDark ? 'text-[#9D8EC7]' : 'text-[#6A5A7E]';

  const revealProps = prefersReducedMotion
    ? {}
    : {
        initial: { opacity: 0, y: 18 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, amount: 'some' },
        transition: { duration: 0.48, ease: [0.22, 1, 0.36, 1] },
      };

  return (
    <div className={`relative min-h-screen w-full overflow-x-hidden font-body transition-colors duration-300 ${pageBg}`}>
      {isDark && <SparkleBackground />}

      {/* Ambient radial burgundy + champagne portal glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background: isDark
            ? 'radial-gradient(circle at 18% 12%, rgba(61, 16, 28, 0.45) 0%, transparent 45%), radial-gradient(circle at 82% 18%, rgba(229, 193, 88, 0.1) 0%, transparent 42%)'
            : 'radial-gradient(circle at 20% 10%, rgba(229, 193, 88, 0.18) 0%, transparent 48%), radial-gradient(circle at 85% 20%, rgba(157, 142, 199, 0.14) 0%, transparent 45%)',
        }}
      />

      {/* 1. Top Navigation & Sanctum Bar */}
      <ReaderTopBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        isDark={isDark}
        notifications={dashboard?.notifications || []}
        notificationsOpen={notificationsOpen}
        onToggleNotifications={() => setNotificationsOpen((prev) => !prev)}
        onMarkNotificationRead={handleMarkNotificationRead}
        onMarkAllRead={handleMarkAllRead}
        profile={profile}
        displayName={displayName}
        onOpenProfile={() => {
          setNotificationsOpen(false);
          setProfileOpen(true);
        }}
      />

      {/* Main Content */}
      <main className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-12">
        {loading ? (
          <div className="min-h-[55vh] flex flex-col items-center justify-center gap-3">
            <div className="h-10 w-10 rounded-full border-2 border-[#E5C158]/30 border-t-[#E5C158] animate-spin" />
            <p className="font-quest text-xs uppercase tracking-[0.22em] text-[#E5C158]">
              Opening Your Reading Sanctuary...
            </p>
          </div>
        ) : errorMsg ? (
          <div className={`rounded-3xl border p-8 text-center space-y-4 ${glassCard}`}>
            <p className="text-sm text-[#E05252]">{errorMsg}</p>
            <button
              type="button"
              onClick={fetchDashboard}
              className="rounded-full px-5 py-2 font-quest text-xs uppercase tracking-wider bg-[#E5C158] text-[#0B0A0C] font-semibold cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : activeTab === 'home' ? (
          <>
            {/* 2. Daily Welcome Banner */}
            <motion.section
              {...revealProps}
              className={`relative rounded-3xl border overflow-hidden p-6 sm:p-9 backdrop-blur-xl ${glassCard}`}
              style={{
                boxShadow: isDark
                  ? '0 24px 70px rgba(0,0,0,0.65), 0 0 42px rgba(229,193,88,0.1)'
                  : '0 20px 50px rgba(45,28,12,0.12)',
              }}
            >
              <GoldFiligreeCorner positionClass="top-3 left-3" />
              <GoldFiligreeCorner positionClass="top-3 right-3 rotate-90" />
              <GoldFiligreeCorner positionClass="bottom-3 right-3 rotate-180" />
              <GoldFiligreeCorner positionClass="bottom-3 left-3 -rotate-90" />

              <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
                <div className="space-y-4 max-w-2xl">
                  <div className="inline-flex items-center gap-2 rounded-full px-3.5 py-1 border border-[#E5C158]/30 bg-[#E5C158]/10 font-quest text-[10px] uppercase tracking-[0.24em] text-[#E5C158]">
                    <Sparkles className="w-3 h-3" />
                    <span>{profile?.tierLabel || 'Realm Explorer'}</span>
                  </div>

                  <h1 className="font-display text-3xl sm:text-5xl font-semibold leading-tight">
                    {getTimeGreeting()}, <span className="text-[#E5C158] italic">{displayName}</span>
                  </h1>

                  <blockquote className="space-y-1.5 border-l-2 border-[#E5C158]/55 pl-4">
                    <p className="font-display text-lg sm:text-2xl italic opacity-90 leading-relaxed">
                      &ldquo;{dashboard?.dailyWelcome?.quote}&rdquo;
                    </p>
                    <footer className={`font-quest text-xs uppercase tracking-[0.2em] ${subText}`}>
                      — {dashboard?.dailyWelcome?.quoteAuthor}
                    </footer>
                  </blockquote>
                </div>

                <OpenBookCenterpiece reducedMotion={prefersReducedMotion} />
              </div>
            </motion.section>

            {/* 3. Stories You Have Lived */}
            <motion.section {...revealProps}>
              <HorizontalShelf
                badge="Active & Completed Journeys"
                title="Stories You Have Lived"
                subtitle="Pick up where your lantern paused, or revisit realms you have completed."
                isDark={isDark}
              >
                {(dashboard?.storiesYouHaveLived || []).map((story) => (
                  <TiltCard
                    key={story.id}
                    onClick={() => {
                      setHighlightedNote(null);
                      setSelectedBook(story);
                    }}
                    className={`snap-start shrink-0 w-64 sm:w-72 rounded-2xl border overflow-hidden cursor-pointer transition-shadow duration-300 hover:shadow-[0_18px_40px_rgba(229,193,88,0.18)] ${glassCard}`}
                  >
                    <div
                      className="relative h-40 p-4 flex flex-col justify-between overflow-hidden"
                      style={{ background: story.coverGradient }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full px-2.5 py-1 bg-[#0B0A0C]/75 border border-[#E5C158]/35 font-quest text-[10px] uppercase tracking-wider text-[#E5C158]">
                          {story.genre}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-1 font-quest text-[10px] font-semibold uppercase tracking-wider ${
                            story.completed
                              ? 'bg-[#E5C158] text-[#0B0A0C]'
                              : 'bg-[#0B0A0C]/80 text-[#F5F2EB] border border-[#E5C158]/40'
                          }`}
                        >
                          {story.completed
                            ? '100% Escaped (Completed)'
                            : `${story.progressPercent}% Escaped`}
                        </span>
                      </div>

                      <div>
                        <div className="font-quest text-[10px] uppercase tracking-[0.2em] text-[#F5F2EB]/70">
                          Chapter {story.currentChapter} / {story.totalChapters}
                        </div>
                        <div className="mt-1.5 h-1.5 rounded-full bg-white/15 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#D4AF37] to-[#F5D77A]"
                            style={{ width: `${story.progressPercent}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="p-4 space-y-1.5">
                      <h3 className="font-display text-xl font-semibold leading-snug line-clamp-1">
                        {story.title}
                      </h3>
                      <p className={`text-xs ${subText}`}>{story.authorName}</p>
                      <div className="pt-2 flex items-center justify-between text-xs font-quest uppercase tracking-wider text-[#E5C158]">
                        <span>{story.completed ? 'Revisit Realm' : 'Resume Reading'}</span>
                        <BookOpen className="w-3.5 h-3.5" />
                      </div>
                    </div>
                  </TiltCard>
                ))}
              </HorizontalShelf>
            </motion.section>

            {/* 4. Your Favourite Escape Artist */}
            <motion.section {...revealProps}>
              <HorizontalShelf
                badge="Independent Guild Voices"
                title="Your Favourite Escape Artist"
                subtitle="Follow the independent storytellers crafting worlds you return to."
                isDark={isDark}
              >
                {(dashboard?.favouriteEscapeArtists || []).map((author) => (
                  <TiltCard
                    key={author.id}
                    className={`snap-start shrink-0 w-72 rounded-2xl border p-5 relative flex flex-col justify-between gap-4 backdrop-blur-xl ${glassCard}`}
                  >
                    <GoldFiligreeCorner positionClass="top-2 left-2" sizeClass="w-5 h-5" />
                    <div className="flex items-start gap-3.5">
                      <div
                        className="h-12 w-12 rounded-full flex items-center justify-center font-logo text-sm font-bold text-[#0B0A0C] shrink-0 shadow-[0_0_16px_rgba(229,193,88,0.28)]"
                        style={{ backgroundColor: author.accentColor || '#E5C158' }}
                      >
                        {author.avatarInitials}
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-display text-xl font-semibold leading-tight truncate">
                          {author.name}
                        </h3>
                        <p className="font-quest text-[10px] uppercase tracking-[0.18em] text-[#E5C158] mt-0.5">
                          {author.realmSpecialty}
                        </p>
                      </div>
                    </div>

                    <p className="text-xs opacity-80 leading-relaxed line-clamp-2">{author.bio}</p>

                    <div className="flex items-center justify-between gap-3 pt-1">
                      <span className={`font-quest text-[11px] ${subText}`}>
                        {author.followersCount.toLocaleString()} readers
                      </span>

                      <motion.button
                        type="button"
                        whileTap={prefersReducedMotion ? undefined : { scale: 0.94 }}
                        animate={
                          prefersReducedMotion
                            ? undefined
                            : { scale: author.following ? 1 : 1.02 }
                        }
                        transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                        disabled={Boolean(followPendingIds[author.id])}
                        onClick={() => handleToggleFollow(author.id)}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-quest text-[11px] uppercase tracking-wider border transition-colors cursor-pointer ${
                          author.following
                            ? 'bg-[#E5C158] text-[#0B0A0C] border-[#E5C158] font-semibold'
                            : isDark
                              ? 'border-[#E5C158]/40 text-[#E5C158] hover:bg-[#3D101C]/45'
                              : 'border-[#B98E28]/45 text-[#8B6211] hover:bg-[#F4E6C5]'
                        }`}
                      >
                        {author.following ? (
                          <>
                            <UserCheck className="w-3.5 h-3.5" />
                            <span>Following</span>
                          </>
                        ) : (
                          <>
                            <UserPlus className="w-3.5 h-3.5" />
                            <span>Follow</span>
                          </>
                        )}
                      </motion.button>
                    </div>
                  </TiltCard>
                ))}
              </HorizontalShelf>
            </motion.section>

            {/* 5. Time Out of Reality (3 Metric Cards) */}
            <motion.section
              id="time-out-of-reality"
              ref={journeyRef}
              {...revealProps}
              className={`space-y-4 rounded-3xl transition-all duration-500 ${
                highlightJourney ? 'ring-2 ring-[#E5C158] p-3 -m-3 shadow-[0_0_40px_rgba(229,193,88,0.28)]' : ''
              }`}
            >
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1.5 font-quest text-[10px] uppercase tracking-[0.24em] text-[#E5C158]">
                  <Compass className="w-3 h-3" />
                  Sanctuary Telemetry
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold">
                  Time Out of Reality
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {[
                  {
                    label: 'Total Escapes',
                    value: `${dashboard?.timeOutOfReality?.totalEscapes ?? 0} Books`,
                    detail: `${dashboard?.timeOutOfReality?.activeEscapes ?? 0} active · ${
                      dashboard?.timeOutOfReality?.completedEscapes ?? 0
                    } completed`,
                    Icon: BookOpen,
                  },
                  {
                    label: 'Hours Away',
                    value: `${dashboard?.timeOutOfReality?.hoursAway ?? 0} hrs`,
                    detail: 'Total immersed reading time in your sanctuary',
                    Icon: Clock,
                  },
                  {
                    label: 'Top Worlds',
                    value: dashboard?.timeOutOfReality?.topWorlds || 'Mythic Fantasy',
                    detail: 'Your most visited literary realm',
                    Icon: Globe2,
                  },
                ].map(({ label, value, detail, Icon }) => (
                  <TiltCard
                    key={label}
                    className={`relative rounded-2xl border p-6 overflow-hidden backdrop-blur-xl ${glassCard}`}
                  >
                    <GoldFiligreeCorner positionClass="top-2.5 left-2.5" sizeClass="w-6 h-6" />
                    <GoldFiligreeCorner positionClass="bottom-2.5 right-2.5 rotate-180" sizeClass="w-6 h-6" />

                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-2">
                        <div className="font-quest text-[11px] uppercase tracking-[0.22em] text-[#E5C158]">
                          {label}
                        </div>
                        <div className="font-display text-3xl sm:text-4xl font-semibold leading-none">
                          {value}
                        </div>
                        <p className={`text-xs pt-1 ${subText}`}>{detail}</p>
                      </div>
                      <span className="h-10 w-10 rounded-xl bg-[#E5C158]/15 border border-[#E5C158]/30 text-[#E5C158] flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5" />
                      </span>
                    </div>
                  </TiltCard>
                ))}
              </div>
            </motion.section>

            {/* 6. Notes You Have Left (Horizontal Scroll Row of Parchment Sticky Notes) */}
            <motion.section id="notes-you-have-left" ref={notesRef} {...revealProps}>
              <HorizontalShelf
                badge="Saved Highlights & Margin Scribbles"
                title="Notes You Have Left"
                subtitle="Click any parchment note to return straight to that passage."
                isDark={isDark}
              >
                {(dashboard?.notesYouHaveLeft || []).map((note, idx) => (
                  <motion.button
                    key={note.id}
                    type="button"
                    onClick={() => handleOpenNote(note)}
                    whileHover={
                      prefersReducedMotion
                        ? undefined
                        : { y: -6, rotate: idx % 2 === 0 ? -0.8 : 0.8 }
                    }
                    transition={{ type: 'spring', stiffness: 320, damping: 22 }}
                    className="group relative snap-start shrink-0 w-72 sm:w-80 text-left rounded-2xl p-5 border border-[#B98E28]/55 text-[#231811] shadow-[0_14px_32px_rgba(0,0,0,0.38)] overflow-hidden cursor-pointer"
                    style={{
                      background:
                        'linear-gradient(155deg, #F7EED7 0%, #ECDAB5 54%, #E0C999 100%)',
                    }}
                  >
                    {/* Subtle golden hover sweep */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                      style={{
                        background:
                          'linear-gradient(120deg, transparent 20%, rgba(255, 250, 224, 0.35) 50%, transparent 80%)',
                      }}
                    />

                    {/* Wax seal dot */}
                    <span
                      aria-hidden="true"
                      className="absolute top-3.5 right-3.5 h-5 w-5 rounded-full bg-[#6E1A2A] border border-[#D4AF37]/70 shadow-inner flex items-center justify-center"
                    >
                      <Feather className="w-2.5 h-2.5 text-[#F2D675]" />
                    </span>

                    <div className="relative z-10 space-y-2.5 pr-6">
                      <div className="font-quest text-[10px] uppercase tracking-[0.2em] text-[#7D5714] font-semibold">
                        {note.pageRef || 'Bookmark'} · {note.chapterTitle}
                      </div>

                      <p className="font-display italic text-lg leading-snug text-[#1F150E] line-clamp-3">
                        &ldquo;{note.quoteText}&rdquo;
                      </p>

                      {note.noteText && (
                        <p className="text-xs text-[#4F3B27] line-clamp-2">{note.noteText}</p>
                      )}

                      <div className="pt-2 border-t border-[#9B732D]/25 flex items-center justify-between text-[11px] font-semibold text-[#5E3F14]">
                        <span className="truncate">{note.bookTitle}</span>
                        <span className="font-quest text-[10px] uppercase tracking-wider shrink-0 ml-2">
                          Jump →
                        </span>
                      </div>
                    </div>
                  </motion.button>
                ))}
              </HorizontalShelf>
            </motion.section>
          </>
        ) : activeTab === 'explore' ? (
          <motion.section {...revealProps} className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 font-quest text-[10px] uppercase tracking-[0.24em] text-[#E5C158]">
                  <Library className="w-3 h-3" />
                  WANDERLIT Catalogue
                </span>
                <h1 className="font-display text-3xl sm:text-4xl font-semibold mt-1">
                  Explore Books
                </h1>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('home')}
                className="font-quest text-xs uppercase tracking-wider text-[#E5C158] hover:underline cursor-pointer"
              >
                ← Back to Home
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {(dashboard?.exploreBooks || []).map((book) => (
                <TiltCard
                  key={book.id}
                  onClick={() => {
                    setHighlightedNote(null);
                    setSelectedBook(book);
                  }}
                  className={`rounded-2xl border overflow-hidden cursor-pointer ${glassCard}`}
                >
                  <div className="h-36 p-4 flex flex-col justify-between" style={{ background: book.coverGradient }}>
                    <span className="self-start rounded-full px-2.5 py-1 bg-[#0B0A0C]/75 border border-[#E5C158]/35 font-quest text-[10px] uppercase tracking-wider text-[#E5C158]">
                      {book.genre}
                    </span>
                    <div className="font-quest text-[10px] uppercase tracking-wider text-[#F5F2EB]/80">
                      {book.totalChapters} Chapters · {book.readingMinutes} min
                    </div>
                  </div>
                  <div className="p-5 space-y-2">
                    <h3 className="font-display text-2xl font-semibold">{book.title}</h3>
                    <p className={`text-xs ${subText}`}>{book.authorName}</p>
                    <p className="text-xs opacity-80 leading-relaxed line-clamp-2">{book.blurb}</p>
                    <div className="pt-2 flex items-center justify-between font-quest text-[11px] uppercase tracking-wider text-[#E5C158]">
                      <span>{book.inLibrary ? `${book.progressPercent}% Escaped` : 'Start Journey'}</span>
                      <BookOpen className="w-4 h-4" />
                    </div>
                  </div>
                </TiltCard>
              ))}
            </div>
          </motion.section>
        ) : activeTab === 'shorts' ? (
          <motion.section {...revealProps} className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 font-quest text-[10px] uppercase tracking-[0.24em] text-[#E5C158]">
                  <Feather className="w-3 h-3" />
                  Ten-Minute Escapes
                </span>
                <h1 className="font-display text-3xl sm:text-4xl font-semibold mt-1">
                  Literary Shorts
                </h1>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('home')}
                className="font-quest text-xs uppercase tracking-wider text-[#E5C158] hover:underline cursor-pointer"
              >
                ← Back to Home
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {(dashboard?.shorts || []).map((shortItem) => (
                <TiltCard key={shortItem.id} className={`relative rounded-2xl border p-6 space-y-3 ${glassCard}`}>
                  <GoldFiligreeCorner positionClass="top-2.5 left-2.5" sizeClass="w-5 h-5" />
                  <div className="flex items-center justify-between font-quest text-[10px] uppercase tracking-wider text-[#E5C158]">
                    <span>{shortItem.genre}</span>
                    <span className={subText}>{shortItem.readTime}</span>
                  </div>
                  <h3 className="font-display text-2xl font-semibold">{shortItem.title}</h3>
                  <p className={`text-xs ${subText}`}>by {shortItem.authorName}</p>
                  <p className="font-display italic text-base opacity-85 leading-relaxed">
                    {shortItem.excerpt}
                  </p>
                </TiltCard>
              ))}
            </div>
          </motion.section>
        ) : (
          <motion.section {...revealProps} className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 font-quest text-[10px] uppercase tracking-[0.24em] text-[#E5C158]">
                  <Package className="w-3 h-3" />
                  Print &amp; Collector Editions
                </span>
                <h1 className="font-display text-3xl sm:text-4xl font-semibold mt-1">My Orders</h1>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('home')}
                className="font-quest text-xs uppercase tracking-wider text-[#E5C158] hover:underline cursor-pointer"
              >
                ← Back to Home
              </button>
            </div>

            <div className="space-y-4">
              {(dashboard?.orders || []).map((order) => (
                <div
                  key={order.id}
                  className={`rounded-2xl border p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${glassCard}`}
                >
                  <div className="space-y-1">
                    <div className="font-quest text-[11px] uppercase tracking-wider text-[#E5C158]">
                      Order {order.orderNumber} · {order.orderedAt}
                    </div>
                    <h3 className="font-display text-2xl font-semibold">{order.bookTitle}</h3>
                    <p className={`text-xs ${subText}`}>{order.format}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="font-quest text-sm font-semibold">{order.amount}</span>
                    <span className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 bg-[#E5C158]/15 border border-[#E5C158]/40 font-quest text-[11px] uppercase tracking-wider text-[#E5C158]">
                      <Check className="w-3.5 h-3.5" />
                      {order.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </motion.section>
        )}
      </main>

      {/* Immersive Reader Modal */}
      <AnimatePresence>
        {selectedBook && (
          <ImmersiveReaderModal
            key={`${selectedBook.bookId || selectedBook.id}-${highlightedNote?.id || 'none'}`}
            book={selectedBook}
            highlightedNote={highlightedNote}
            isDark={isDark}
            onClose={() => {
              setSelectedBook(null);
              setHighlightedNote(null);
            }}
            onUpdateProgress={handleUpdateProgress}
            onSaveNote={handleSaveNote}
          />
        )}
      </AnimatePresence>

      {/* My Corner Profile Drawer/Popover */}
      <MyCornerProfile
        isOpen={profileOpen}
        onClose={() => setProfileOpen(false)}
        profile={profile}
        onJumpToJourney={scrollToJourney}
        onJumpToNotes={scrollToNotes}
      />

      {/* Footer quick link to Account Sanctuary */}
      <footer className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-8 pt-2 flex flex-wrap items-center justify-between gap-3 text-xs opacity-70">
        <span>© 2026 WANDERLIT Reader Sanctuary</span>
        <button
          type="button"
          onClick={() => navigate('/account')}
          className="font-quest text-[11px] uppercase tracking-wider text-[#E5C158] hover:underline cursor-pointer"
        >
          Account &amp; Linked Providers
        </button>
      </footer>
    </div>
  );
}
