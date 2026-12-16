import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Bookmark,
  BookOpen,
  CheckCircle2,
  Download,
  Feather,
  Layers,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/useAuth';
import { useTheme } from '../context/useTheme';
import GoldFiligreeCorner from './GoldFiligreeCorner';
import MyCornerProfile from './MyCornerProfile';
import {
  GoldSweepButton,
  HorizontalShelf,
  ReaderTopBar,
  TiltCard,
} from './ReaderPrimitives';
import SparkleBackground from './SparkleBackground';
import exploreHeroImg from '../assets/explore_hero.jpeg';
import fantasyCardImg from '../assets/category_card/Fantasy.jpeg';
import horrorCardImg from '../assets/category_card/Horror.jpeg';
import literatureCardImg from '../assets/category_card/Literature.jpeg';
import mysteryCardImg from '../assets/category_card/mystery.jpg';
import poetryCardImg from '../assets/category_card/poetry.jpeg';
import romanceCardImg from '../assets/category_card/romance.jpeg';
import selfHelpCardImg from '../assets/category_card/self-help.jpeg';

const WORLD_CATEGORY_IMAGES = {
  fantasy: { src: fantasyCardImg, positionClass: 'object-center' },
  horror: { src: horrorCardImg, positionClass: 'object-center' },
  literature: { src: literatureCardImg, positionClass: 'object-center' },
  fiction: { src: poetryCardImg, positionClass: 'object-top' },
  'non-fiction': { src: literatureCardImg, positionClass: 'object-bottom' },
  poetry: { src: poetryCardImg, positionClass: 'object-center' },
  romance: { src: romanceCardImg, positionClass: 'object-center' },
  'self-help': { src: selfHelpCardImg, positionClass: 'object-center' },
  mystery: { src: mysteryCardImg, positionClass: 'object-center' },
};

const QUICK_CHIPS = [
  { id: 'all', label: 'All Realms' },
  { id: 'new', label: 'New Arrivals' },
  { id: 'tamil-english', label: 'Tamil & English' },
  { id: 'Fantasy', label: 'Fantasy' },
  { id: 'Mystery', label: 'Mystery' },
  { id: 'Poetry', label: 'Poetry' },
];

