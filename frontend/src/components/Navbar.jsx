import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { LogOut, Menu, User, X } from 'lucide-react';
import { useAuth } from '../context/useAuth';
import BrandLogo from './BrandLogo';

const NAV_ITEMS = [
  { label: 'Home', targetId: 'home' },
  { label: 'Discover', targetId: 'discover' },
  { label: 'Reading Experience', targetId: 'experience' },
  { label: 'For Authors', targetId: 'authors' },
  { label: 'About', targetId: 'voices' },
];

export function OpenBookEmblem({ className = 'w-6 h-6' }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M16 8.5C13.2 6.6 8.8 6 4.5 7.1V23.4C8.8 22.3 13.2 22.9 16 24.8C18.8 22.9 23.2 22.3 27.5 23.4V7.1C23.2 6 18.8 6.6 16 8.5Z"
        stroke="#E5C158"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M16 8.5V24.8" stroke="#E5C158" strokeWidth="1.4" />
      <path
        d="M16 4.2L17.1 6.2L19.2 6.8L17.1 7.4L16 9.4L14.9 7.4L12.8 6.8L14.9 6.2L16 4.2Z"
        fill="#E5C158"
      />
    </svg>
  );
}

function NavFiligreeCorner({ positionClass }) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none hidden lg:block absolute w-5 h-5 text-[#E5C158]/60 ${positionClass}`}
    >
      <path
        d="M2 16V5C2 3.34315 3.34315 2 5 2H16"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
      <circle cx="5.2" cy="5.2" r="1.2" fill="currentColor" />
    </svg>
  );
}

