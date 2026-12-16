import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Bookmark,
  ChevronRight,
  Compass,
  Crown,
  Feather,
  LogOut,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { useAuth } from '../context/useAuth';
import { useTheme } from '../context/useTheme';
import BrandLogo from './BrandLogo';
import GoldFiligreeCorner from './GoldFiligreeCorner';

function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'WL';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function MyCornerProfile({
  isOpen,
  onClose,
  profile,
  onJumpToJourney,
  onJumpToNotes,
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const prefersReducedMotion = useReducedMotion();
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const [showTierBenefits, setShowTierBenefits] = useState(false);

  const displayName = profile?.fullName || user?.fullName || 'Wanderer';
  const displayEmail = profile?.email || user?.email || '';
  const tierLabel = profile?.tierLabel || 'Realm Explorer • Tier III';
  const level = profile?.level ?? 1;
  const xp = profile?.xp ?? 0;
  const nextLevelXp = profile?.nextLevelXp ?? 350;
  const avatarUrl = user?.profilePicture;

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const handleJourneyClick = () => {
    onClose();
    if (onJumpToJourney && location.pathname === '/dashboard') {
      onJumpToJourney();
    } else {
      navigate('/dashboard#time-out-of-reality');
    }
  };

  const handleNotesClick = () => {
    onClose();
    if (onJumpToNotes && location.pathname === '/dashboard') {
      onJumpToNotes();
    } else {
      navigate('/dashboard#notes-you-have-left');
    }
  };

  const handleSignOut = async () => {
    onClose();
    await logout();
    navigate('/login', { replace: true });
  };

  const cardVariants = {
    hidden: prefersReducedMotion
      ? { opacity: 0 }
      : { opacity: 0, scale: 0.96, y: -8 },
    visible: prefersReducedMotion
      ? { opacity: 1, transition: { duration: 0.01 } }
      : {
          opacity: 1,
          scale: 1,
          y: 0,
          transition: {
            duration: 0.28,
            ease: [0.22, 1, 0.36, 1],
            staggerChildren: 0.06,
            delayChildren: 0.04,
          },
        },
    exit: prefersReducedMotion
      ? { opacity: 0, transition: { duration: 0.01 } }
      : { opacity: 0, scale: 0.97, y: -6, transition: { duration: 0.18 } },
  };

  const rowVariants = {
    hidden: prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 },
    visible: prefersReducedMotion
      ? { opacity: 1, transition: { duration: 0.01 } }
      : { opacity: 1, y: 0, transition: { duration: 0.24, ease: 'easeOut' } },
  };

  const rowSurface = isDark
    ? 'bg-[#0B0A0C]/70 border-[#E5C158]/20 hover:border-[#E5C158]/60 hover:bg-[#3D101C]/35 text-[#F5F2EB]'
    : 'bg-[#FFFDF7]/85 border-[#B98E28]/30 hover:border-[#B98E28] hover:bg-[#F5E8C8]/75 text-[#1F1712]';

  const mutedText = isDark ? 'text-[#9D8EC7]' : 'text-[#6A5A7E]';

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-end p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="My Corner Profile"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0.01 : 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/55 backdrop-blur-sm"
          />

          {/* Ornate Glassmorphic Card */}
          <motion.section
            variants={cardVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className={`relative z-10 mt-14 sm:mt-16 w-full max-w-[390px] rounded-3xl border overflow-hidden p-5 sm:p-6 font-body ${
              isDark
                ? 'bg-[#141015]/92 border-[#E5C158]/30 text-[#F5F2EB]'
                : 'bg-[#FAF3E3]/95 border-[#B98E28]/45 text-[#1F1712]'
            } backdrop-blur-xl`}
            style={{
              boxShadow: isDark
                ? '0 28px 80px rgba(0, 0, 0, 0.78), 0 0 42px rgba(229, 193, 88, 0.16)'
                : '0 24px 60px rgba(45, 28, 12, 0.25), 0 0 32px rgba(212, 175, 55, 0.18)',
            }}
          >
            {/* Radial burgundy + gold glow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-20 -right-20 w-56 h-56 rounded-full opacity-45 blur-3xl"
              style={{
                background:
                  'radial-gradient(circle, rgba(229, 193, 88, 0.35), rgba(61, 16, 28, 0.45), transparent 72%)',
              }}
            />

            <GoldFiligreeCorner positionClass="top-2.5 left-2.5" sizeClass="w-6 h-6" />
            <GoldFiligreeCorner positionClass="top-2.5 right-2.5 rotate-90" sizeClass="w-6 h-6" />
            <GoldFiligreeCorner positionClass="bottom-2.5 right-2.5 rotate-180" sizeClass="w-6 h-6" />
            <GoldFiligreeCorner positionClass="bottom-2.5 left-2.5 -rotate-90" sizeClass="w-6 h-6" />

            <div className="relative z-10 space-y-4">
              {/* Top Crest Header */}
              <motion.div variants={rowVariants} className="flex items-center justify-between">
                <div className="inline-flex items-center gap-2">
                  <BrandLogo className="h-7 w-7" />
                  <div className="leading-none">
                    <span className="block font-logo text-[11px] font-bold tracking-[0.24em] text-[#E5C158]">
                      WANDERLIT
                    </span>
                    <span className={`block font-quest text-[9px] uppercase tracking-[0.22em] mt-0.5 ${mutedText}`}>
                      READER PASS
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close My Corner"
                  className={`p-1.5 rounded-full border transition-colors cursor-pointer ${
                    isDark
                      ? 'border-[#E5C158]/25 text-[#F5F2EB]/75 hover:text-[#E5C158] hover:border-[#E5C158]'
                      : 'border-[#B98E28]/35 text-[#4A3828] hover:text-[#9A6E14]'
                  }`}
                >
                  <X className="w-4 h-4" />
                </button>
              </motion.div>

              {/* Reader Identity Card */}
              <motion.div
                variants={rowVariants}
                className={`rounded-2xl border p-4 flex items-center gap-3.5 ${
                  isDark
                    ? 'bg-[#0B0A0C]/75 border-[#E5C158]/25'
                    : 'bg-[#FFFDF7]/90 border-[#B98E28]/35'
                }`}
              >
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={displayName}
                    className="h-12 w-12 rounded-full object-cover border border-[#E5C158]/50 shrink-0"
                  />
                ) : (
                  <div className="h-12 w-12 rounded-full flex items-center justify-center font-logo text-sm font-bold text-[#0B0A0C] bg-gradient-to-br from-[#F2D675] via-[#E5C158] to-[#B98E28] shadow-[0_0_16px_rgba(229,193,88,0.35)] shrink-0">
                    {getInitials(displayName)}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="font-display text-xl font-semibold leading-tight truncate">
                    {displayName}
                  </div>
                  <div className={`font-quest text-[10px] uppercase tracking-[0.18em] mt-1 ${mutedText}`}>
                    EMAIL ADDRESS
                  </div>
                  <div className="text-xs opacity-85 truncate">{displayEmail}</div>
                </div>
              </motion.div>

              {/* Menu Rows */}
              <div className="space-y-2.5">
                {/* My Journey */}
                <motion.button
                  variants={rowVariants}
                  type="button"
                  onClick={handleJourneyClick}
                  className={`group w-full rounded-2xl border px-3.5 py-3 flex items-center justify-between text-left transition-all duration-200 cursor-pointer ${rowSurface}`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <span className="h-9 w-9 rounded-xl flex items-center justify-center bg-[#E5C158]/15 border border-[#E5C158]/30 text-[#E5C158] shrink-0">
                      <Compass className="w-4 h-4" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold">My Journey</span>
                      <span className={`block text-xs truncate ${mutedText}`}>
                        Direct to Time out of Reality
                      </span>
                    </span>
                  </span>
                  <ChevronRight className="w-4 h-4 text-[#E5C158] shrink-0 transition-transform duration-200 group-hover:translate-x-1" />
                </motion.button>

                {/* Saved & Scribbled */}
                <motion.button
                  variants={rowVariants}
                  type="button"
                  onClick={handleNotesClick}
                  className={`group w-full rounded-2xl border px-3.5 py-3 flex items-center justify-between text-left transition-all duration-200 cursor-pointer ${rowSurface}`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <span className="h-9 w-9 rounded-xl flex items-center justify-center bg-[#9D8EC7]/15 border border-[#9D8EC7]/35 text-[#9D8EC7] shrink-0">
                      <Bookmark className="w-4 h-4" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold">Saved &amp; Scribbled</span>
                      <span className={`block text-xs truncate ${mutedText}`}>
                        Notes &amp; Bookmarks
                      </span>
                    </span>
                  </span>
                  <ChevronRight className="w-4 h-4 text-[#E5C158] shrink-0 transition-transform duration-200 group-hover:translate-x-1" />
                </motion.button>

                {/* Membership */}
                <motion.div
                  variants={rowVariants}
                  className={`rounded-2xl border px-3.5 py-3 transition-all duration-200 ${
                    isDark
                      ? 'bg-[#0B0A0C]/70 border-[#E5C158]/20'
                      : 'bg-[#FFFDF7]/85 border-[#B98E28]/30'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setShowTierBenefits((prev) => !prev)}
                    className="group w-full flex items-center justify-between text-left cursor-pointer"
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <span className="h-9 w-9 rounded-xl flex items-center justify-center bg-[#E5C158]/15 border border-[#E5C158]/30 text-[#E5C158] shrink-0">
                        <Crown className="w-4 h-4" />
                      </span>
                      <span className="min-w-0">
                        <span className="flex items-center gap-2">
                          <span className="text-sm font-semibold">Membership</span>
                          <span className="font-quest text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#E5C158]/18 text-[#E5C158] border border-[#E5C158]/35">
                            Lv {level}
                          </span>
                        </span>
                        <span className={`block text-xs truncate ${mutedText}`}>
                          {tierLabel}
                        </span>
                      </span>
                    </span>
                    <ChevronRight
                      className={`w-4 h-4 text-[#E5C158] shrink-0 transition-transform duration-200 ${
                        showTierBenefits ? 'rotate-90' : 'group-hover:translate-x-1'
                      }`}
                    />
                  </button>

                  {showTierBenefits && (
                    <div
                      className={`mt-3 pt-3 border-t text-xs space-y-2 ${
                        isDark ? 'border-[#E5C158]/15' : 'border-[#B98E28]/25'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className={mutedText}>Realm XP Progress</span>
                        <span className="font-quest text-[#E5C158]">
                          {xp} / {nextLevelXp} XP
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-[#E5C158]/15 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#D4AF37] to-[#F2D675]"
                          style={{ width: `${Math.min(100, Math.round((xp / nextLevelXp) * 100))}%` }}
                        />
                      </div>
                      <div className="flex items-center justify-between pt-1">
                        <span className="inline-flex items-center gap-1 text-[11px] opacity-80">
                          <Sparkles className="w-3 h-3 text-[#E5C158]" />
                          Synced notes &amp; early chapters unlocked
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            navigate('/account');
                          }}
                          className="font-quest text-[10px] uppercase tracking-wider text-[#E5C158] hover:underline cursor-pointer"
                        >
                          Manage
                        </button>
                      </div>
                    </div>
                  )}
                </motion.div>

                {/* Role Portals: Author Studio / Admin Console */}
                {Array.isArray(user?.roles) && user.roles.includes('AUTHOR') && (
                  <motion.button
                    variants={rowVariants}
                    type="button"
                    onClick={() => {
                      onClose();
                      navigate('/author');
                    }}
                    className={`group w-full rounded-2xl border px-3.5 py-3 flex items-center justify-between text-left transition-all duration-200 cursor-pointer ${rowSurface}`}
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <span className="h-9 w-9 rounded-xl flex items-center justify-center bg-[#E5C158]/15 border border-[#E5C158]/30 text-[#E5C158] shrink-0">
                        <Feather className="w-4 h-4" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold">Author Studio</span>
                        <span className={`block text-xs truncate ${mutedText}`}>
                          Manuscripts, Sales &amp; Promotions
                        </span>
                      </span>
                    </span>
                    <ChevronRight className="w-4 h-4 text-[#E5C158] shrink-0 transition-transform duration-200 group-hover:translate-x-1" />
                  </motion.button>
                )}

                {Array.isArray(user?.roles) && user.roles.includes('ADMIN') && (
                  <motion.button
                    variants={rowVariants}
                    type="button"
                    onClick={() => {
                      onClose();
                      navigate('/admin');
                    }}
                    className={`group w-full rounded-2xl border px-3.5 py-3 flex items-center justify-between text-left transition-all duration-200 cursor-pointer ${rowSurface}`}
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <span className="h-9 w-9 rounded-xl flex items-center justify-center bg-[#3D101C]/70 border border-[#E5C158]/40 text-[#E5C158] shrink-0">
                        <ShieldCheck className="w-4 h-4" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold">Admin Console</span>
                        <span className={`block text-xs truncate ${mutedText}`}>
                          Users, Approvals &amp; Gateway Config
                        </span>
                      </span>
                    </span>
                    <ChevronRight className="w-4 h-4 text-[#E5C158] shrink-0 transition-transform duration-200 group-hover:translate-x-1" />
                  </motion.button>
                )}

                {/* Preferences: Dark / Light Mode */}
                <motion.div
                  variants={rowVariants}
                  className={`rounded-2xl border px-3.5 py-3 flex items-center justify-between ${
                    isDark
                      ? 'bg-[#0B0A0C]/70 border-[#E5C158]/20'
                      : 'bg-[#FFFDF7]/85 border-[#B98E28]/30'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="h-9 w-9 rounded-xl flex items-center justify-center bg-[#E5C158]/15 border border-[#E5C158]/30 text-[#E5C158] shrink-0">
                      {isDark ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                    </span>
                    <div>
                      <div className="text-sm font-semibold">Preferences</div>
                      <div className={`text-xs ${mutedText}`}>
                        {isDark ? 'Dark Mode' : 'Light Mode'}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={!isDark}
                    aria-label="Toggle Dark or Light Mode"
                    onClick={toggleTheme}
                    className={`relative w-14 h-7 rounded-full p-1 transition-colors duration-200 cursor-pointer border ${
                      isDark
                        ? 'bg-[#211A24] border-[#E5C158]/40'
                        : 'bg-[#E5C158] border-[#B98E28]'
                    }`}
                  >
                    <motion.span
                      layout
                      transition={
                        prefersReducedMotion
                          ? { duration: 0.01 }
                          : { type: 'spring', stiffness: 450, damping: 28 }
                      }
                      className={`block w-5 h-5 rounded-full shadow-md flex items-center justify-center ${
                        isDark
                          ? 'bg-[#E5C158] text-[#0B0A0C] ml-0'
                          : 'bg-[#FFFDF7] text-[#9A6E14] ml-auto'
                      }`}
                    >
                      {isDark ? <Moon className="w-3 h-3" /> : <Sun className="w-3 h-3" />}
                    </motion.span>
                  </button>
                </motion.div>
              </div>

              {/* Sign Out Action */}
              <motion.div variants={rowVariants} className="pt-1">
                <button
                  type="button"
                  onClick={handleSignOut}
                  className={`w-full rounded-full py-2.5 px-4 border font-quest text-xs uppercase tracking-[0.18em] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                    isDark
                      ? 'border-[#E5C158]/35 text-[#E5C158] hover:bg-[#3D101C]/65 hover:border-[#E5C158]'
                      : 'border-[#B98E28]/50 text-[#7A530B] hover:bg-[#3D101C] hover:text-[#F5F2EB]'
                  }`}
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </motion.div>
            </div>
          </motion.section>
        </div>
      )}
    </AnimatePresence>
  );
}