function ExploreHeroArtwork({ featuredBook, onSelectBook, reducedMotion, isDark }) {
  return (
    <div className="relative h-72 sm:h-80 lg:h-[340px] w-full flex items-center justify-center">
      {/* Warm golden aura behind the hero showcase */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute w-72 h-72 rounded-full blur-3xl opacity-55"
        style={{
          background:
            'radial-gradient(circle, rgba(229, 193, 88, 0.34), rgba(61, 16, 28, 0.48), transparent 72%)',
        }}
      />

      {!reducedMotion && (
        <>
          <motion.span
            aria-hidden="true"
            animate={{ y: [-4, -18, -4], opacity: [0.35, 0.95, 0.35] }}
            transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
            className="pointer-events-none absolute top-4 left-6 z-20 w-1.5 h-1.5 rounded-full bg-[#E5C158] shadow-[0_0_10px_#E5C158]"
          />
          <motion.span
            aria-hidden="true"
            animate={{ y: [-2, -14, -2], opacity: [0.3, 0.9, 0.3] }}
            transition={{ duration: 4.3, repeat: Infinity, ease: 'easeInOut', delay: 0.9 }}
            className="pointer-events-none absolute top-10 right-8 z-20 w-1.5 h-1.5 rounded-full bg-[#9D8EC7] shadow-[0_0_10px_#9D8EC7]"
          />
          <motion.span
            aria-hidden="true"
            animate={{ y: [-3, -15, -3], opacity: [0.35, 0.9, 0.35] }}
            transition={{ duration: 3.9, repeat: Infinity, ease: 'easeInOut', delay: 1.5 }}
            className="pointer-events-none absolute bottom-16 right-10 z-20 w-1 h-1 rounded-full bg-[#F5F2EB] shadow-[0_0_8px_#E5C158]"
          />
        </>
      )}

      <TiltCard
        onClick={featuredBook ? () => onSelectBook(featuredBook) : undefined}
        className={`relative h-full w-full max-w-[360px] rounded-2xl border overflow-hidden ${
          featuredBook ? 'cursor-pointer' : ''
        } ${
          isDark
            ? 'border-[#E5C158]/40 bg-[#0B0A0C] shadow-[0_24px_56px_rgba(0,0,0,0.75),0_0_32px_rgba(229,193,88,0.18)]'
            : 'border-[#B98E28]/45 bg-[#1C1410] shadow-[0_20px_48px_rgba(45,28,12,0.22)]'
        }`}
      >
        <img
          src={exploreHeroImg}
          alt="Stacked gilded leather-bound books with an open illuminated volume in the WANDERLIT library"
          className="h-full w-full object-cover object-center transition-transform duration-700 hover:scale-[1.03]"
        />

        {/* Subtle warm gradient vignette */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(11,10,12,0.18) 0%, rgba(11,10,12,0.08) 45%, rgba(11,10,12,0.88) 100%)',
          }}
        />

        <GoldFiligreeCorner positionClass="top-2 left-2" sizeClass="w-5 h-5" />
        <GoldFiligreeCorner positionClass="top-2 right-2 rotate-90" sizeClass="w-5 h-5" />

        {featuredBook && (
          <div className="absolute inset-x-3 bottom-3 z-10 rounded-xl border border-[#E5C158]/35 bg-[#0B0A0C]/80 backdrop-blur-md px-3.5 py-2.5 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="font-quest text-[9px] uppercase tracking-[0.2em] text-[#E5C158]">
                Featured • 10-Page Free Preview
              </div>
              <div className="font-display text-base font-semibold text-[#F5F2EB] truncate">
                {featuredBook.title}
              </div>
            </div>
            <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-[#E5C158]/15 border border-[#E5C158]/45 px-2.5 py-1 font-quest text-[10px] uppercase tracking-wider text-[#F2D675]">
              <BookOpen className="w-3 h-3" />
              Read
            </span>
          </div>
        )}
      </TiltCard>
    </div>
  );
}

export default function ExploreBooksPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const prefersReducedMotion = useReducedMotion();
  const { user } = useAuth();
  const { isDark } = useTheme();
  const stacksRef = useRef(null);

  const [exploreData, setExploreData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [activeRealm, setActiveRealm] = useState(null);
  const [hoveredTint, setHoveredTint] = useState(null);
  const [quickChip, setQuickChip] = useState('all');

  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [downloadingBookId, setDownloadingBookId] = useState(null);

  const loadExploreData = useCallback(async () => {
    try {
      const response = await api.get('/reader/explore');
      setExploreData(response.data);
      setErrorMsg('');
    } catch (err) {
      setErrorMsg(
        err.response?.data?.message || 'Unable to load Explore Books catalog from the backend.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const response = await api.get('/reader/explore');
        if (active) {
          setExploreData(response.data);
          setErrorMsg('');
        }
      } catch (err) {
        if (active) {
          setErrorMsg(
            err.response?.data?.message || 'Unable to load Explore Books catalog from the backend.'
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

  const handleNavSelect = (tabId) => {
    if (tabId === 'home') {
      navigate('/dashboard');
    } else if (tabId === 'explore') {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    } else if (tabId === 'shorts') {
      navigate('/shorts');
    } else if (tabId === 'orders') {
      navigate('/dashboard?tab=orders');
    }
  };

  const handleChipClick = (chipId) => {
    setQuickChip(chipId);
    if (chipId === 'all' || chipId === 'new' || chipId === 'tamil-english') {
      setActiveRealm(null);
    } else {
      setActiveRealm(chipId);
    }
  };

  useEffect(() => {
    if (loading || !exploreData) return undefined;
    if (location.hash === '#collection-of-stacks') {
      const timer = window.setTimeout(() => {
        stacksRef.current?.scrollIntoView({
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
          block: 'start',
        });
      }, 60);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [loading, exploreData, location.hash, prefersReducedMotion]);

  const handleOpenWorldRack = (worldId) => {
    navigate(`/explore/world/${encodeURIComponent(worldId)}`);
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

  const handleDownloadPdf = async (book) => {
    if (!book?.bookId || downloadingBookId) return;
    setDownloadingBookId(book.bookId);
    try {
      const response = await api.get(`/reader/books/${book.bookId}/download`, {
        responseType: 'blob',
      });
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      const safeTitle = (book.title || 'wanderlit-edition')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-');
      anchor.href = url;
      anchor.download = `${safeTitle}.pdf`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.URL.revokeObjectURL(url);
    } finally {
      setDownloadingBookId(null);
    }
  };

  const filteredBooks = useMemo(() => {
    const all = exploreData?.catalogBooks || [];
    const q = searchQuery.trim().toLowerCase();

    return all.filter((book) => {
      if (activeRealm && book.realm.toLowerCase() !== activeRealm.toLowerCase()) {
        return false;
      }
      if (quickChip === 'new' && !book.newArrival) {
        return false;
      }
      if (quickChip === 'tamil-english' && !book.language.toLowerCase().includes('tamil')) {
        return false;
      }
      if (!q) return true;
      return (
        book.title.toLowerCase().includes(q) ||
        book.authorName.toLowerCase().includes(q) ||
        book.realm.toLowerCase().includes(q) ||
        book.language.toLowerCase().includes(q) ||
        book.blurb.toLowerCase().includes(q)
      );
    });
  }, [exploreData?.catalogBooks, searchQuery, activeRealm, quickChip]);

  const savedAndScribbledItems = useMemo(() => {
    if (!exploreData) return [];
    const notes = (exploreData.notes || []).map((n) => ({
      kind: 'note',
      key: `note-${n.id}`,
      note: n,
      bookId: n.bookId,
    }));
    const bookmarks = (exploreData.bookmarks || []).map((b) => ({
      kind: 'bookmark',
      key: `bookmark-${b.bookId}`,
      bookmark: b,
      bookId: b.bookId,
    }));
    const savedBooks = (exploreData.savedBooks || []).map((s) => ({
      kind: 'book',
      key: `saved-${s.id}`,
      story: s,
      bookId: s.bookId,
    }));
    return [...notes, ...bookmarks, ...savedBooks];
  }, [exploreData]);

  const purchasedStacks = useMemo(() => {
    const items = exploreData?.purchasedLibrary || [];
    const grouped = new Map();
    items.forEach((item) => {
      const list = grouped.get(item.stackName) || [];
      list.push(item);
      grouped.set(item.stackName, list);
    });
    return Array.from(grouped.entries()).map(([stackName, books]) => ({
      stackName,
      books,
    }));
  }, [exploreData?.purchasedLibrary]);

  const activeRealmObj = (exploreData?.worlds || []).find(
    (w) => w.name.toLowerCase() === (activeRealm || '').toLowerCase()
  );
  const effectiveTint = hoveredTint || activeRealmObj?.tintColor || '#E5C158';

  const profile = exploreData?.profile;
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
        transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
      };

  const openBookInReader = (book, note = null) => {
    if (!book) return;
    const bookId = book.bookId || book.id;
    const target = bookId
      ? `/explore/ambience?bookId=${encodeURIComponent(bookId)}`
      : '/explore/ambience';
    navigate(target, {
      state: { book, highlightedNote: note },
    });
  };

  const openByBookId = (bookId, note = null) => {
    const match =
      (exploreData?.catalogBooks || []).find((b) => b.id === bookId) ||
      (exploreData?.savedBooks || []).find((s) => s.bookId === bookId);
    if (match) {
      openBookInReader(match, note);
    }
  };

  return (
    <div className={`relative min-h-screen w-full overflow-x-hidden font-body transition-colors duration-300 ${pageBg}`}>
      {isDark && <SparkleBackground />}

      {/* Ambient radial gradient shifting softly with hovered/selected World & Vibe */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 transition-all duration-700"
        style={{
          background: isDark
            ? `radial-gradient(circle at 22% 14%, rgba(61, 16, 28, 0.48) 0%, transparent 46%), radial-gradient(circle at 78% 22%, ${effectiveTint}22 0%, transparent 48%)`
            : `radial-gradient(circle at 22% 14%, ${effectiveTint}24 0%, transparent 50%), radial-gradient(circle at 82% 20%, rgba(157, 142, 199, 0.14) 0%, transparent 46%)`,
        }}
      />

      {/* Top Navbar */}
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

      <main className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-14">
        {loading ? (
          <div className="min-h-[55vh] flex flex-col items-center justify-center gap-3">
            <div className="h-10 w-10 rounded-full border-2 border-[#E5C158]/30 border-t-[#E5C158] animate-spin" />
            <p className="font-quest text-xs uppercase tracking-[0.22em] text-[#E5C158]">
              Curating Your Literary Realms...
            </p>
          </div>
        ) : errorMsg ? (
          <div className={`rounded-3xl border p-8 text-center space-y-4 ${glassCard}`}>
            <p className="text-sm text-[#E05252]">{errorMsg}</p>
            <button
              type="button"
              onClick={loadExploreData}
              className="rounded-full px-5 py-2 font-quest text-xs uppercase tracking-wider bg-[#E5C158] text-[#0B0A0C] font-semibold cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : (
          <>
            {/* Section 1 — Hero Search & Floating Books */}
            <motion.section
              {...revealProps}
              className={`relative rounded-3xl border overflow-hidden p-6 sm:p-10 backdrop-blur-xl ${glassCard}`}
              style={{
                boxShadow: isDark
                  ? '0 26px 80px rgba(0,0,0,0.68), 0 0 46px rgba(229,193,88,0.1)'
                  : '0 22px 54px rgba(45,28,12,0.12)',
              }}
            >
              <GoldFiligreeCorner positionClass="top-3 left-3" />
              <GoldFiligreeCorner positionClass="top-3 right-3 rotate-90" />
              <GoldFiligreeCorner positionClass="bottom-3 right-3 rotate-180" />
              <GoldFiligreeCorner positionClass="bottom-3 left-3 -rotate-90" />

              <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                {/* Left: Heading + Search Bar + Quick Filter Chips */}
                <div className="lg:col-span-7 space-y-5">
                  <div className="space-y-2">
                    <span className="inline-flex items-center gap-1.5 font-quest text-[10px] uppercase tracking-[0.26em] text-[#E5C158]">
                      <Sparkles className="w-3 h-3" />
                      WANDERLIT Catalogue
                    </span>
                    <h1 className="font-display text-4xl sm:text-5xl font-semibold leading-tight">
                      Explore <span className="italic text-[#E5C158]">Books</span>
                    </h1>
                    <p className={`text-sm sm:text-base max-w-xl ${subText}`}>
                      Search independent worlds in Tamil and English—preview 10 pages free before you step inside.
                    </p>
                  </div>

                  {/* Glassmorphic Search Bar */}
                  <div
                    className={`relative flex items-center rounded-2xl border px-4 py-1.5 transition-all duration-300 ${
                      searchFocused
                        ? 'border-[#E5C158] shadow-[0_0_26px_rgba(229,193,88,0.32)]'
                        : isDark
                          ? 'border-[#E5C158]/30 bg-[#0B0A0C]/80'
                          : 'border-[#B98E28]/35 bg-[#FFFDF7]/95'
                    } ${isDark ? 'bg-[#0B0A0C]/80' : 'bg-[#FFFDF7]/95'}`}
                  >
                    <Search
                      className={`w-4 h-4 shrink-0 transition-colors ${
                        searchFocused ? 'text-[#E5C158]' : subText
                      }`}
                    />
                    <input
                      type="search"
                      value={searchQuery}
                      onFocus={() => setSearchFocused(true)}
                      onBlur={() => setSearchFocused(false)}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search by book title, independent author, or literary realm..."
                      aria-label="Search Explore Books"
                      className="w-full bg-transparent px-3 py-2.5 text-sm focus:outline-none placeholder:opacity-50"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        aria-label="Clear search"
                        className="p-1 text-[#9D8EC7] hover:text-[#E5C158] cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {/* Quick Filter Chips */}
                  <div className="flex flex-wrap items-center gap-2">
                    {QUICK_CHIPS.map((chip) => {
                      const isActive = quickChip === chip.id;
                      return (
                        <button
                          key={chip.id}
                          type="button"
                          onClick={() => handleChipClick(chip.id)}
                          className={`rounded-full px-3.5 py-1.5 font-quest text-[11px] uppercase tracking-wider border transition-all cursor-pointer ${
                            isActive
                              ? 'bg-[#E5C158] text-[#0B0A0C] border-[#E5C158] font-semibold shadow-[0_0_16px_rgba(229,193,88,0.35)]'
                              : isDark
                                ? 'border-[#E5C158]/25 text-[#F5F2EB]/80 hover:border-[#E5C158]/70 hover:text-[#E5C158]'
                                : 'border-[#B98E28]/35 text-[#4A3828] hover:border-[#B98E28]'
                          }`}
                        >
                          {chip.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Right: Explore Hero Book Stack Showcase */}
                <div className="lg:col-span-5">
                  <ExploreHeroArtwork
                    featuredBook={(exploreData?.newArrivals || exploreData?.catalogBooks || [])[0] || null}
                    onSelectBook={(book) => openBookInReader(book)}
                    reducedMotion={prefersReducedMotion}
                    isDark={isDark}
                  />
                </div>
              </div>
            </motion.section>

            {/* Section 2 — Worlds & Vibes */}
            <motion.section {...revealProps}>
              <HorizontalShelf
                badge="Atmospheric Realms"
                title="Worlds & Vibes"
                subtitle="Hover to shift the sanctuary ambience, or click any world to enter its traditional book rack."
                isDark={isDark}
              >
                {(exploreData?.worlds || []).map((world) => {
                  const worldSlugKey = String(world.id || world.name || '').toLowerCase();
                  const categoryArt =
                    WORLD_CATEGORY_IMAGES[worldSlugKey] || WORLD_CATEGORY_IMAGES.fantasy;
                  return (
                    <TiltCard
                      key={world.id}
                      onClick={() => handleOpenWorldRack(world.id)}
                      className={`group snap-start shrink-0 w-60 min-h-[268px] rounded-2xl border p-4 relative overflow-hidden cursor-pointer transition-all hover:border-[#E5C158] hover:shadow-[0_0_26px_rgba(229,193,88,0.28)] flex flex-col justify-between ${glassCard}`}
                      style={{
                        background: `linear-gradient(150deg, ${world.accentColor}CC 0%, #141015 88%)`,
                      }}
                    >
                      <img
                        src={categoryArt.src}
                        alt={world.name}
                        loading="lazy"
                        className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 opacity-85 ${categoryArt.positionClass}`}
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0"
                        style={{
                          background: `linear-gradient(180deg, rgba(11, 10, 12, 0.24) 0%, ${world.accentColor}66 44%, rgba(11, 10, 12, 0.95) 92%)`,
                        }}
                      />
                      <div
                        onMouseEnter={() => setHoveredTint(world.tintColor)}
                        onMouseLeave={() => setHoveredTint(null)}
                        className="relative z-10 flex h-full flex-col justify-between gap-20"
                      >
                        <div className="flex items-center justify-between">
                          <span
                            className="h-2.5 w-2.5 rounded-full shadow-[0_0_10px_currentColor]"
                            style={{ backgroundColor: world.tintColor, color: world.tintColor }}
                          />
                          <span className="rounded-full bg-[#0B0A0C]/65 backdrop-blur-md border border-[#E5C158]/30 px-2.5 py-0.5 font-quest text-[10px] uppercase tracking-wider text-[#F5F2EB]">
                            {world.bookCount} Titles
                          </span>
                        </div>
                        <div className="space-y-2">
                          <h3 className="font-display text-2xl font-semibold leading-tight text-[#F5F2EB] drop-shadow-sm">
                            {world.name}
                          </h3>
                          <p className="text-xs leading-relaxed line-clamp-2 text-[#F5F2EB]/82">
                            {world.subtitle}
                          </p>
                          <div className="pt-1 font-quest text-[10px] uppercase tracking-wider text-[#E5C158] group-hover:text-[#F6DC87] transition-colors">
                            Enter Book Rack →
                          </div>
                        </div>
                      </div>
                    </TiltCard>
                  );
                })}
              </HorizontalShelf>
            </motion.section>

            {/* Section 3 — Author's Selection (New Arrival Books + Active Filter Matches) */}
            <motion.section {...revealProps}>
              <HorizontalShelf
                badge="Independent Guild Voices"
                title="Author's Selection"
                subtitle={
                  activeRealm || searchQuery || quickChip !== 'all'
                    ? `Showing ${filteredBooks.length} matching editions across our independent shelf.`
                    : 'Freshly arrived independent releases with instant 10-page free previews.'
                }
                isDark={isDark}
              >
                {filteredBooks.length === 0 ? (
                  <div className={`w-full rounded-2xl border p-8 text-center space-y-3 ${glassCard}`}>
                    <p className="font-display text-2xl">
                      No manuscripts matched that realm or search.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        handleChipClick('all');
                      }}
                      className="font-quest text-xs uppercase tracking-wider text-[#E5C158] hover:underline cursor-pointer"
                    >
                      Show all new arrivals
                    </button>
                  </div>
                ) : (
                  filteredBooks.map((book, idx) => (
                    <TiltCard
                      key={`${book.id}-${book.title}-${idx}`}
                      onClick={() => openBookInReader(book)}
                      className={`snap-start shrink-0 w-72 sm:w-80 rounded-2xl border overflow-hidden flex flex-col justify-between cursor-pointer ${glassCard}`}
                    >
                      <div>
                        <div
                          className="relative h-40 p-4 flex flex-col justify-between"
                          style={{ background: book.coverGradient }}
                        >
                          <div className="flex items-center justify-between gap-2">
                            {book.newArrival ? (
                              <span className="rounded-full px-2.5 py-1 bg-[#E5C158] text-[#0B0A0C] font-quest text-[10px] font-bold uppercase tracking-wider">
                                NEW ARRIVAL
                              </span>
                            ) : (
                              <span className="rounded-full px-2.5 py-1 bg-[#0B0A0C]/75 border border-[#E5C158]/35 font-quest text-[10px] uppercase tracking-wider text-[#E5C158]">
                                {book.realm}
                              </span>
                            )}
                            <span className="font-quest text-[10px] uppercase tracking-wider text-[#F5F2EB]/80">
                              {book.language}
                            </span>
                          </div>

                          <div className="flex flex-wrap gap-1.5">
                            {book.formats.map((fmt) => (
                              <span
                                key={fmt}
                                className="rounded-full px-2 py-0.5 bg-[#0B0A0C]/75 border border-white/15 font-quest text-[9px] uppercase tracking-wider text-[#F5F2EB]/85"
                              >
                                {fmt}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="p-4 space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-quest text-[10px] uppercase tracking-wider text-[#E5C158]">
                              {book.realm}
                            </span>
                            <span className={`font-quest text-xs font-semibold ${subText}`}>
                              {book.price}
                            </span>
                          </div>
                          <h3 className="font-display text-2xl font-semibold leading-snug line-clamp-1">
                            {book.title}
                          </h3>
                          <p className={`text-xs ${subText}`}>{book.authorName}</p>
                          <p className="text-xs opacity-80 leading-relaxed line-clamp-2 pt-0.5">
                            {book.blurb}
                          </p>
                        </div>
                      </div>

                      <div className="px-4 pb-4 pt-1">
                        <GoldSweepButton
                          onClick={(e) => {
                            e.stopPropagation();
                            openBookInReader(book);
                          }}
                          className="w-full py-2.5 px-4 text-[11px]"
                        >
                          <BookOpen className="w-3.5 h-3.5" />
                          <span>10-Page Free Preview</span>
                        </GoldSweepButton>
                      </div>
                    </TiltCard>
                  ))
                )}
              </HorizontalShelf>
            </motion.section>

            {/* Section 4 — Saved & Scribbled (Sticky Notes, Bookmarks & Books) */}
            <motion.section id="saved-and-scribbled" {...revealProps}>
              <HorizontalShelf
                badge="Your Personal Marginalia"
                title="Saved & Scribbled"
                subtitle="Sticky notes, bookmarked chapters, and saved stories—click any card to jump right back in."
                isDark={isDark}
              >
                {savedAndScribbledItems.map((item, idx) => {
                  if (item.kind === 'note') {
                    const note = item.note;
                    return (
                      <motion.button
                        key={item.key}
                        type="button"
                        onClick={() => openByBookId(note.bookId, note)}
                        whileHover={
                          prefersReducedMotion
                            ? undefined
                            : { y: -6, rotate: idx % 2 === 0 ? -0.9 : 0.9 }
                        }
                        transition={{ type: 'spring', stiffness: 320, damping: 22 }}
                        className="group relative snap-start shrink-0 w-72 text-left rounded-2xl p-5 border border-[#B98E28]/55 text-[#231811] shadow-[0_14px_32px_rgba(0,0,0,0.38)] overflow-hidden cursor-pointer"
                        style={{
                          background:
                            'linear-gradient(155deg, #F7EED7 0%, #ECDAB5 54%, #E0C999 100%)',
                        }}
                      >
                        <span
                          aria-hidden="true"
                          className="absolute top-3.5 right-3.5 h-5 w-5 rounded-full bg-[#6E1A2A] border border-[#D4AF37]/70 flex items-center justify-center"
                        >
                          <Feather className="w-2.5 h-2.5 text-[#F2D675]" />
                        </span>
                        <div className="space-y-2 pr-6">
                          <div className="font-quest text-[10px] uppercase tracking-[0.2em] text-[#7D5714] font-semibold">
                            Sticky Note · {note.pageRef || 'Margin'}
                          </div>
                          <p className="font-display italic text-lg leading-snug line-clamp-3">
                            &ldquo;{note.quoteText}&rdquo;
                          </p>
                          <div className="pt-2 border-t border-[#9B732D]/25 flex items-center justify-between text-[11px] font-semibold text-[#5E3F14]">
                            <span className="truncate">{note.bookTitle}</span>
                            <span className="font-quest text-[10px] uppercase tracking-wider shrink-0 ml-2">
                              Jump →
                            </span>
                          </div>
                        </div>
                      </motion.button>
                    );
                  }

                  if (item.kind === 'bookmark') {
                    const bm = item.bookmark;
                    return (
                      <TiltCard
                        key={item.key}
                        onClick={() => openByBookId(bm.bookId)}
                        className={`snap-start shrink-0 w-64 rounded-2xl border p-5 relative flex flex-col justify-between gap-3 cursor-pointer ${glassCard}`}
                      >
                        <GoldFiligreeCorner positionClass="top-2 left-2" sizeClass="w-5 h-5" />
                        <div className="flex items-center justify-between">
                          <span className="inline-flex items-center gap-1.5 font-quest text-[10px] uppercase tracking-wider text-[#9D8EC7]">
                            <Bookmark className="w-3.5 h-3.5 text-[#E5C158]" />
                            Bookmark
                          </span>
                          <span className="font-quest text-[10px] text-[#E5C158]">
                            Ch. {bm.currentChapter}/{bm.totalChapters}
                          </span>
                        </div>
                        <div>
                          <h3 className="font-display text-xl font-semibold line-clamp-1">
                            {bm.bookTitle}
                          </h3>
                          <p className={`text-xs mt-0.5 ${subText}`}>{bm.authorName}</p>
                        </div>
                        <div className="font-quest text-[11px] uppercase tracking-wider text-[#E5C158]">
                          Resume at {bm.progressPercent}% →
                        </div>
                      </TiltCard>
                    );
                  }

                  const story = item.story;
                  return (
                    <TiltCard
                      key={item.key}
                      onClick={() => openBookInReader(story)}
                      className={`snap-start shrink-0 w-64 rounded-2xl border overflow-hidden cursor-pointer ${glassCard}`}
                    >
                      <div
                        className="h-24 p-3.5 flex items-end justify-between"
                        style={{ background: story.coverGradient }}
                      >
                        <span className="rounded-full px-2.5 py-0.5 bg-[#0B0A0C]/75 border border-[#E5C158]/35 font-quest text-[9px] uppercase tracking-wider text-[#E5C158]">
                          Saved Book
                        </span>
                        <span className="font-quest text-[10px] text-[#F5F2EB]">
                          {story.progressPercent}% Escaped
                        </span>
                      </div>
                      <div className="p-4 space-y-1">
                        <h3 className="font-display text-lg font-semibold line-clamp-1">
                          {story.title}
                        </h3>
                        <p className={`text-xs ${subText}`}>{story.authorName}</p>
                      </div>
                    </TiltCard>
                  );
                })}
              </HorizontalShelf>
            </motion.section>

            {/* Section 5 — Collection of Stacks (Purchased Library) */}
            <motion.section id="collection-of-stacks" ref={stacksRef} {...revealProps} className="space-y-6">
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1.5 font-quest text-[10px] uppercase tracking-[0.24em] text-[#E5C158]">
                  <Layers className="w-3 h-3" />
                  Purchased Library
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold">
                  Collection of Stacks
                </h2>
                <p className={`text-xs sm:text-sm ${subText}`}>
                  Editions you own—ready for instant online reading or offline PDF download.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {purchasedStacks.map((stack) => (
                  <div
                    key={stack.stackName}
                    className={`relative rounded-3xl border p-5 sm:p-6 space-y-4 backdrop-blur-xl ${glassCard}`}
                  >
                    <GoldFiligreeCorner positionClass="top-2.5 left-2.5" sizeClass="w-6 h-6" />
                    <GoldFiligreeCorner positionClass="bottom-2.5 right-2.5 rotate-180" sizeClass="w-6 h-6" />

                    <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E5C158]/20">
                      <div>
                        <span className="font-quest text-[10px] uppercase tracking-[0.22em] text-[#E5C158]">
                          Curated Stack
                        </span>
                        <h3 className="font-display text-2xl font-semibold">{stack.stackName}</h3>
                      </div>
                      <span className="rounded-full px-3 py-1 bg-[#E5C158]/15 border border-[#E5C158]/35 font-quest text-[10px] uppercase tracking-wider text-[#E5C158]">
                        {stack.books.length} {stack.books.length === 1 ? 'Volume' : 'Volumes'}
                      </span>
                    </div>

                    <div className="space-y-3.5">
                      {stack.books.map((book) => (
                        <TiltCard
                          key={`${stack.stackName}-${book.bookId}`}
                          onClick={() => openBookInReader(book)}
                          className={`rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer ${
                            isDark
                              ? 'bg-[#0B0A0C]/75 border-[#E5C158]/22'
                              : 'bg-[#FFFDF7]/90 border-[#B98E28]/30'
                          }`}
                        >
                          <div className="flex items-start gap-3.5 min-w-0">
                            <div
                              className="w-12 h-16 rounded-lg border border-[#E5C158]/40 shrink-0 shadow-md"
                              style={{ background: book.coverGradient }}
                            />
                            <div className="min-w-0 space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 bg-emerald-500/15 border border-emerald-400/35 font-quest text-[9px] uppercase tracking-wider text-emerald-300">
                                  <CheckCircle2 className="w-2.5 h-2.5" />
                                  Owned
                                </span>
                                <span className={`font-quest text-[10px] ${subText}`}>
                                  {book.editionLabel}
                                </span>
                              </div>
                              <h4 className="font-display text-xl font-semibold leading-tight truncate">
                                {book.title}
                              </h4>
                              <p className={`text-xs ${subText}`}>
                                {book.authorName} · Purchased {book.purchasedAt}
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            <GoldSweepButton
                              onClick={(e) => {
                                e.stopPropagation();
                                openBookInReader(book);
                              }}
                              className="px-4 py-2 text-[10px]"
                            >
                              <BookOpen className="w-3.5 h-3.5" />
                              <span>Read Now</span>
                            </GoldSweepButton>
                            <button
                              type="button"
                              disabled={downloadingBookId === book.bookId}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDownloadPdf(book);
                              }}
                              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 font-quest text-[10px] uppercase tracking-wider border transition-colors cursor-pointer disabled:opacity-50 ${
                                isDark
                                  ? 'border-[#E5C158]/40 text-[#E5C158] hover:bg-[#3D101C]/45'
                                  : 'border-[#B98E28]/45 text-[#8B6211] hover:bg-[#F4E6C5]'
                              }`}
                            >
                              <Download className="w-3.5 h-3.5" />
                              <span>
                                {downloadingBookId === book.bookId ? 'Preparing...' : 'Download PDF'}
                              </span>
                            </button>
                          </div>
                        </TiltCard>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </motion.section>
          </>
        )}
      </main>

      {/* My Corner Profile */}
      <MyCornerProfile
        isOpen={profileOpen}
        onClose={() => setProfileOpen(false)}
        profile={profile}
      />
    </div>
  );
}