export default function Navbar({ activeSection, onNavigate }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [hoveredId, setHoveredId] = useState(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const [signupHovered, setSignupHovered] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLinkClick = (targetId) => {
    setMobileOpen(false);
    onNavigate(targetId);
  };

  const handleLogout = async () => {
    setMobileOpen(false);
    await logout();
    navigate('/login');
  };

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-all duration-300 px-3 sm:px-6 ${
        isScrolled ? 'pt-1.5 pb-1' : 'pt-3 sm:pt-4 pb-2'
      }`}
    >
      <div
        className={`relative mx-auto max-w-7xl rounded-2xl border border-[#E5C158]/30 transition-all duration-300 ${
          isScrolled
            ? 'bg-[#141015]/90 backdrop-blur-2xl shadow-[0_18px_48px_rgba(0,0,0,0.72),0_0_28px_rgba(61,16,28,0.35)]'
            : 'bg-[#141015]/80 backdrop-blur-xl shadow-[0_14px_38px_rgba(0,0,0,0.55)]'
        }`}
      >
        {/* Dark burgundy subtle glass sheen */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-2xl"
          style={{
            background:
              'linear-gradient(90deg, rgba(61, 16, 28, 0.24) 0%, rgba(20, 16, 21, 0) 38%, rgba(61, 16, 28, 0.22) 100%)',
          }}
        />

        {/* Delicate SVG champagne gold corner filigree ornaments */}
        <NavFiligreeCorner positionClass="top-1.5 left-1.5" />
        <NavFiligreeCorner positionClass="top-1.5 right-1.5 rotate-90" />
        <NavFiligreeCorner positionClass="bottom-1.5 right-1.5 rotate-180" />
        <NavFiligreeCorner positionClass="bottom-1.5 left-1.5 -rotate-90" />

        {/* Luminous bottom gold accent line */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-8 -bottom-px h-px bg-gradient-to-r from-transparent via-[#E5C158]/80 to-transparent"
        />

        <div
          className={`relative z-10 flex items-center justify-between px-4 sm:px-6 lg:px-8 transition-all duration-300 ${
            isScrolled ? 'py-2' : 'py-2.5 sm:py-3'
          }`}
        >
          {/* Left Brand Lockup: Circular crest + WANDERLIT + GET LOST BEYOND REALITY. */}
          <button
            type="button"
            onClick={() => handleLinkClick('home')}
            aria-label="WANDERLIT Home"
            className="flex items-center gap-3 text-left group cursor-pointer shrink-0"
          >
            <BrandLogo
              className={`transition-all duration-300 group-hover:scale-105 ${
                isScrolled ? 'h-9 w-9 sm:h-10 sm:w-10' : 'h-10 w-10 sm:h-11 sm:w-11'
              }`}
              glow
            />
            <span className="flex flex-col leading-none">
              <span className="font-logo text-base sm:text-lg font-bold tracking-[0.24em] text-[#E5C158] drop-shadow-[0_0_10px_rgba(229,193,88,0.28)]">
                WANDERLIT
              </span>
              <span className="mt-1 font-quest text-[8px] sm:text-[9px] uppercase tracking-[0.26em] text-[#9D8EC7] group-hover:text-[#D4AF37] transition-colors">
                GET LOST BEYOND REALITY.
              </span>
            </span>
          </button>

          {/* Center Nav Links with shared Framer Motion underline & soft radial glow */}
          <nav
            aria-label="Primary navigation"
            onMouseLeave={() => setHoveredId(null)}
            className="hidden lg:flex items-center gap-1 xl:gap-2"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.targetId;
              const isHighlighted = hoveredId ? hoveredId === item.targetId : isActive;

              return (
                <button
                  key={item.targetId}
                  type="button"
                  onMouseEnter={() => setHoveredId(item.targetId)}
                  onClick={() => handleLinkClick(item.targetId)}
                  className={`relative px-3.5 py-2 text-xs xl:text-sm font-medium tracking-wide transition-colors duration-200 cursor-pointer ${
                    isActive
                      ? 'text-[#E5C158]'
                      : isHighlighted
                        ? 'text-[#F5F2EB]'
                        : 'text-[#F5F2EB]/75 hover:text-[#F5F2EB]'
                  }`}
                >
                  {isHighlighted && (
                    <motion.span
                      layoutId={prefersReducedMotion ? undefined : 'activeNavGlow'}
                      transition={
                        prefersReducedMotion
                          ? { duration: 0 }
                          : { type: 'spring', stiffness: 360, damping: 32 }
                      }
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 rounded-full"
                      style={{
                        background:
                          'radial-gradient(circle at 50% 60%, rgba(229, 193, 88, 0.16), rgba(157, 142, 199, 0.06) 65%, transparent 100%)',
                      }}
                    />
                  )}

                  <span className="relative z-10">{item.label}</span>

                  {isActive && (
                    <motion.span
                      layoutId={prefersReducedMotion ? undefined : 'activeNavUnderline'}
                      transition={
                        prefersReducedMotion
                          ? { duration: 0 }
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

          {/* Right Auth Actions */}
          <div className="hidden md:flex items-center gap-2.5 shrink-0">
            {user?.authenticated ? (
              <>
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-2 rounded-full px-4 py-2 font-quest text-xs uppercase tracking-[0.16em] text-[#E5C158] border border-[#E5C158]/50 hover:border-[#E5C158] hover:bg-[#3D101C]/45 hover:shadow-[0_0_18px_rgba(229,193,88,0.28)] transition-all duration-300"
                >
                  <User className="w-3.5 h-3.5" />
                  <span>{user.fullName?.split(' ')[0] || 'Sanctuary'}</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 font-quest text-xs uppercase tracking-[0.16em] text-[#F5F2EB]/85 border border-[#E5C158]/30 hover:border-[#E5C158]/70 hover:text-[#E5C158] transition-all duration-300 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <>
                <motion.div
                  whileHover={prefersReducedMotion ? undefined : { y: -1, scale: 1.02 }}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
                >
                  <Link
                    to="/login"
                    className="inline-flex items-center justify-center rounded-full px-5 py-2 font-quest text-xs font-medium uppercase tracking-[0.18em] text-[#E5C158] border border-[#E5C158]/50 hover:border-[#E5C158] hover:bg-[#3D101C]/45 hover:shadow-[0_0_18px_rgba(229,193,88,0.28)] transition-all duration-300"
                  >
                    LOGIN
                  </Link>
                </motion.div>

                <motion.div
                  onHoverStart={() => setSignupHovered(true)}
                  onHoverEnd={() => setSignupHovered(false)}
                  whileHover={prefersReducedMotion ? undefined : { y: -1, scale: 1.03 }}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
                >
                  <Link
                    to="/signup"
                    className="relative inline-flex items-center justify-center overflow-hidden rounded-full px-5 py-2 font-quest text-xs font-bold uppercase tracking-[0.18em] text-[#120D10] bg-gradient-to-r from-[#F2D675] via-[#E5C158] to-[#C69C2B] shadow-[0_0_22px_rgba(229,193,88,0.35),inset_0_1px_0_rgba(255,250,224,0.7)] hover:shadow-[0_0_32px_rgba(229,193,88,0.58)] transition-shadow duration-300"
                  >
                    {signupHovered && !prefersReducedMotion && (
                      <motion.span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12"
                        style={{
                          background:
                            'linear-gradient(90deg, transparent, rgba(255,255,255,0.42), transparent)',
                        }}
                        initial={{ left: '-60%' }}
                        animate={{ left: '130%' }}
                        transition={{
                          duration: 0.95,
                          repeat: Infinity,
                          ease: 'easeInOut',
                        }}
                      />
                    )}
                    <span className="relative z-10">SIGN UP</span>
                  </Link>
                </motion.div>
              </>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center rounded-xl p-2 text-[#E5C158] border border-[#E5C158]/30 bg-[#0B0A0C]/75 hover:border-[#E5C158]/70 transition-colors cursor-pointer"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Responsive Mobile Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
              animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, height: 'auto' }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
              transition={{ duration: prefersReducedMotion ? 0.01 : 0.25, ease: 'easeOut' }}
              className="lg:hidden overflow-hidden border-t border-[#E5C158]/20 bg-[#141015]/95 rounded-b-2xl"
            >
              <div className="px-5 py-4 space-y-4">
                <nav className="flex flex-col gap-1.5">
                  {NAV_ITEMS.map((item) => {
                    const isActive = activeSection === item.targetId;
                    return (
                      <button
                        key={item.targetId}
                        type="button"
                        onClick={() => handleLinkClick(item.targetId)}
                        className={`text-left rounded-xl px-3 py-2 text-sm font-medium transition-colors cursor-pointer ${
                          isActive
                            ? 'text-[#E5C158] bg-[#3D101C]/40 border border-[#E5C158]/25'
                            : 'text-[#F5F2EB]/85 hover:text-[#E5C158]'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </nav>

                <div className="flex items-center gap-3 pt-3 border-t border-[#E5C158]/15 md:hidden">
                  {user?.authenticated ? (
                    <>
                      <Link
                        to="/dashboard"
                        onClick={() => setMobileOpen(false)}
                        className="flex-1 text-center rounded-full px-4 py-2.5 font-quest text-xs uppercase tracking-[0.16em] text-[#E5C158] border border-[#E5C158]/50"
                      >
                        Dashboard
                      </Link>
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex-1 text-center rounded-full px-4 py-2.5 font-quest text-xs uppercase tracking-[0.16em] text-[#F5F2EB] border border-[#E5C158]/30 cursor-pointer"
                      >
                        Logout
                      </button>
                    </>
                  ) : (
                    <>
                      <Link
                        to="/login"
                        onClick={() => setMobileOpen(false)}
                        className="flex-1 text-center rounded-full px-4 py-2.5 font-quest text-xs font-medium uppercase tracking-[0.18em] text-[#E5C158] border border-[#E5C158]/50"
                      >
                        LOGIN
                      </Link>
                      <Link
                        to="/signup"
                        onClick={() => setMobileOpen(false)}
                        className="flex-1 text-center rounded-full px-4 py-2.5 font-quest text-xs font-bold uppercase tracking-[0.18em] text-[#120D10] bg-gradient-to-r from-[#F2D675] via-[#E5C158] to-[#C69C2B]"
                      >
                        SIGN UP
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
