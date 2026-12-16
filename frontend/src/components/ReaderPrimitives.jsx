import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Sparkles,
  X,
} from 'lucide-react';
import {
  getSharedNotifications,
  markAllSharedNotificationsRead,
  markSharedNotificationRead,
  subscribeSharedNotifications,
} from '../services/notificationsStore';
import BrandLogo from './BrandLogo';
import GoldFiligreeCorner from './GoldFiligreeCorner';

const READER_NAV_TABS = [
  { id: 'home', label: 'Home' },
  { id: 'explore', label: 'Explore Books' },
  { id: 'shorts', label: 'Shorts' },
  { id: 'orders', label: 'My Orders' },
];

function getFirstName(fullName = '') {
  const trimmed = fullName.trim();
  if (!trimmed) return 'Wanderer';
  return trimmed.split(/\s+/)[0];
}

/** Custom SVG wax-sealed envelope icon matching WANDERLIT's literary dispatches theme. */
function WaxSealedEnvelopeIcon({ className = 'w-5 h-5' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Envelope body */}
      <rect
        x="2.5"
        y="4.5"
        width="19"
        height="14"
        rx="2.2"
        stroke="currentColor"
        strokeWidth="1.5"
        fill="currentColor"
        fillOpacity="0.08"
      />
      {/* Lower fold lines */}
      <path
        d="M3.4 17.6 9.3 12.2M20.6 17.6 14.7 12.2"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeOpacity="0.65"
      />
      {/* Top envelope flap */}
      <path
        d="M3 5.5 12 12.4 21 5.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Irregular crimson wax seal */}
      <path
        d="M12 9.4c.8-.3 1.7.1 2.2.7.7.2 1.2.9 1.1 1.7.4.7.2 1.6-.5 2.1-.2.8-.9 1.3-1.7 1.2-.7.4-1.6.2-2.1-.4-.8.2-1.6-.2-1.9-1-.6-.4-.8-1.3-.4-2-.3-.8.1-1.6.8-1.9.4-.6 1.2-.9 1.9-.6.2-.1.4.1.6.2Z"
        fill="#9B1B30"
        stroke="#E5C158"
        strokeWidth="0.9"
      />
      {/* Inner wax ring and gold emblem */}
      <circle
        cx="12"
        cy="12.4"
        r="1.95"
        fill="#7A1123"
        stroke="#F2D675"
        strokeWidth="0.65"
        strokeOpacity="0.85"
      />
      <circle cx="12" cy="12.4" r="0.65" fill="#F2D675" />
    </svg>
  );
}

/** Mouse-tracked 3D tilt card respecting prefers-reduced-motion. */
export function TiltCard({ children, className = '', onClick, style, disabled = false }) {
  const prefersReducedMotion = useReducedMotion();
  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);
  const springX = useSpring(rotateX, { stiffness: 260, damping: 24 });
  const springY = useSpring(rotateY, { stiffness: 260, damping: 24 });

  const handleMouseMove = (e) => {
    if (prefersReducedMotion || disabled) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    rotateX.set(-py * 7);
    rotateY.set(px * 8);
  };

  const handleMouseLeave = () => {
    rotateX.set(0);
    rotateY.set(0);
  };

  return (
    <motion.div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      whileHover={prefersReducedMotion || disabled ? undefined : { y: -4 }}
      style={{
        rotateX: prefersReducedMotion || disabled ? 0 : springX,
        rotateY: prefersReducedMotion || disabled ? 0 : springY,
        transformPerspective: 900,
        ...style,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/** Primary button with a champagne-gold light sweep on hover. */
export function GoldSweepButton({
  children,
  onClick,
  type = 'button',
  disabled = false,
  className = '',
}) {
  const prefersReducedMotion = useReducedMotion();
  const [hovered, setHovered] = useState(false);

  return (
    <motion.button
      type={type}
      disabled={disabled}
      onClick={onClick}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      whileHover={prefersReducedMotion || disabled ? undefined : { scale: 1.02 }}
      whileTap={prefersReducedMotion || disabled ? undefined : { scale: 0.98 }}
      className={`relative overflow-hidden rounded-full font-quest font-semibold uppercase tracking-[0.16em] text-[#0B0A0C] bg-gradient-to-r from-[#F2D675] via-[#E5C158] to-[#D4AF37] shadow-[0_0_20px_rgba(229,193,88,0.28)] hover:shadow-[0_0_28px_rgba(229,193,88,0.48)] transition-shadow cursor-pointer disabled:opacity-55 ${className}`}
    >
      {hovered && !disabled && !prefersReducedMotion && (
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12"
          style={{
            background:
              'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.42), transparent)',
          }}
          initial={{ left: '-55%' }}
          animate={{ left: '125%' }}
          transition={{ duration: 0.95, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}
      <span className="relative z-10 inline-flex items-center justify-center gap-2">
        {children}
      </span>
    </motion.button>
  );
}

/** Horizontal scroll shelf with edge gradient masks and smooth arrow controls. */
export function HorizontalShelf({ title, subtitle, badge, isDark, rightAction, children }) {
  const scrollerRef = useRef(null);

  const scrollByAmount = (direction) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * 340, behavior: 'smooth' });
  };

  const fadeBg = isDark ? 'from-[#0B0A0C]' : 'from-[#F6EEDD]';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          {badge && (
            <span className="inline-flex items-center gap-1.5 font-quest text-[10px] uppercase tracking-[0.24em] text-[#E5C158]">
              <Sparkles className="w-3 h-3" />
              {badge}
            </span>
          )}
          <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight">
            {title}
          </h2>
          {subtitle && (
            <p className={`text-xs sm:text-sm ${isDark ? 'text-[#9D8EC7]' : 'text-[#6A5A7E]'}`}>
              {subtitle}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          {rightAction}
          <button
            type="button"
            onClick={() => scrollByAmount(-1)}
            aria-label={`Scroll ${title} left`}
            className={`h-9 w-9 rounded-full border inline-flex items-center justify-center transition-colors cursor-pointer ${
              isDark
                ? 'bg-[#141015]/80 border-[#E5C158]/28 text-[#E5C158] hover:border-[#E5C158] hover:bg-[#3D101C]/45'
                : 'bg-[#FFFDF7]/90 border-[#B98E28]/35 text-[#8B6211] hover:border-[#B98E28] hover:bg-[#F4E6C5]'
            }`}
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollByAmount(1)}
            aria-label={`Scroll ${title} right`}
            className={`h-9 w-9 rounded-full border inline-flex items-center justify-center transition-colors cursor-pointer ${
              isDark
                ? 'bg-[#141015]/80 border-[#E5C158]/28 text-[#E5C158] hover:border-[#E5C158] hover:bg-[#3D101C]/45'
                : 'bg-[#FFFDF7]/90 border-[#B98E28]/35 text-[#8B6211] hover:border-[#B98E28] hover:bg-[#F4E6C5]'
            }`}
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="relative">
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-y-0 left-0 w-6 sm:w-10 z-10 bg-gradient-to-r ${fadeBg} to-transparent`}
        />
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-y-0 right-0 w-6 sm:w-10 z-10 bg-gradient-to-l ${fadeBg} to-transparent`}
        />

        <div
          ref={scrollerRef}
          className="flex gap-5 overflow-x-auto pb-3 pt-1 px-1 snap-x snap-mandatory scroll-smooth"
          style={{ scrollbarWidth: 'thin' }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}

/** Shared sticky Reader Top Navigation & Sanctum Bar. */
export function ReaderTopBar({
  activeTab,
  onSelectTab,
  isDark,
  notifications = [],
  notificationsOpen,
  onToggleNotifications,
  onMarkNotificationRead,
  onMarkAllRead,
  profile,
  displayName,
  onOpenProfile,
  profileTriggerLabel = null,
}) {
  const prefersReducedMotion = useReducedMotion();
  const firstName = getFirstName(displayName);
  const [sharedNotifs, setSharedNotifs] = useState(() => getSharedNotifications());

  useEffect(() => {
    return subscribeSharedNotifications(setSharedNotifs);
  }, []);

  const mergedNotifications = useMemo(() => {
    const seen = new Set();
    const combined = [];
    for (const n of [...sharedNotifs, ...notifications]) {
      const key = String(n.id ?? `${n.title}-${n.createdAt}`);
      if (!seen.has(key)) {
        seen.add(key);
        combined.push(n);
      }
    }
    return combined;
  }, [sharedNotifs, notifications]);

  const unreadCount = mergedNotifications.filter((n) => !n.read).length;
  const subText = isDark ? 'text-[#9D8EC7]' : 'text-[#6A5A7E]';

  return (
    <header className="sticky top-0 z-40 px-3 sm:px-6 pt-3 pb-2">
      <div
        className={`relative mx-auto max-w-7xl rounded-2xl border backdrop-blur-xl transition-colors ${
          isDark
            ? 'bg-[#141015]/85 border-[#E5C158]/30 shadow-[0_14px_38px_rgba(0,0,0,0.65)]'
            : 'bg-[#FFFBF1]/90 border-[#B98E28]/40 shadow-[0_12px_32px_rgba(45,28,12,0.12)]'
        }`}
      >
        <GoldFiligreeCorner positionClass="top-1.5 left-1.5" sizeClass="w-5 h-5" />
        <GoldFiligreeCorner positionClass="top-1.5 right-1.5 rotate-90" sizeClass="w-5 h-5" />

        <div className="relative z-10 flex items-center justify-between gap-3 px-4 sm:px-6 py-2.5">
          {/* Left Brand */}
          <button
            type="button"
            onClick={() => onSelectTab('home')}
            className="flex items-center gap-3 text-left group cursor-pointer shrink-0"
          >
            <BrandLogo
              className="h-10 w-10 sm:h-11 sm:w-11 transition-transform duration-300 group-hover:scale-105"
              glow
            />
            <span className="flex flex-col leading-none">
              <span className="font-logo text-sm sm:text-base font-bold tracking-[0.24em] text-[#E5C158]">
                WANDERLIT
              </span>
              <span className={`mt-1 font-quest text-[8px] sm:text-[9px] uppercase tracking-[0.26em] ${subText}`}>
                GET LOST BEYOND REALITY.
              </span>
            </span>
          </button>

          {/* Center Nav Tabs */}
          <nav aria-label="Reader navigation" className="hidden md:flex items-center gap-1 lg:gap-2">
            {READER_NAV_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onSelectTab(tab.id)}
                  className={`relative px-3.5 py-2 text-xs lg:text-sm font-medium tracking-wide transition-colors cursor-pointer ${
                    isActive
                      ? 'text-[#E5C158]'
                      : isDark
                        ? 'text-[#F5F2EB]/75 hover:text-[#F5F2EB]'
                        : 'text-[#3D2B1C]/75 hover:text-[#1F1712]'
                  }`}
                >
                  <span className="relative z-10">{tab.label}</span>
                  {isActive && (
                    <motion.span
                      layoutId={prefersReducedMotion ? undefined : 'readerNavUnderline'}
                      transition={
                        prefersReducedMotion
                          ? { duration: 0.01 }
                          : { type: 'spring', stiffness: 420, damping: 34 }
                      }
                      aria-hidden="true"
                      className="absolute bottom-0.5 left-3 right-3 h-[2px] rounded-full bg-gradient-to-r from-[#D4AF37] via-[#F2D675] to-[#D4AF37] shadow-[0_0_10px_rgba(229,193,88,0.75)]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right: Wax-Sealed Envelope Notifications & My Corner Trigger */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="relative">
              <button
                type="button"
                onClick={onToggleNotifications}
                aria-label="Toggle notifications"
                className={`relative h-10 w-10 rounded-full border inline-flex items-center justify-center transition-colors cursor-pointer ${
                  isDark
                    ? 'bg-[#0B0A0C]/75 border-[#E5C158]/30 text-[#E5C158] hover:border-[#E5C158]'
                    : 'bg-[#FFFDF7] border-[#B98E28]/40 text-[#8B6211] hover:border-[#B98E28]'
                }`}
              >
                <WaxSealedEnvelopeIcon className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 h-4 min-w-[16px] px-1 rounded-full bg-[#E5C158] text-[#0B0A0C] font-quest text-[10px] font-bold flex items-center justify-center shadow-[0_0_8px_rgba(229,193,88,0.85)]">
                    {unreadCount}
                  </span>
                )}
              </button>

              <AnimatePresence>
                {notificationsOpen && (
                  <motion.div
                    initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.97 }}
                    className={`absolute right-0 mt-2.5 w-80 max-w-[85vw] rounded-2xl border p-4 z-50 backdrop-blur-xl ${
                      isDark
                        ? 'bg-[#141015]/95 border-[#E5C158]/35 text-[#F5F2EB]'
                        : 'bg-[#FAF3E3]/98 border-[#B98E28]/45 text-[#1F1712]'
                    }`}
                    style={{ boxShadow: '0 22px 60px rgba(0,0,0,0.6)' }}
                  >
                    <div className="flex items-center justify-between pb-2.5 border-b border-[#E5C158]/20">
                      <span className="font-quest text-[11px] uppercase tracking-[0.2em] text-[#E5C158]">
                        Sanctuary Dispatches
                      </span>
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            markAllSharedNotificationsRead();
                            onMarkAllRead?.();
                          }}
                          className="font-quest text-[10px] uppercase tracking-wider text-[#9D8EC7] hover:text-[#E5C158] cursor-pointer"
                        >
                          Mark all read
                        </button>
                      )}
                    </div>

                    <div className="mt-2.5 space-y-2 max-h-64 overflow-y-auto">
                      {mergedNotifications.length === 0 ? (
                        <p className="text-xs opacity-70 py-3 text-center">No new dispatches.</p>
                      ) : (
                        mergedNotifications.map((notif) => (
                          <button
                            key={notif.id}
                            type="button"
                            onClick={() => {
                              markSharedNotificationRead(notif.id);
                              if (typeof notif.id === 'number') {
                                onMarkNotificationRead?.(notif.id);
                              }
                            }}
                            className={`w-full text-left rounded-xl border p-2.5 transition-colors cursor-pointer ${
                              notif.read
                                ? 'opacity-65 border-transparent'
                                : isDark
                                  ? 'bg-[#3D101C]/35 border-[#E5C158]/25'
                                  : 'bg-[#F3E5C2]/70 border-[#B98E28]/35'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-semibold">{notif.title}</span>
                              {!notif.read && (
                                <span className="h-2 w-2 rounded-full bg-[#E5C158] shrink-0" />
                              )}
                            </div>
                            <p className="text-[11px] opacity-80 mt-0.5 leading-snug">
                              {notif.message}
                            </p>
                          </button>
                        ))
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <button
              type="button"
              onClick={onOpenProfile}
              className={`inline-flex items-center gap-2.5 rounded-full pl-2 pr-3.5 py-1.5 border transition-all cursor-pointer ${
                isDark
                  ? 'bg-[#0B0A0C]/80 border-[#E5C158]/35 hover:border-[#E5C158] hover:bg-[#3D101C]/45'
                  : 'bg-[#FFFDF7] border-[#B98E28]/45 hover:border-[#B98E28] hover:bg-[#F5E8C8]'
              }`}
            >
              <span className="h-7 w-7 rounded-full bg-gradient-to-br from-[#F2D675] to-[#B98E28] text-[#0B0A0C] font-logo text-xs font-bold flex items-center justify-center">
                {firstName.slice(0, 1).toUpperCase()}
              </span>
              <span className="text-left leading-tight hidden sm:block">
                <span className="block text-xs font-semibold">
                  {profileTriggerLabel || firstName}
                </span>
                <span className="block font-quest text-[9px] uppercase tracking-wider text-[#E5C158]">
                  Lv {profile?.level ?? 1} · {profile?.xp ?? 0} XP
                </span>
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Tab Strip */}
        <div className="flex md:hidden items-center gap-1 overflow-x-auto px-3 pb-2.5">
          {READER_NAV_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectTab(tab.id)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 font-quest text-[11px] uppercase tracking-wider transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#E5C158] text-[#0B0A0C] font-semibold'
                    : isDark
                      ? 'text-[#F5F2EB]/75 border border-[#E5C158]/20'
                      : 'text-[#3D2B1C]/80 border border-[#B98E28]/30'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
}

/** Immersive Reader & 10-Page Free Preview Modal. */
export function ImmersiveReaderModal({
  book,
  highlightedNote,
  isDark,
  onClose,
  onUpdateProgress,
  onSaveNote,
}) {
  const prefersReducedMotion = useReducedMotion();
  const [progressValue, setProgressValue] = useState(book?.progressPercent ?? 0);
  const [previewPageIndex, setPreviewPageIndex] = useState(0);
  const [noteQuote, setNoteQuote] = useState('');
  const [noteBody, setNoteBody] = useState('');
  const [savingProgress, setSavingProgress] = useState(false);
  const [savingNote, setSavingNote] = useState(false);
  const [feedback, setFeedback] = useState('');

  if (!book) return null;

  const bookId = book.bookId || book.id;
  const previewPages = Array.isArray(book.previewPages) && book.previewPages.length > 0
    ? book.previewPages
    : null;
  const genreLabel = book.genre || book.realm || 'Literature';

  const handleSaveProgress = async () => {
    setSavingProgress(true);
    setFeedback('');
    try {
      await onUpdateProgress(bookId, progressValue);
      setFeedback('Reading progress saved to your sanctuary.');
    } finally {
      setSavingProgress(false);
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!noteQuote.trim()) return;
    setSavingNote(true);
    setFeedback('');
    try {
      await onSaveNote({
        bookId,
        chapterTitle: previewPages
          ? `Preview Page ${previewPageIndex + 1}`
          : `Chapter ${book.currentChapter || 1}`,
        quoteText: noteQuote.trim(),
        noteText: noteBody.trim(),
        pageRef: previewPages ? `Preview p. ${previewPageIndex + 1}` : `Progress ${progressValue}%`,
      });
      setNoteQuote('');
      setNoteBody('');
      setFeedback('Sticky note pinned to Saved & Scribbled.');
    } finally {
      setSavingNote(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Reading ${book.title}`}
    >
      <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />

      <motion.div
        initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: 8 }}
        className={`relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl border p-6 sm:p-8 ${
          isDark
            ? 'bg-[#141015]/95 border-[#E5C158]/35 text-[#F5F2EB]'
            : 'bg-[#FAF3E3]/98 border-[#B98E28]/45 text-[#1F1712]'
        } backdrop-blur-xl`}
        style={{
          boxShadow: '0 28px 90px rgba(0,0,0,0.8), 0 0 42px rgba(229,193,88,0.16)',
        }}
      >
        <GoldFiligreeCorner positionClass="top-3 left-3" />
        <GoldFiligreeCorner positionClass="top-3 right-3 rotate-90" />

        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E5C158]/20">
          <div>
            <span className="font-quest text-[10px] uppercase tracking-[0.24em] text-[#E5C158]">
              {genreLabel} · {book.authorName}
            </span>
            <h3 className="font-display text-3xl font-semibold mt-1">{book.title}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close reader"
            className="p-2 rounded-full border border-[#E5C158]/30 text-[#E5C158] hover:bg-[#3D101C]/40 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-5 pt-5">
          {highlightedNote && (
            <div
              className="rounded-2xl p-4 text-[#241911] border border-[#B98E28]/50 shadow-md"
              style={{
                background: 'linear-gradient(155deg, #F6ECD4 0%, #EADAB6 55%, #DFC99B 100%)',
              }}
            >
              <div className="font-quest text-[10px] uppercase tracking-[0.2em] text-[#7D5714]">
                Highlighted Passage · {highlightedNote.chapterTitle} ({highlightedNote.pageRef})
              </div>
              <p className="font-display italic text-lg mt-1.5 leading-relaxed">
                &ldquo;{highlightedNote.quoteText}&rdquo;
              </p>
              {highlightedNote.noteText && (
                <p className="text-xs text-[#4F3B27] mt-2">Note: {highlightedNote.noteText}</p>
              )}
            </div>
          )}

          {previewPages ? (
            <div
              className={`rounded-2xl border p-5 space-y-4 ${
                isDark ? 'bg-[#0B0A0C]/75 border-[#E5C158]/25' : 'bg-[#FFFDF7]/90 border-[#B98E28]/35'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-quest text-[10px] uppercase tracking-[0.22em] text-[#E5C158]">
                  10-Page Free Preview · Page {previewPageIndex + 1} of {previewPages.length}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={previewPageIndex === 0}
                    onClick={() => setPreviewPageIndex((p) => Math.max(0, p - 1))}
                    className="h-7 w-7 rounded-full border border-[#E5C158]/35 inline-flex items-center justify-center text-[#E5C158] disabled:opacity-40 cursor-pointer"
                    aria-label="Previous preview page"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={previewPageIndex >= previewPages.length - 1}
                    onClick={() => setPreviewPageIndex((p) => Math.min(previewPages.length - 1, p + 1))}
                    className="h-7 w-7 rounded-full border border-[#E5C158]/35 inline-flex items-center justify-center text-[#E5C158] disabled:opacity-40 cursor-pointer"
                    aria-label="Next preview page"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <p className="font-display text-xl italic leading-relaxed min-h-[5.5rem]">
                {previewPages[previewPageIndex]}
              </p>

              <div className="flex gap-1.5 pt-1">
                {previewPages.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setPreviewPageIndex(idx)}
                    aria-label={`Jump to preview page ${idx + 1}`}
                    className={`h-1.5 flex-1 rounded-full transition-colors cursor-pointer ${
                      idx === previewPageIndex ? 'bg-[#E5C158]' : 'bg-[#E5C158]/20'
                    }`}
                  />
                ))}
              </div>
            </div>
          ) : (
            <div
              className={`rounded-2xl border p-5 space-y-2 ${
                isDark ? 'bg-[#0B0A0C]/75 border-[#E5C158]/20' : 'bg-[#FFFDF7]/90 border-[#B98E28]/30'
              }`}
            >
              <div className="font-quest text-[10px] uppercase tracking-[0.22em] text-[#9D8EC7]">
                Chapter {book.currentChapter || 1} of {book.totalChapters}
              </div>
              <p className="font-display text-xl italic leading-relaxed">{book.samplePassage}</p>
              {book.blurb && <p className="text-xs opacity-75 pt-1">{book.blurb}</p>}
            </div>
          )}

          {/* Progress Control */}
          <div
            className={`rounded-2xl border p-4 space-y-3 ${
              isDark ? 'bg-[#0B0A0C]/65 border-[#E5C158]/20' : 'bg-[#FFFDF7]/85 border-[#B98E28]/30'
            }`}
          >
            <div className="flex items-center justify-between text-xs font-quest uppercase tracking-wider">
              <span className="text-[#E5C158]">Journey Progress</span>
              <span>
                {progressValue}% Escaped {progressValue >= 100 ? '(Completed)' : ''}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={progressValue}
              onChange={(e) => setProgressValue(Number(e.target.value))}
              className="w-full accent-[#E5C158] cursor-pointer"
            />
            <div className="flex justify-end">
              <GoldSweepButton
                disabled={savingProgress}
                onClick={handleSaveProgress}
                className="px-4 py-1.5 text-[11px]"
              >
                {savingProgress ? 'Saving...' : 'Update Progress'}
              </GoldSweepButton>
            </div>
          </div>

          {/* Leave a sticky note */}
          <form onSubmit={handleAddNote} className="space-y-2.5">
            <div className="font-quest text-[11px] uppercase tracking-[0.2em] text-[#E5C158]">
              Pin a New Parchment Note
            </div>
            <textarea
              rows={2}
              value={noteQuote}
              onChange={(e) => setNoteQuote(e.target.value)}
              placeholder="Save a favorite quote or line from this chapter..."
              className={`w-full rounded-xl border px-3.5 py-2 text-sm focus:outline-none focus:border-[#E5C158] ${
                isDark
                  ? 'bg-[#0B0A0C]/80 border-[#E5C158]/25 text-[#F5F2EB]'
                  : 'bg-[#FFFDF7] border-[#B98E28]/35 text-[#1F1712]'
              }`}
            />
            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                value={noteBody}
                onChange={(e) => setNoteBody(e.target.value)}
                placeholder="Optional reflection..."
                className={`flex-1 rounded-xl border px-3.5 py-2 text-sm focus:outline-none focus:border-[#E5C158] ${
                  isDark
                    ? 'bg-[#0B0A0C]/80 border-[#E5C158]/25 text-[#F5F2EB]'
                    : 'bg-[#FFFDF7] border-[#B98E28]/35 text-[#1F1712]'
                }`}
              />
              <button
                type="submit"
                disabled={savingNote || !noteQuote.trim()}
                className="inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2 font-quest text-[11px] uppercase tracking-wider border border-[#E5C158]/45 text-[#E5C158] hover:bg-[#3D101C]/45 disabled:opacity-50 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{savingNote ? 'Pinning...' : 'Pin Note'}</span>
              </button>
            </div>
          </form>

          {feedback && (
            <div className="rounded-xl border border-emerald-400/40 bg-emerald-950/40 px-3.5 py-2 text-xs text-emerald-200">
              {feedback}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
