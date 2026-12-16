import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Activity,
  Award,
  BarChart3,
  Bell,
  BookMarked,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  DollarSign,
  Edit3,
  Eye,
  Feather,
  FileText,
  Film,
  Flame,
  FolderPlus,
  Image as ImageIcon,
  Layers,
  Pin,
  Sparkles,
  Star,
  TrendingUp,
  Upload,
  UploadCloud,
  Users,
} from 'lucide-react';
import api from '../services/api';
import {
  getSharedNotifications,
  markAllSharedNotificationsRead,
  markSharedNotificationRead,
  subscribeSharedNotifications,
} from '../services/notificationsStore';
import { useAuth } from '../context/useAuth';
import { useTheme } from '../context/useTheme';
import heroAuthorFallback from '../assets/hero_author.jpeg';
import BrandLogo from './BrandLogo';
import GoldFiligreeCorner from './GoldFiligreeCorner';
import SparkleBackground from './SparkleBackground';
import { GoldSweepButton, HorizontalShelf, TiltCard } from './ReaderPrimitives';
import {
  AdminArchivistPassDrawer,
  AuthorRequestsModal,
  ManuscriptStudioModal,
} from './AdminPortalModals';

// Load hero_admin.jpeg via Vite ES module glob if present, falling back to hero_author.jpeg
const heroAdminModules = import.meta.glob('../assets/hero_admin.jpeg', {
  eager: true,
  import: 'default',
});
const heroAdminImg = heroAdminModules['../assets/hero_admin.jpeg'] || heroAuthorFallback;

const ADMIN_NAV_TABS = [
  { id: 'home', label: 'Home', targetId: 'admin-hero' },
  { id: 'workspace', label: 'Workspace', targetId: 'publishing-studio' },
  { id: 'publisher', label: 'Publisher', targetId: 'active-manuscripts' },
  { id: 'shorts', label: 'Shorts', route: '/shorts' },
  { id: 'analytics', label: 'Analytics', targetId: 'kpi-overview' },
];

const PAYMENT_OPTIONS = [
  'Credit / Debit Card',
  'UPI / Instant Pay',
  'Royalty Balance Deduction',
  'Studio Invoice (Net 15)',
];

const PROMO_VIDEO_MOODS = [
  'Cozy',
  'Mystery',
  'Horror',
  'Fantasy',
  'Romance',
  'Poetry',
  'Adventure',
];

const STAGE_META = {
  PUBLISHED: {
    label: 'Published',
    pillClass: 'bg-emerald-500/18 text-emerald-200 border-emerald-400/40',
  },
  PRE_ORDER: {
    label: 'Pre-order',
    pillClass: 'bg-[#E5C158]/20 text-[#F2D675] border-[#E5C158]/45',
  },
  IN_PRODUCTION: {
    label: 'In Production',
    pillClass: 'bg-[#9D8EC7]/22 text-[#D8CCF5] border-[#9D8EC7]/45',
  },
  UNDER_REVIEW: {
    label: 'Under Review',
    pillClass: 'bg-[#9D8EC7]/22 text-[#D8CCF5] border-[#9D8EC7]/45',
  },
  EDITING: {
    label: 'Editing',
    pillClass: 'bg-[#E5C158]/18 text-[#E5C158] border-[#E5C158]/45',
  },
  DRAFT: {
    label: 'Draft',
    pillClass: 'bg-[#3D101C]/75 text-[#F5F2EB]/90 border-[#E5C158]/30',
  },
};

function formatCompactNumber(value = 0) {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(1)}K`;
  return String(value);
}

function formatCurrency(value = 0) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(Number(value || 0));
}

function formatRelativeTime(isoString) {
  if (!isoString) return 'Recently edited';
  const diffMs = Date.now() - new Date(isoString).getTime();
  const diffMins = Math.max(1, Math.floor(diffMs / 60000));
  if (diffMins < 60) return `Edited ${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `Edited ${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  return `Edited ${diffDays}d ago`;
}

function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'AR';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();
  const { user } = useAuth();
  const { isDark } = useTheme();

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [activeNav, setActiveNav] = useState('workspace');
  const [catalogFilter, setCatalogFilter] = useState('ALL');
  const [catalogPage, setCatalogPage] = useState(1);
  const [catalogPageSize, setCatalogPageSize] = useState(6);
  const [customPageSizeInput, setCustomPageSizeInput] = useState('6');

  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [passOpen, setPassOpen] = useState(false);
  const [authorRequestsOpen, setAuthorRequestsOpen] = useState(false);
  const [approvingAuthorId, setApprovingAuthorId] = useState(null);
  const [studioModal, setStudioModal] = useState(null); // { mode, manuscript }
  const [toastMsg, setToastMsg] = useState('');

  // Promotion Studio Dropzone state
  const [promoDragActive, setPromoDragActive] = useState(false);
  const [promoBookTitle, setPromoBookTitle] = useState('');
  const [promoMediaType, setPromoMediaType] = useState('VIDEO');
  const [promoMood, setPromoMood] = useState('Cozy');
  const [promoFileObj, setPromoFileObj] = useState(null);
  const [promoFileName, setPromoFileName] = useState('');
  const [promoFileSize, setPromoFileSize] = useState('');
  const [promoCaption, setPromoCaption] = useState('');
  const [promoVideoUrl, setPromoVideoUrl] = useState('');
  const [promoSubmitting, setPromoSubmitting] = useState(false);

  // Needs Help for Promotion? state
  const [helpBookTitle, setHelpBookTitle] = useState('');
  const [paymentOption, setPaymentOption] = useState(PAYMENT_OPTIONS[0]);
  const [freeTrialApplied, setFreeTrialApplied] = useState(true);
  const [helpNotes, setHelpNotes] = useState('');
  const [helpSubmitting, setHelpSubmitting] = useState(false);
  const [sharedNotifications, setSharedNotifications] = useState(() => getSharedNotifications());

  useEffect(() => {
    return subscribeSharedNotifications(setSharedNotifications);
  }, []);

  const fileInputRef = useRef(null);

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? '' : prev));
    }, 3200);
  }, []);

  const loadDashboard = useCallback(async () => {
    try {
      const response = await api.get('/author/dashboard');
      setDashboard(response.data);
      setErrorMsg('');
      const firstTitle =
        response.data?.catalogBookshelf?.[0]?.title ||
        response.data?.draftPipeline?.[0]?.title ||
        'The Starlight Cartographer';
      setPromoBookTitle((prev) => prev || firstTitle);
      setHelpBookTitle((prev) => prev || firstTitle);
    } catch (err) {
      setErrorMsg(
        err.response?.data?.message ||
          'Unable to load the WANDERLIT Author Studio right now.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const response = await api.get('/author/dashboard');
        if (active) {
          setDashboard(response.data);
          setErrorMsg('');
          const firstTitle =
            response.data?.catalogBookshelf?.[0]?.title ||
            response.data?.draftPipeline?.[0]?.title ||
            'The Starlight Cartographer';
          setPromoBookTitle((prev) => prev || firstTitle);
          setHelpBookTitle((prev) => prev || firstTitle);
        }
      } catch (err) {
        if (active) {
          setErrorMsg(
            err.response?.data?.message ||
              'Unable to load the WANDERLIT Author Studio right now.'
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

  const scrollToSection = useCallback(
    (sectionId) => {
      const el = document.getElementById(sectionId);
      if (!el) return;
      el.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    },
    [prefersReducedMotion]
  );

  const handleNavClick = (tab) => {
    if (tab.route) {
      navigate(tab.route);
      return;
    }
    setActiveNav(tab.id);
    if (tab.targetId) {
      scrollToSection(tab.targetId);
    }
  };

  const handleMarkNotificationRead = async (id) => {
    markSharedNotificationRead(id);
    setDashboard((prev) =>
      prev
        ? {
            ...prev,
            notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
          }
        : prev
    );
    if (typeof id === 'number') {
      try {
        await api.post(`/reader/notifications/${id}/read`);
      } catch {
        // ignore
      }
    }
  };

  const handleMarkAllRead = async () => {
    markAllSharedNotificationsRead();
    setDashboard((prev) =>
      prev
        ? {
            ...prev,
            notifications: prev.notifications.map((n) => ({ ...n, read: true })),
          }
        : prev
    );
    try {
      await api.post('/reader/notifications/read-all');
    } catch {
      // ignore
    }
  };

  const handleCreateManuscript = async (payload) => {
    await api.post('/author/manuscripts', payload);
    await loadDashboard();
    showToast('New manuscript project added to your Publishing Studio.');
  };

  const handleUploadManuscript = async (payload) => {
    await api.post('/author/manuscripts/upload', payload);
    await loadDashboard();
    showToast('Manuscript uploaded and routed into the editorial queue.');
  };

  const handleUpdateManuscript = async (id, payload) => {
    await api.patch(`/author/manuscripts/${id}`, payload);
    await loadDashboard();
    showToast('Manuscript progress saved to the archive.');
  };

  const handleUpdateManuscriptStatus = async (id, payload) => {
    await api.patch(`/author/manuscripts/${id}/status`, payload);
    await loadDashboard();
    showToast('Editorial stage & seal updated.');
  };

  const handleApproveAuthor = async (requestId) => {
    setApprovingAuthorId(requestId);
    try {
      await api.post(`/admin/author-requests/${requestId}/approve`);
      await loadDashboard();
      showToast('Author onboarding request approved.');
    } catch (err) {
      showToast(err.response?.data?.message || 'Unable to approve author request.');
    } finally {
      setApprovingAuthorId(null);
    }
  };

  const handleTogglePinReview = async (reviewId) => {
    setDashboard((prev) =>
      prev
        ? {
            ...prev,
            readerReviews: prev.readerReviews.map((r) =>
              r.id === reviewId ? { ...r, pinned: !r.pinned } : r
            ),
          }
        : prev
    );
    try {
      await api.post(`/author/reviews/${reviewId}/pin`);
    } catch {
      loadDashboard();
    }
  };

  const handlePromoFileSelect = (file) => {
    if (!file) return;
    setPromoFileObj(file);
    setPromoFileName(file.name);
    const mb = (file.size / (1024 * 1024)).toFixed(1);
    setPromoFileSize(`${Math.max(0.1, Number(mb))} MB`);
    if (file.type.startsWith('image/') || /\.(png|jpe?g|webp|gif)$/i.test(file.name)) {
      setPromoMediaType('POSTER');
    } else {
      setPromoMediaType('VIDEO');
    }
  };

  const handlePromoDrop = (e) => {
    e.preventDefault();
    setPromoDragActive(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) handlePromoFileSelect(file);
  };

  const handlePromoUploadSubmit = async (e) => {
    e.preventDefault();
    if (!promoBookTitle.trim()) return;
    setPromoSubmitting(true);
    try {
      let resolvedVideoUrl = promoVideoUrl.trim() || null;
      if (promoMediaType === 'VIDEO' && promoFileObj && !resolvedVideoUrl) {
        const formData = new FormData();
        formData.append('file', promoFileObj);
        const uploadRes = await api.post('/reader/shorts/upload-video', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        resolvedVideoUrl = uploadRes.data?.videoUrl || null;
      }

      await api.post('/author/promotions', {
        bookTitle: promoBookTitle.trim(),
        mediaType: promoMediaType,
        fileName:
          promoFileName.trim() ||
          `${promoBookTitle.trim().toLowerCase().replace(/\s+/g, '-')}-${promoMediaType.toLowerCase()}.${
            promoMediaType === 'VIDEO' ? 'mp4' : 'jpg'
          }`,
        fileSizeLabel: promoFileSize || '12.4 MB',
        caption: promoCaption.trim(),
        videoUrl: resolvedVideoUrl,
        moods: promoMediaType === 'VIDEO' ? promoMood : null,
      });
      setPromoFileObj(null);
      setPromoFileName('');
      setPromoFileSize('');
      setPromoCaption('');
      setPromoVideoUrl('');
      await loadDashboard();
      showToast(
        promoMediaType === 'VIDEO'
          ? `Promo video (${promoMood}) submitted for Admin approval — feeds into Shorts once approved.`
          : 'Promotion poster published to WANDERLIT Studio.'
      );
    } catch (err) {
      showToast(err.response?.data?.message || 'Unable to upload promotion asset.');
    } finally {
      setPromoSubmitting(false);
    }
  };

  const handlePromoHelpSubmit = async (e) => {
    e.preventDefault();
    if (!helpBookTitle.trim()) return;
    setHelpSubmitting(true);
    try {
      await api.post('/author/promotion-requests', {
        bookTitle: helpBookTitle.trim(),
        paymentOption,
        freeTrialApplied,
        notes: helpNotes.trim(),
      });
      setHelpNotes('');
      await loadDashboard();
      showToast(
        freeTrialApplied
          ? '1 Video Free Trial activated! Studio concierge request submitted.'
          : 'Promotion studio assistance request submitted.'
      );
    } catch (err) {
      showToast(err.response?.data?.message || 'Unable to submit promotion request.');
    } finally {
      setHelpSubmitting(false);
    }
  };

  const profile = dashboard?.profile;
  const displayName = profile?.fullName || user?.fullName || 'Realm Archivist';
  const notifications = useMemo(() => {
    const serverList = dashboard?.notifications || [];
    const seen = new Set();
    const merged = [];
    for (const n of [...sharedNotifications, ...serverList]) {
      const key = String(n.id ?? `${n.title}-${n.createdAt}`);
      if (!seen.has(key)) {
        seen.add(key);
        merged.push(n);
      }
    }
    return merged;
  }, [sharedNotifications, dashboard?.notifications]);
  const unreadCount = notifications.filter((n) => !n.read).length;

  const catalogBooks = useMemo(() => {
    const list = dashboard?.catalogBookshelf || [];
    if (catalogFilter === 'ALL') return list;
    return list.filter((b) => b.stage === catalogFilter);
  }, [dashboard?.catalogBookshelf, catalogFilter]);

  const effectivePageSize = Math.max(1, Math.min(24, Number(catalogPageSize) || 6));
  const totalCatalogPages = Math.max(1, Math.ceil(catalogBooks.length / effectivePageSize));
  const safeCatalogPage = Math.min(catalogPage, totalCatalogPages);
  const catalogStartIdx = (safeCatalogPage - 1) * effectivePageSize;
  const paginatedCatalogBooks = catalogBooks.slice(
    catalogStartIdx,
    catalogStartIdx + effectivePageSize
  );

  const pageBg = isDark ? 'bg-[#0B0A0C] text-[#F5F2EB]' : 'bg-[#F6EEDD] text-[#1F1712]';
  const glassCard = isDark
    ? 'bg-[#141015]/80 border-[#E5C158]/28 text-[#F5F2EB]'
    : 'bg-[#FFFBF1]/88 border-[#B98E28]/35 text-[#1F1712]';
  const subText = isDark ? 'text-[#9D8EC7]' : 'text-[#6A5A7E]';
  const inputSurface = isDark
    ? 'bg-[#0B0A0C]/80 border-[#E5C158]/28 text-[#F5F2EB]'
    : 'bg-[#FFFDF7] border-[#B98E28]/35 text-[#1F1712]';

  const revealProps = prefersReducedMotion
    ? {}
    : {
        initial: { opacity: 0, y: 18 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, amount: 'some' },
        transition: { duration: 0.48, ease: [0.22, 1, 0.36, 1] },
      };

  const perf = dashboard?.performance || {};
  const kpi = dashboard?.kpis || {};
  const pendingAuthors = dashboard?.pendingAuthorRequests || [];

  return (
    <div
      className={`relative min-h-screen w-full overflow-x-hidden font-body transition-colors duration-300 ${pageBg}`}
    >
      {/* Floating champagne-gold sparkles */}
      {isDark && <SparkleBackground />}

      {/* Ambient radial burgundy + champagne portal glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background: isDark
            ? 'radial-gradient(circle at 20% 12%, rgba(61, 16, 28, 0.56) 0%, transparent 48%), radial-gradient(circle at 82% 20%, rgba(229, 193, 88, 0.14) 0%, transparent 44%), radial-gradient(circle at 50% 82%, rgba(61, 16, 28, 0.35) 0%, transparent 55%)'
            : 'radial-gradient(circle at 20% 12%, rgba(229, 193, 88, 0.2) 0%, transparent 48%), radial-gradient(circle at 82% 20%, rgba(157, 142, 199, 0.16) 0%, transparent 44%)',
        }}
      />

      {/* Toast Feedback */}
      <AnimatePresence>
        {toastMsg && (
          <motion.div
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
            className="fixed top-20 right-5 z-50 rounded-2xl border border-[#E5C158]/50 bg-[#141015]/95 backdrop-blur-xl px-4 py-3 text-xs text-[#F5F2EB] shadow-[0_14px_38px_rgba(0,0,0,0.65)] flex items-center gap-2.5"
          >
            <Sparkles className="w-4 h-4 text-[#E5C158] shrink-0" />
            <span>{toastMsg}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* =====================================================================
          TOP HALF — SECTION 1: TOP NAVIGATION BAR
      ====================================================================== */}
      <header className="sticky top-0 z-40 px-3 sm:px-6 pt-3 pb-2">
        <div
          className={`relative mx-auto max-w-7xl rounded-2xl border backdrop-blur-xl transition-colors ${
            isDark
              ? 'bg-[#141015]/85 border-[#E5C158]/28 shadow-[0_14px_38px_rgba(0,0,0,0.65)]'
              : 'bg-[#FFFBF1]/92 border-[#B98E28]/40 shadow-[0_12px_32px_rgba(45,28,12,0.12)]'
          }`}
        >
          <GoldFiligreeCorner positionClass="top-1.5 left-1.5" sizeClass="w-5 h-5" />
          <GoldFiligreeCorner positionClass="top-1.5 right-1.5 rotate-90" sizeClass="w-5 h-5" />

          <div className="relative z-10 flex items-center justify-between gap-3 px-4 sm:px-6 py-2.5">
            {/* Left Brand Lockup */}
            <button
              type="button"
              onClick={() => handleNavClick(ADMIN_NAV_TABS[0])}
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
                <span
                  className={`mt-1 font-quest text-[8px] sm:text-[9px] uppercase tracking-[0.26em] ${subText}`}
                >
                  GET LOST BEYOND REALITY.
                </span>
              </span>
            </button>

            {/* Center Nav Tabs with Framer Motion layoutId underline */}
            <nav aria-label="Admin portal navigation" className="hidden md:flex items-center gap-1 lg:gap-2">
              {ADMIN_NAV_TABS.map((tab) => {
                const isActive = activeNav === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleNavClick(tab)}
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
                        layoutId={prefersReducedMotion ? undefined : 'adminNavUnderline'}
                        transition={
                          prefersReducedMotion
                            ? { duration: 0.01 }
                            : { type: 'spring', stiffness: 420, damping: 34 }
                        }
                        aria-hidden="true"
                        className="absolute bottom-0.5 left-3 right-3 h-[2px] rounded-full bg-gradient-to-r from-[#D4AF37] via-[#F2D675] to-[#D4AF37] shadow-[0_0_12px_rgba(229,193,88,0.85)]"
                      />
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Right: Notification Bell & My Corner Profile Pill */}
            <div className="flex items-center gap-2.5 shrink-0">
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setNotificationsOpen((prev) => !prev)}
                  aria-label="Toggle editorial notifications"
                  className={`relative h-10 w-10 rounded-full border inline-flex items-center justify-center transition-colors cursor-pointer ${
                    isDark
                      ? 'bg-[#0B0A0C]/75 border-[#E5C158]/30 text-[#E5C158] hover:border-[#E5C158]'
                      : 'bg-[#FFFDF7] border-[#B98E28]/40 text-[#8B6211] hover:border-[#B98E28]'
                  }`}
                >
                  <Bell className="w-4 h-4" />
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
                      style={{ boxShadow: '0 22px 60px rgba(0,0,0,0.65)' }}
                    >
                      <div className="flex items-center justify-between pb-2.5 border-b border-[#E5C158]/20">
                        <span className="font-quest text-[11px] uppercase tracking-[0.2em] text-[#E5C158]">
                          Editorial Dispatches
                        </span>
                        {unreadCount > 0 && (
                          <button
                            type="button"
                            onClick={handleMarkAllRead}
                            className="font-quest text-[10px] uppercase tracking-wider text-[#9D8EC7] hover:text-[#E5C158] cursor-pointer"
                          >
                            Mark all read
                          </button>
                        )}
                      </div>

                      <div className="mt-2.5 space-y-2 max-h-64 overflow-y-auto">
                        {notifications.length === 0 ? (
                          <p className="text-xs opacity-70 py-3 text-center">No new dispatches.</p>
                        ) : (
                          notifications.map((notif) => (
                            <button
                              key={notif.id}
                              type="button"
                              onClick={() => handleMarkNotificationRead(notif.id)}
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
                onClick={() => {
                  setNotificationsOpen(false);
                  setPassOpen(true);
                }}
                className={`inline-flex items-center gap-2.5 rounded-full pl-2 pr-3.5 py-1.5 border transition-all cursor-pointer ${
                  isDark
                    ? 'bg-[#0B0A0C]/80 border-[#E5C158]/35 hover:border-[#E5C158] hover:bg-[#3D101C]/45'
                    : 'bg-[#FFFDF7] border-[#B98E28]/45 hover:border-[#B98E28] hover:bg-[#F5E8C8]'
                }`}
              >
                <span className="h-7 w-7 rounded-full bg-gradient-to-br from-[#F2D675] to-[#B98E28] text-[#0B0A0C] font-logo text-xs font-bold flex items-center justify-center">
                  {getInitials(displayName)}
                </span>
                <span className="text-left leading-tight hidden sm:block">
                  <span className="block text-xs font-semibold">My Corner</span>
                  <span className="block font-quest text-[9px] uppercase tracking-wider text-[#E5C158]">
                    Archivist Pass
                  </span>
                </span>
              </button>
            </div>
          </div>

          {/* Mobile Tab Strip */}
          <div className="flex md:hidden items-center gap-1 overflow-x-auto px-3 pb-2.5 no-scrollbar">
            {ADMIN_NAV_TABS.map((tab) => {
              const isActive = activeNav === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleNavClick(tab)}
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

      {/* Main Content */}
      <main className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-14">
        {loading ? (
          <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
            <div className="h-10 w-10 rounded-full border-2 border-[#E5C158]/30 border-t-[#E5C158] animate-spin" />
            <p className="font-quest text-xs uppercase tracking-[0.22em] text-[#E5C158]">
              Unlocking Editorial Portal...
            </p>
          </div>
        ) : errorMsg ? (
          <div className={`rounded-3xl border p-8 text-center space-y-4 ${glassCard}`}>
            <p className="text-sm text-[#E05252]">{errorMsg}</p>
            <GoldSweepButton onClick={loadDashboard} className="px-6 py-2.5 text-xs">
              Retry Connection
            </GoldSweepButton>
          </div>
        ) : (
          <>
            {/* ===============================================================
                TOP HALF — SECTION 2: ADMIN HERO BANNER & CTA
            ================================================================ */}
            <motion.section
              id="admin-hero"
              {...revealProps}
              className={`relative rounded-3xl border overflow-hidden p-6 sm:p-10 backdrop-blur-xl ${glassCard}`}
              style={{
                boxShadow: isDark
                  ? '0 26px 80px rgba(0,0,0,0.7), 0 0 48px rgba(229,193,88,0.12)'
                  : '0 22px 54px rgba(45,28,12,0.14)',
              }}
            >
              <GoldFiligreeCorner positionClass="top-3 left-3" />
              <GoldFiligreeCorner positionClass="top-3 right-3 rotate-90" />
              <GoldFiligreeCorner positionClass="bottom-3 right-3 rotate-180" />
              <GoldFiligreeCorner positionClass="bottom-3 left-3 -rotate-90" />

              {/* Soft burgundy & champagne radial glow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full blur-3xl opacity-45"
                style={{
                  background:
                    'radial-gradient(circle, rgba(61, 16, 28, 0.85), rgba(229, 193, 88, 0.14), transparent 72%)',
                }}
              />

              <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-7 space-y-5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 border border-[#E5C158]/35 bg-[#E5C158]/12 font-quest text-[10px] uppercase tracking-[0.24em] text-[#E5C158]">
                      <Sparkles className="w-3 h-3" />
                      <span>Author Studio · {displayName}</span>
                    </span>
                    {pendingAuthors.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setAuthorRequestsOpen(true)}
                        className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 border border-[#9D8EC7]/45 bg-[#9D8EC7]/15 font-quest text-[10px] uppercase tracking-wider text-[#9D8EC7] hover:border-[#E5C158] hover:text-[#E5C158] transition-colors cursor-pointer"
                      >
                        <Users className="w-3 h-3" />
                        <span>{pendingAuthors.length} Author Request(s)</span>
                      </button>
                    )}
                  </div>

                  <h1 className="font-display text-3xl sm:text-5xl lg:text-[52px] font-semibold leading-[1.08]">
                    Every Story Starts with a{' '}
                    <span className="italic text-[#E5C158]">Blank Page.</span> Let&apos;s Fill
                    Yours
                  </h1>

                  <p className={`text-sm sm:text-base max-w-2xl leading-relaxed ${subText}`}>
                    Shape manuscripts from quiet drafts to frontlist collector editions, steward
                    author voices across the WANDERLIT realm, and orchestrate reader engagement from
                    one luminous studio.
                  </p>

                  <div className="pt-1 flex flex-wrap items-center gap-4">
                    <GoldSweepButton
                      onClick={() => setStudioModal({ mode: 'create', manuscript: null })}
                      className="px-7 py-3.5 text-xs sm:text-sm"
                    >
                      <Feather className="w-4 h-4" />
                      <span>Start Writing</span>
                    </GoldSweepButton>

                    <button
                      type="button"
                      onClick={() => setStudioModal({ mode: 'upload', manuscript: null })}
                      className={`inline-flex items-center gap-2 rounded-full px-5 py-3 font-quest text-xs uppercase tracking-[0.16em] border transition-colors cursor-pointer ${
                        isDark
                          ? 'border-[#E5C158]/35 text-[#F5F2EB]/90 hover:border-[#E5C158] hover:bg-[#3D101C]/45'
                          : 'border-[#B98E28]/45 text-[#4A3828] hover:border-[#B98E28] hover:bg-[#F4E6C5]'
                      }`}
                    >
                      <Upload className="w-3.5 h-3.5 text-[#E5C158]" />
                      <span>Upload Manuscript</span>
                    </button>
                  </div>
                </div>

                {/* Right Editorial Showcase with hero_admin.jpeg + warm golden/burgundy framing + sparkles */}
                <div className="lg:col-span-5 relative flex items-center justify-center">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute w-72 h-72 rounded-full blur-3xl opacity-60"
                    style={{
                      background:
                        'radial-gradient(circle, rgba(229, 193, 88, 0.34), rgba(61, 16, 28, 0.55), transparent 72%)',
                    }}
                  />

                  {!prefersReducedMotion && (
                    <>
                      <motion.span
                        aria-hidden="true"
                        animate={{ y: [-4, -16, -4], opacity: [0.35, 0.95, 0.35] }}
                        transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
                        className="pointer-events-none absolute -top-2 left-8 z-20 w-2 h-2 rounded-full bg-[#E5C158] shadow-[0_0_12px_#E5C158]"
                      />
                      <motion.span
                        aria-hidden="true"
                        animate={{ y: [-3, -14, -3], opacity: [0.3, 0.9, 0.3] }}
                        transition={{
                          duration: 4.2,
                          repeat: Infinity,
                          ease: 'easeInOut',
                          delay: 0.8,
                        }}
                        className="pointer-events-none absolute top-10 right-6 z-20 w-1.5 h-1.5 rounded-full bg-[#9D8EC7] shadow-[0_0_10px_#9D8EC7]"
                      />
                      <motion.span
                        aria-hidden="true"
                        animate={{ y: [-3, -12, -3], opacity: [0.4, 0.95, 0.4] }}
                        transition={{
                          duration: 3.8,
                          repeat: Infinity,
                          ease: 'easeInOut',
                          delay: 1.5,
                        }}
                        className="pointer-events-none absolute bottom-10 left-6 z-20 w-1.5 h-1.5 rounded-full bg-[#F5F2EB] shadow-[0_0_10px_#E5C158]"
                      />
                    </>
                  )}

                  <TiltCard className="relative w-full max-w-[380px] h-72 sm:h-80 rounded-2xl border border-[#E5C158]/40 overflow-hidden bg-[#141015] shadow-[0_24px_60px_rgba(0,0,0,0.75),0_0_36px_rgba(229,193,88,0.18)]">
                    <img
                      src={heroAdminImg}
                      alt="WANDERLIT Editorial Portal showcase desk illuminated by candlelight and champagne gold"
                      className="h-full w-full object-cover object-center transition-transform duration-700 hover:scale-[1.03]"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0"
                      style={{
                        background:
                          'linear-gradient(180deg, rgba(61,16,28,0.22) 0%, rgba(11,10,12,0.12) 45%, rgba(11,10,12,0.9) 100%)',
                      }}
                    />
                    <GoldFiligreeCorner positionClass="top-2 left-2" sizeClass="w-5 h-5" />
                    <GoldFiligreeCorner positionClass="top-2 right-2 rotate-90" sizeClass="w-5 h-5" />

                    <div className="absolute inset-x-3 bottom-3 z-10 rounded-xl border border-[#E5C158]/35 bg-[#0B0A0C]/80 backdrop-blur-md px-3.5 py-2.5 flex items-center justify-between gap-3">
                      <div>
                        <div className="font-quest text-[9px] uppercase tracking-[0.2em] text-[#E5C158]">
                          Archivist Editorial Desk
                        </div>
                        <div className="font-display text-base font-semibold text-[#F5F2EB]">
                          {perf.totalManuscripts ?? 0} Active &amp; Published Folios
                        </div>
                      </div>
                      <span className="rounded-full px-2.5 py-1 bg-[#E5C158]/15 border border-[#E5C158]/40 font-quest text-[10px] uppercase tracking-wider text-[#F2D675]">
                        Live
                      </span>
                    </div>
                  </TiltCard>
                </div>
              </div>
            </motion.section>

            {/* ===============================================================
                TOP HALF — SECTION 3: PUBLISHING STUDIO & PERFORMANCE OVERVIEW
            ================================================================ */}
            <motion.section id="publishing-studio" {...revealProps} className="space-y-5">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                {/* Left Column: Interactive Publishing Studio */}
                <TiltCard
                  disabled
                  className={`lg:col-span-6 relative rounded-3xl border p-6 sm:p-7 backdrop-blur-xl flex flex-col justify-between gap-6 ${glassCard}`}
                >
                  <GoldFiligreeCorner positionClass="top-2.5 left-2.5" sizeClass="w-6 h-6" />
                  <GoldFiligreeCorner positionClass="top-2.5 right-2.5 rotate-90" sizeClass="w-6 h-6" />

                  <div className="space-y-1.5">
                    <span className="inline-flex items-center gap-1.5 font-quest text-[10px] uppercase tracking-[0.24em] text-[#E5C158]">
                      <Feather className="w-3 h-3" />
                      Creative Command
                    </span>
                    <h2 className="font-display text-2xl sm:text-3xl font-semibold">
                      Publishing Studio
                    </h2>
                    <p className={`text-xs sm:text-sm ${subText}`}>
                      Launch a fresh folio from scratch or ingest an author manuscript straight into
                      the editorial review pipeline.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <button
                      type="button"
                      onClick={() => setStudioModal({ mode: 'create', manuscript: null })}
                      className={`group rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                        isDark
                          ? 'bg-[#0B0A0C]/70 border-[#E5C158]/25 hover:border-[#E5C158] hover:bg-[#3D101C]/40'
                          : 'bg-[#FFFDF7] border-[#B98E28]/35 hover:border-[#B98E28] hover:bg-[#F5E8C8]/75'
                      }`}
                    >
                      <span className="h-10 w-10 rounded-xl bg-[#E5C158]/15 border border-[#E5C158]/35 text-[#E5C158] flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                        <FolderPlus className="w-5 h-5" />
                      </span>
                      <div className="font-display text-xl font-semibold">New Project</div>
                      <p className={`text-xs mt-1 ${subText}`}>
                        Draft chapters, set world metadata, and track word targets.
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setStudioModal({ mode: 'upload', manuscript: null })}
                      className={`group rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                        isDark
                          ? 'bg-[#0B0A0C]/70 border-[#9D8EC7]/30 hover:border-[#E5C158] hover:bg-[#3D101C]/40'
                          : 'bg-[#FFFDF7] border-[#B98E28]/35 hover:border-[#B98E28] hover:bg-[#F5E8C8]/75'
                      }`}
                    >
                      <span className="h-10 w-10 rounded-xl bg-[#9D8EC7]/15 border border-[#9D8EC7]/35 text-[#9D8EC7] flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                        <UploadCloud className="w-5 h-5" />
                      </span>
                      <div className="font-display text-xl font-semibold">Upload Manuscript</div>
                      <p className={`text-xs mt-1 ${subText}`}>
                        Import .DOCX, .PDF, .TXT, or .MD for layout &amp; review.
                      </p>
                    </button>
                  </div>

                  <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
                    <GoldSweepButton
                      onClick={() => setStudioModal({ mode: 'create', manuscript: null })}
                      className="px-6 py-3 text-xs w-full sm:w-auto"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Start Writing / Upload</span>
                    </GoldSweepButton>
                    <button
                      type="button"
                      onClick={() => setAuthorRequestsOpen(true)}
                      className="font-quest text-[11px] uppercase tracking-wider text-[#9D8EC7] hover:text-[#E5C158] transition-colors cursor-pointer"
                    >
                      {pendingAuthors.length} Pending Author Approvals →
                    </button>
                  </div>
                </TiltCard>

                {/* Right Column: Performance Overview Metric Cards */}
                <div className="lg:col-span-6 flex flex-col justify-between gap-4">
                  <div className="flex items-end justify-between">
                    <div>
                      <span className="inline-flex items-center gap-1.5 font-quest text-[10px] uppercase tracking-[0.24em] text-[#E5C158]">
                        <TrendingUp className="w-3 h-3" />
                        Studio Telemetry
                      </span>
                      <h2 className="font-display text-2xl sm:text-3xl font-semibold">
                        Performance Overview
                      </h2>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1">
                    {[
                      {
                        label: 'Total Books',
                        value: perf.totalManuscripts ?? 0,
                        detail: 'Across drafts, proofs & catalog',
                        Icon: BookOpen,
                        accent: 'text-[#E5C158]',
                      },
                      {
                        label: 'Monthly Views',
                        value: formatCompactNumber(perf.totalViews ?? 0),
                        detail: '+18.4% vs previous cycle',
                        Icon: Eye,
                        accent: 'text-[#9D8EC7]',
                      },
                      {
                        label: 'Royalties',
                        value: formatCurrency(perf.totalRoyalties ?? 0),
                        detail: 'Direct 100% creator ledger',
                        Icon: DollarSign,
                        accent: 'text-[#E5C158]',
                      },
                      {
                        label: 'Avg. Rating',
                        value: `${(perf.averageRating ?? 4.8).toFixed(1)} ★`,
                        detail: 'Verified reader acclaim',
                        Icon: Star,
                        accent: 'text-[#F2D675]',
                      },
                    ].map(({ label, value, detail, Icon, accent }) => (
                      <TiltCard
                        key={label}
                        className={`relative rounded-2xl border p-5 overflow-hidden backdrop-blur-xl flex flex-col justify-between ${glassCard}`}
                      >
                        <GoldFiligreeCorner positionClass="top-2 left-2" sizeClass="w-5 h-5" />
                        <div className="flex items-start justify-between gap-3">
                          <span className="font-quest text-[11px] uppercase tracking-[0.2em] text-[#E5C158]">
                            {label}
                          </span>
                          <span className="h-9 w-9 rounded-xl bg-[#E5C158]/15 border border-[#E5C158]/30 text-[#E5C158] flex items-center justify-center shrink-0">
                            <Icon className="w-4 h-4" />
                          </span>
                        </div>
                        <div className="pt-3">
                          <div className={`font-display text-3xl sm:text-4xl font-semibold ${accent}`}>
                            {value}
                          </div>
                          <p className={`text-xs mt-1 ${subText}`}>{detail}</p>
                        </div>
                      </TiltCard>
                    ))}
                  </div>
                </div>
              </div>
            </motion.section>

            {/* ===============================================================
                TOP HALF — SECTION 4: DRAFT PIPELINE
            ================================================================ */}
            <motion.section id="draft-pipeline" {...revealProps} className="space-y-5">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div className="space-y-1">
                  <span className="inline-flex items-center gap-1.5 font-quest text-[10px] uppercase tracking-[0.24em] text-[#E5C158]">
                    <FileText className="w-3 h-3" />
                    Works in Progress
                  </span>
                  <h2 className="font-display text-2xl sm:text-3xl font-semibold">
                    Draft Pipeline
                  </h2>
                  <p className={`text-xs sm:text-sm ${subText}`}>
                    Live word counts, chapter progress bars, and immediate resume access.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setStudioModal({ mode: 'create', manuscript: null })}
                  className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 border border-[#E5C158]/40 font-quest text-[11px] uppercase tracking-wider text-[#E5C158] hover:bg-[#3D101C]/45 transition-colors cursor-pointer"
                >
                  <Feather className="w-3.5 h-3.5" />
                  <span>+ New Draft</span>
                </button>
              </div>

              {(dashboard?.draftPipeline || []).length === 0 ? (
                <div className={`rounded-2xl border p-8 text-center text-sm ${glassCard}`}>
                  No works-in-progress right now. Click &ldquo;Start Writing&rdquo; to open a new
                  manuscript draft.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {(dashboard?.draftPipeline || []).map((draft) => (
                    <TiltCard
                      key={draft.id}
                      className={`relative rounded-2xl border p-5 overflow-hidden backdrop-blur-xl flex flex-col justify-between gap-4 ${glassCard}`}
                    >
                      <GoldFiligreeCorner positionClass="top-2 left-2" sizeClass="w-5 h-5" />
                      <GoldFiligreeCorner
                        positionClass="bottom-2 right-2 rotate-180"
                        sizeClass="w-5 h-5"
                      />

                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded-full px-2.5 py-0.5 bg-[#3D101C]/75 border border-[#E5C158]/30 font-quest text-[10px] uppercase tracking-wider text-[#E5C158]">
                            {draft.genre}
                          </span>
                          <span className={`inline-flex items-center gap-1 text-[11px] ${subText}`}>
                            <Clock className="w-3 h-3" />
                            {formatRelativeTime(draft.updatedAt)}
                          </span>
                        </div>

                        <h3 className="font-display text-2xl font-semibold leading-snug">
                          {draft.title}
                        </h3>
                        <p className={`text-xs line-clamp-2 leading-relaxed ${subText}`}>
                          {draft.synopsis}
                        </p>
                      </div>

                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-xs font-quest">
                          <span className="text-[#E5C158]">
                            {draft.wordCount?.toLocaleString()} words
                          </span>
                          <span className={subText}>
                            Ch. {draft.currentChapter} / {draft.totalChapters} ·{' '}
                            {draft.progressPercent}%
                          </span>
                        </div>

                        <div className="h-1.5 rounded-full bg-[#E5C158]/15 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#D4AF37] via-[#E5C158] to-[#F5D77A]"
                            style={{ width: `${Math.min(100, draft.progressPercent || 0)}%` }}
                          />
                        </div>

                        <div className="pt-1 flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => setStudioModal({ mode: 'edit', manuscript: draft })}
                            className="w-full inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 font-quest text-[11px] font-semibold uppercase tracking-wider text-[#0B0A0C] bg-gradient-to-r from-[#F2D675] via-[#E5C158] to-[#D4AF37] hover:shadow-[0_0_20px_rgba(229,193,88,0.4)] transition-shadow cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>Continue / Resume</span>
                          </button>
                        </div>
                      </div>
                    </TiltCard>
                  ))}
                </div>
              )}
            </motion.section>

            {/* ===============================================================
                TOP HALF — SECTION 5: ACTIVE MANUSCRIPTS
            ================================================================ */}
            <motion.section id="active-manuscripts" {...revealProps} className="space-y-5">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div className="space-y-1">
                  <span className="inline-flex items-center gap-1.5 font-quest text-[10px] uppercase tracking-[0.24em] text-[#E5C158]">
                    <Layers className="w-3 h-3" />
                    Editorial Queue
                  </span>
                  <h2 className="font-display text-2xl sm:text-3xl font-semibold">
                    Active Manuscripts
                  </h2>
                  <p className={`text-xs sm:text-sm ${subText}`}>
                    Manuscripts currently under editorial review or active line-editing.
                  </p>
                </div>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setAuthorRequestsOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 bg-[#9D8EC7]/15 border border-[#9D8EC7]/40 font-quest text-[11px] uppercase tracking-wider text-[#9D8EC7] hover:border-[#E5C158] hover:text-[#E5C158] transition-colors cursor-pointer"
                  >
                    <Users className="w-3.5 h-3.5" />
                    <span>Author Onboarding ({pendingAuthors.length})</span>
                  </button>
                </div>
              </div>

              <div className="space-y-3.5">
                {(dashboard?.activeManuscripts || []).map((item) => {
                  const isReview = item.stage === 'UNDER_REVIEW';
                  return (
                    <TiltCard
                      key={item.id}
                      disabled
                      className={`relative rounded-2xl border p-5 backdrop-blur-xl flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${glassCard}`}
                    >
                      <GoldFiligreeCorner positionClass="top-2 left-2" sizeClass="w-5 h-5" />

                      <div className="space-y-1.5 max-w-2xl">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span
                            className={`rounded-full px-3 py-0.5 border font-quest text-[10px] font-semibold uppercase tracking-wider ${
                              isReview
                                ? 'bg-[#9D8EC7]/22 text-[#D8CCF5] border-[#9D8EC7]/50'
                                : 'bg-[#E5C158]/18 text-[#F2D675] border-[#E5C158]/45'
                            }`}
                          >
                            {isReview ? 'Under Review' : 'Editing'}
                          </span>
                          <span className="font-quest text-[10px] uppercase tracking-wider text-[#E5C158]">
                            {item.genre} · {item.wordCount?.toLocaleString()} words
                          </span>
                          {item.fileName && (
                            <span className={`font-quest text-[10px] ${subText}`}>
                              {item.fileName}
                            </span>
                          )}
                        </div>

                        <h3 className="font-display text-2xl font-semibold">{item.title}</h3>
                        <p className={`text-xs ${subText}`}>
                          by {item.authorName} — {item.editorialNotes || item.synopsis}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => setStudioModal({ mode: 'review', manuscript: item })}
                          className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 font-quest text-[11px] font-semibold uppercase tracking-wider bg-[#E5C158] text-[#0B0A0C] hover:shadow-[0_0_18px_rgba(229,193,88,0.45)] transition-shadow cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Review</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setStudioModal({ mode: 'edit', manuscript: item })}
                          className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 font-quest text-[11px] uppercase tracking-wider border transition-colors cursor-pointer ${
                            isDark
                              ? 'border-[#E5C158]/35 text-[#E5C158] hover:bg-[#3D101C]/45'
                              : 'border-[#B98E28]/45 text-[#8B6211] hover:bg-[#F4E6C5]'
                          }`}
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                      </div>
                    </TiltCard>
                  );
                })}
              </div>
            </motion.section>

            {/* ===============================================================
                BOTTOM HALF — SECTION 1: CATALOG BOOKSHELF (6-CARD GRID + CUSTOM PAGINATION)
            ================================================================ */}
            <motion.section id="catalog-bookshelf" {...revealProps} className="space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div className="space-y-1">
                  <span className="inline-flex items-center gap-1.5 font-quest text-[10px] uppercase tracking-[0.24em] text-[#E5C158]">
                    <BookMarked className="w-3 h-3" />
                    Imprint Showcase
                  </span>
                  <h2 className="font-display text-2xl sm:text-3xl font-semibold">
                    Catalog Bookshelf
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {[
                    { id: 'ALL', label: 'All Titles' },
                    { id: 'PUBLISHED', label: 'Published' },
                    { id: 'PRE_ORDER', label: 'Pre-order' },
                    { id: 'IN_PRODUCTION', label: 'In Production' },
                    { id: 'DRAFT', label: 'Draft' },
                  ].map((pill) => (
                    <button
                      key={pill.id}
                      type="button"
                      onClick={() => {
                        setCatalogFilter(pill.id);
                        setCatalogPage(1);
                      }}
                      className={`rounded-full px-3.5 py-1.5 font-quest text-[10px] uppercase tracking-wider border transition-colors cursor-pointer ${
                        catalogFilter === pill.id
                          ? 'bg-[#E5C158] text-[#0B0A0C] border-[#E5C158] font-semibold'
                          : isDark
                            ? 'border-[#E5C158]/25 text-[#F5F2EB]/75 hover:border-[#E5C158]'
                            : 'border-[#B98E28]/35 text-[#4A3828] hover:border-[#B98E28]'
                      }`}
                    >
                      {pill.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* 6 Cards Grid (Up 3, Down 3 on desktop) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {paginatedCatalogBooks.map((book) => {
                  const stageInfo = STAGE_META[book.stage] || STAGE_META.DRAFT;
                  return (
                    <TiltCard
                      key={book.id}
                      onClick={() => setStudioModal({ mode: 'review', manuscript: book })}
                      className={`relative rounded-2xl border overflow-hidden cursor-pointer backdrop-blur-xl transition-shadow hover:shadow-[0_18px_42px_rgba(229,193,88,0.16)] ${glassCard}`}
                    >
                      <div
                        className="relative h-32 p-4 flex flex-col justify-between"
                        style={{ background: book.coverGradient }}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`rounded-full px-2.5 py-0.5 border font-quest text-[10px] font-semibold uppercase tracking-wider ${stageInfo.pillClass}`}
                          >
                            {stageInfo.label}
                          </span>

                          {book.highlightBadge && (
                            <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 bg-[#E5C158] text-[#0B0A0C] font-quest text-[10px] font-bold uppercase tracking-wider shadow-[0_0_12px_rgba(229,193,88,0.55)]">
                              {book.highlightBadge === 'Best Seller' ? (
                                <Award className="w-3 h-3" />
                              ) : book.highlightBadge === 'Trending' ? (
                                <Flame className="w-3 h-3" />
                              ) : (
                                <Star className="w-3 h-3" />
                              )}
                              {book.highlightBadge}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center justify-between font-quest text-[10px] uppercase tracking-wider text-[#F5F2EB]/80">
                          <span>{book.genre}</span>
                          <span>{book.rating?.toFixed(1)} ★</span>
                        </div>
                      </div>

                      <div className="p-4 space-y-1.5">
                        <h3 className="font-display text-xl font-semibold line-clamp-1">
                          {book.title}
                        </h3>
                        <p className={`text-xs ${subText}`}>{book.authorName}</p>
                        <div className="pt-2 border-t border-[#E5C158]/15 flex items-center justify-between font-quest text-[11px] text-[#E5C158]">
                          <span>{formatCompactNumber(book.monthlyViews)} views</span>
                          <span>{formatCurrency(book.royaltiesAmount)}</span>
                        </div>
                      </div>
                    </TiltCard>
                  );
                })}
              </div>

              {/* Customisable Pagination Bar */}
              <div
                className={`rounded-2xl border px-4 sm:px-5 py-3.5 backdrop-blur-xl flex flex-col md:flex-row md:items-center justify-between gap-4 ${glassCard}`}
              >
                <div className="flex flex-wrap items-center gap-3 text-xs">
                  <span className={subText}>
                    Showing {catalogBooks.length === 0 ? 0 : catalogStartIdx + 1}–
                    {Math.min(catalogStartIdx + paginatedCatalogBooks.length, catalogBooks.length)} of{' '}
                    <strong className="text-[#E5C158]">{catalogBooks.length}</strong> titles
                  </span>

                  <div className="flex items-center gap-1.5">
                    <span className="font-quest text-[10px] uppercase tracking-wider text-[#9D8EC7]">
                      Cards / Page:
                    </span>
                    {[3, 6, 9, 12].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => {
                          setCatalogPageSize(preset);
                          setCustomPageSizeInput(String(preset));
                          setCatalogPage(1);
                        }}
                        className={`rounded-lg px-2 py-1 font-quest text-[10px] border transition-colors cursor-pointer ${
                          effectivePageSize === preset
                            ? 'bg-[#E5C158] text-[#0B0A0C] border-[#E5C158] font-bold'
                            : 'border-[#E5C158]/25 hover:border-[#E5C158]'
                        }`}
                      >
                        {preset}
                      </button>
                    ))}
                    <label className="inline-flex items-center gap-1 ml-1">
                      <span className="font-quest text-[10px] text-[#9D8EC7]">Custom</span>
                      <input
                        type="number"
                        min={1}
                        max={24}
                        aria-label="Custom cards per page"
                        value={customPageSizeInput}
                        onChange={(e) => {
                          const raw = e.target.value;
                          setCustomPageSizeInput(raw);
                          const parsed = Number.parseInt(raw, 10);
                          if (!Number.isNaN(parsed) && parsed >= 1 && parsed <= 24) {
                            setCatalogPageSize(parsed);
                            setCatalogPage(1);
                          }
                        }}
                        className={`w-12 rounded-lg border px-2 py-1 text-center font-quest text-[11px] focus:outline-none focus:border-[#E5C158] ${inputSurface}`}
                      />
                    </label>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end md:self-auto">
                  <button
                    type="button"
                    disabled={safeCatalogPage <= 1}
                    onClick={() => setCatalogPage((p) => Math.max(1, p - 1))}
                    aria-label="Previous catalog page"
                    className="h-8 w-8 rounded-full border border-[#E5C158]/35 inline-flex items-center justify-center text-[#E5C158] hover:bg-[#3D101C]/45 disabled:opacity-35 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  {Array.from({ length: totalCatalogPages }, (_, i) => i + 1).map((pageNum) => (
                    <button
                      key={pageNum}
                      type="button"
                      onClick={() => setCatalogPage(pageNum)}
                      className={`h-8 min-w-[32px] px-2 rounded-full font-quest text-xs border transition-colors cursor-pointer ${
                        safeCatalogPage === pageNum
                          ? 'bg-[#E5C158] text-[#0B0A0C] border-[#E5C158] font-bold'
                          : 'border-[#E5C158]/25 text-[#F5F2EB]/80 hover:border-[#E5C158]'
                      }`}
                    >
                      {pageNum}
                    </button>
                  ))}

                  <button
                    type="button"
                    disabled={safeCatalogPage >= totalCatalogPages}
                    onClick={() => setCatalogPage((p) => Math.min(totalCatalogPages, p + 1))}
                    aria-label="Next catalog page"
                    className="h-8 w-8 rounded-full border border-[#E5C158]/35 inline-flex items-center justify-center text-[#E5C158] hover:bg-[#3D101C]/45 disabled:opacity-35 cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.section>

            {/* ===============================================================
                BOTTOM HALF — SECTION 2: READERS ENGAGEMENT (PARCHMENT SCROLLS)
            ================================================================ */}
            <motion.section id="readers-engagement" {...revealProps}>
              <HorizontalShelf
                badge="Historic Scroll Reviews"
                title="Readers Engagement"
                subtitle="Hand-sealed impressions and star ratings left across your published and early-access realms."
                isDark={isDark}
              >
                {(dashboard?.readerReviews || []).map((review, idx) => (
                  <motion.article
                    key={review.id}
                    whileHover={
                      prefersReducedMotion
                        ? undefined
                        : { y: -6, rotate: idx % 2 === 0 ? -0.6 : 0.6 }
                    }
                    transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                    className="group relative snap-start shrink-0 w-72 sm:w-80 rounded-2xl p-5 border border-[#B98E28]/60 text-[#231811] shadow-[0_16px_36px_rgba(0,0,0,0.42)] overflow-hidden flex flex-col justify-between gap-3"
                    style={{
                      background:
                        'linear-gradient(155deg, #F7EED7 0%, #ECDAB5 54%, #DFC692 100%)',
                    }}
                  >
                    {/* Top & bottom historic parchment scroll edge bands */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 top-0 h-2 bg-gradient-to-b from-[#B98E28]/35 to-transparent"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-2 bg-gradient-to-t from-[#B98E28]/35 to-transparent"
                    />

                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-quest text-[10px] uppercase tracking-[0.18em] text-[#7D5714] font-semibold">
                          {'★'.repeat(Math.max(1, Math.min(5, review.rating || 5)))} ·{' '}
                          {review.reviewerBadge}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleTogglePinReview(review.id)}
                          aria-label={review.pinned ? 'Unpin review' : 'Pin review'}
                          className={`h-7 w-7 rounded-full border inline-flex items-center justify-center transition-colors cursor-pointer ${
                            review.pinned
                              ? 'bg-[#6E1A2A] border-[#D4AF37] text-[#F2D675]'
                              : 'bg-[#F5ECD4]/80 border-[#9B732D]/45 text-[#6E1A2A] hover:bg-[#6E1A2A] hover:text-[#F2D675]'
                          }`}
                        >
                          <Pin className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <p className="font-display italic text-lg leading-snug text-[#1F150E]">
                        &ldquo;{review.reviewText}&rdquo;
                      </p>
                    </div>

                    <div className="pt-2.5 border-t border-[#9B732D]/25 flex items-center justify-between text-xs text-[#5E3F14]">
                      <div>
                        <div className="font-semibold">{review.reviewerName}</div>
                        <div className="text-[11px] opacity-80 truncate max-w-[190px]">
                          {review.bookTitle}
                        </div>
                      </div>
                      {review.pinned && (
                        <span className="font-quest text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#6E1A2A]/12 border border-[#6E1A2A]/30 text-[#6E1A2A] font-semibold">
                          Pinned
                        </span>
                      )}
                    </div>
                  </motion.article>
                ))}
              </HorizontalShelf>
            </motion.section>

            {/* ===============================================================
                BOTTOM HALF — SECTION 3: KPI OVERVIEW
            ================================================================ */}
            <motion.section id="kpi-overview" {...revealProps} className="space-y-5">
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1.5 font-quest text-[10px] uppercase tracking-[0.24em] text-[#E5C158]">
                  <BarChart3 className="w-3 h-3" />
                  Editorial Intelligence
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold">KPI Overview</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                {[
                  {
                    label: 'Total Books Published',
                    value: kpi.publishedCount ?? 0,
                    badge: 'Catalog Live',
                    Icon: BookOpen,
                  },
                  {
                    label: 'Monthly Active Readers',
                    value: formatCompactNumber(kpi.totalReads ?? 0),
                    badge: '+14% MoM',
                    Icon: Users,
                  },
                  {
                    label: 'Avg. Read Time',
                    value: kpi.averageReadingTime || '42 min',
                    badge: 'Per Session',
                    Icon: Clock,
                  },
                  {
                    label: 'Cumulative Royalties',
                    value: formatCurrency(kpi.totalRoyalties ?? 0),
                    badge: '100% Ownership',
                    Icon: DollarSign,
                  },
                  {
                    label: 'Review Sentiment',
                    value: `${kpi.sentimentPercent ?? 96}%`,
                    badge: kpi.readerSentiment || 'Overwhelmingly Glowing',
                    Icon: Activity,
                  },
                ].map(({ label, value, badge, Icon }) => (
                  <TiltCard
                    key={label}
                    className={`relative rounded-2xl border p-5 overflow-hidden backdrop-blur-xl flex flex-col justify-between gap-3 ${glassCard}`}
                  >
                    <GoldFiligreeCorner positionClass="top-2 left-2" sizeClass="w-4 h-4" />
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-quest text-[10px] uppercase tracking-[0.18em] text-[#E5C158]">
                        {label}
                      </span>
                      <Icon className="w-4 h-4 text-[#9D8EC7] shrink-0" />
                    </div>
                    <div className="font-display text-3xl font-semibold">{value}</div>
                    <span className="self-start rounded-full px-2.5 py-0.5 bg-[#9D8EC7]/15 border border-[#9D8EC7]/35 font-quest text-[10px] uppercase tracking-wider text-[#9D8EC7]">
                      {badge}
                    </span>
                  </TiltCard>
                ))}
              </div>
            </motion.section>

            {/* ===============================================================
                BOTTOM HALF — SECTION 4: PROMOTION MANAGEMENT
            ================================================================ */}
            <motion.section id="promotion-management" {...revealProps} className="space-y-5">
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1.5 font-quest text-[10px] uppercase tracking-[0.24em] text-[#E5C158]">
                  <Film className="w-3 h-3" />
                  Spotlight &amp; Reels Studio
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold">
                  Promotion Management
                </h2>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                {/* Left: Upload Video / Poster for Book Promotion Dropzone */}
                <form
                  onSubmit={handlePromoUploadSubmit}
                  className={`lg:col-span-7 relative rounded-3xl border p-6 sm:p-7 backdrop-blur-xl space-y-5 ${glassCard}`}
                >
                  <GoldFiligreeCorner positionClass="top-2.5 left-2.5" sizeClass="w-6 h-6" />
                  <GoldFiligreeCorner
                    positionClass="top-2.5 right-2.5 rotate-90"
                    sizeClass="w-6 h-6"
                  />

                  <div className="space-y-1">
                    <h3 className="font-display text-2xl font-semibold">
                      Upload Video / Poster for Book Promotion
                    </h3>
                    <p className={`text-xs ${subText}`}>
                      Drop a 60s book trailer or illustrated poster to feature inside WANDERLIT
                      Shorts and Discovery carousels.
                    </p>
                  </div>

                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setPromoDragActive(true);
                    }}
                    onDragLeave={() => setPromoDragActive(false)}
                    onDrop={handlePromoDrop}
                    onClick={() => fileInputRef.current?.click()}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click();
                    }}
                    className={`rounded-2xl border-2 border-dashed p-6 text-center transition-all cursor-pointer ${
                      promoDragActive
                        ? 'border-[#E5C158] bg-[#E5C158]/10'
                        : 'border-[#E5C158]/35 bg-[#0B0A0C]/55 hover:border-[#E5C158]/70'
                    }`}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="video/*,image/*"
                      onChange={(e) => handlePromoFileSelect(e.target.files?.[0])}
                      className="hidden"
                    />
                    <div className="mx-auto h-11 w-11 rounded-2xl bg-[#E5C158]/15 border border-[#E5C158]/35 text-[#E5C158] flex items-center justify-center mb-2.5">
                      {promoMediaType === 'POSTER' ? (
                        <ImageIcon className="w-5 h-5" />
                      ) : (
                        <UploadCloud className="w-5 h-5" />
                      )}
                    </div>
                    <div className="font-quest text-xs uppercase tracking-wider text-[#E5C158]">
                      {promoFileName
                        ? `${promoFileName} (${promoFileSize || 'Ready'})`
                        : 'Drag & Drop Video (.MP4) or Poster (.PNG / .JPG)'}
                    </div>
                    <p className={`text-xs mt-1 ${subText}`}>
                      Or click to select media from your device
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                    <div className={promoMediaType === 'VIDEO' ? 'sm:col-span-6' : 'sm:col-span-8'}>
                      <input
                        type="text"
                        required
                        value={promoBookTitle}
                        onChange={(e) => setPromoBookTitle(e.target.value)}
                        placeholder="Book title for campaign"
                        className={`w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#E5C158] ${inputSurface}`}
                      />
                    </div>
                    <select
                      aria-label="Promotion media type"
                      value={promoMediaType}
                      onChange={(e) => setPromoMediaType(e.target.value)}
                      className={`${
                        promoMediaType === 'VIDEO' ? 'sm:col-span-3' : 'sm:col-span-4'
                      } rounded-xl border px-3 py-2.5 text-sm focus:outline-none focus:border-[#E5C158] ${inputSurface}`}
                    >
                      <option value="VIDEO">Video Reel</option>
                      <option value="POSTER">Poster Banner</option>
                    </select>
                    {promoMediaType === 'VIDEO' && (
                      <select
                        aria-label="Video mood"
                        value={promoMood}
                        onChange={(e) => setPromoMood(e.target.value)}
                        className={`sm:col-span-3 rounded-xl border px-3 py-2.5 text-sm focus:outline-none focus:border-[#E5C158] ${inputSurface}`}
                      >
                        {PROMO_VIDEO_MOODS.map((m) => (
                          <option key={m} value={m}>
                            Mood: {m}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3">
                    <input
                      type="text"
                      value={promoCaption}
                      onChange={(e) => setPromoCaption(e.target.value)}
                      placeholder="Short promotional hook or tagline..."
                      className={`flex-1 rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#E5C158] ${inputSurface}`}
                    />
                    <input
                      type="url"
                      value={promoVideoUrl}
                      onChange={(e) => setPromoVideoUrl(e.target.value)}
                      placeholder="Optional MP4 stream URL"
                      className={`sm:w-56 rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#E5C158] ${inputSurface}`}
                    />
                    <GoldSweepButton
                      type="submit"
                      disabled={promoSubmitting}
                      className="px-5 py-2.5 text-xs shrink-0"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>{promoSubmitting ? 'Publishing...' : 'Publish Asset'}</span>
                    </GoldSweepButton>
                  </div>

                  {(dashboard?.promotions || []).length > 0 && (
                    <div className="pt-2 border-t border-[#E5C158]/20 space-y-2">
                      <div className="font-quest text-[10px] uppercase tracking-[0.2em] text-[#9D8EC7]">
                        Active Promotion Assets
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {dashboard.promotions.slice(0, 4).map((promo) => (
                          <div
                            key={promo.id}
                            className="rounded-xl border border-[#E5C158]/20 bg-[#0B0A0C]/60 px-3 py-2.5 flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <div className="text-xs font-semibold truncate">{promo.bookTitle}</div>
                              <div className={`text-[11px] truncate ${subText}`}>
                                {promo.fileName} · {promo.fileSizeLabel}
                              </div>
                            </div>
                            <div className="flex flex-col items-end gap-1 shrink-0">
                              <span className="rounded-full px-2 py-0.5 bg-[#E5C158]/15 border border-[#E5C158]/35 font-quest text-[9px] uppercase tracking-wider text-[#E5C158]">
                                {promo.mediaType}
                              </span>
                              <span
                                className={`rounded-full px-2 py-0.5 font-quest text-[8px] uppercase tracking-wider border ${
                                  promo.status === 'PENDING_REVIEW'
                                    ? 'bg-[#9D8EC7]/20 border-[#9D8EC7]/45 text-[#D8CCF5]'
                                    : promo.status === 'FLAGGED' || promo.status === 'REMOVED'
                                      ? 'bg-[#3D101C]/75 border-[#E05252]/45 text-[#FFB4B4]'
                                      : 'bg-emerald-500/18 border-emerald-400/40 text-emerald-200'
                                }`}
                              >
                                {promo.status === 'PENDING_REVIEW' ? 'Pending Admin' : promo.status}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </form>

                {/* Right: Needs Help for Promotion? + Payment Option + 1 Video Free Trial */}
                <form
                  onSubmit={handlePromoHelpSubmit}
                  className={`lg:col-span-5 relative rounded-3xl border p-6 sm:p-7 backdrop-blur-xl flex flex-col justify-between gap-5 ${glassCard}`}
                >
                  <GoldFiligreeCorner positionClass="top-2.5 left-2.5" sizeClass="w-6 h-6" />
                  <GoldFiligreeCorner
                    positionClass="bottom-2.5 right-2.5 rotate-180"
                    sizeClass="w-6 h-6"
                  />

                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-display text-2xl font-semibold">
                        Needs Help for Promotion?
                      </h3>
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 bg-gradient-to-r from-[#F2D675] via-[#E5C158] to-[#D4AF37] text-[#0B0A0C] font-quest text-[10px] font-bold uppercase tracking-wider shadow-[0_0_22px_rgba(229,193,88,0.65)] ${
                          prefersReducedMotion ? '' : 'animate-pulse'
                        }`}
                      >
                        <Sparkles className="w-3 h-3" />
                        1 Video Free Trial
                      </span>
                    </div>

                    <p className={`text-xs leading-relaxed ${subText}`}>
                      Let the WANDERLIT Visual Guild craft a 60-second cinematic teaser and
                      algorithmic Shorts launch for your title.
                    </p>

                    <div className="space-y-1.5">
                      <label className="font-quest text-[10px] uppercase tracking-wider text-[#E5C158]">
                        Title to Promote
                      </label>
                      <input
                        type="text"
                        required
                        value={helpBookTitle}
                        onChange={(e) => setHelpBookTitle(e.target.value)}
                        placeholder="Enter book title"
                        className={`w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#E5C158] ${inputSurface}`}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="promo-payment-option"
                        className="font-quest text-[10px] uppercase tracking-wider text-[#E5C158]"
                      >
                        Payment Option
                      </label>
                      <select
                        id="promo-payment-option"
                        value={paymentOption}
                        onChange={(e) => setPaymentOption(e.target.value)}
                        className={`w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#E5C158] ${inputSurface}`}
                      >
                        {PAYMENT_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>

                    <label className="flex items-center gap-2.5 text-xs cursor-pointer">
                      <input
                        type="checkbox"
                        checked={freeTrialApplied}
                        onChange={(e) => setFreeTrialApplied(e.target.checked)}
                        className="accent-[#E5C158]"
                      />
                      <span>Apply complimentary 1 Video Free Trial credit</span>
                    </label>

                    <textarea
                      rows={2}
                      value={helpNotes}
                      onChange={(e) => setHelpNotes(e.target.value)}
                      placeholder="Target audience, mood, or launch window notes..."
                      className={`w-full rounded-xl border px-3.5 py-2 text-xs focus:outline-none focus:border-[#E5C158] ${inputSurface}`}
                    />
                  </div>

                  <div className="space-y-2.5">
                    <GoldSweepButton
                      type="submit"
                      disabled={helpSubmitting}
                      className="w-full py-3 text-xs"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>
                        {helpSubmitting
                          ? 'Submitting Request...'
                          : freeTrialApplied
                            ? 'Claim 1 Video Free Trial'
                            : 'Request Promotion Studio'}
                      </span>
                    </GoldSweepButton>
                    {(dashboard?.promotionRequests || []).length > 0 && (
                      <div className={`text-[11px] text-center ${subText}`}>
                        Latest request: {dashboard.promotionRequests[0].bookTitle} (
                        {dashboard.promotionRequests[0].paymentOption})
                      </div>
                    )}
                  </div>
                </form>
              </div>
            </motion.section>
          </>
        )}
      </main>

      {/* =====================================================================
          BOTTOM HALF — SECTION 5: WANDERLIT FOOTER
      ====================================================================== */}
      <footer
        className={`relative z-10 mt-12 border-t ${
          isDark
            ? 'border-[#E5C158]/22 bg-[#0B0A0C]/92 text-[#F5F2EB]'
            : 'border-[#B98E28]/35 bg-[#EFE4CC]/92 text-[#1F1712]'
        } backdrop-blur-md pt-14 pb-10 px-4 sm:px-6 lg:px-8`}
      >
        <div className="mx-auto max-w-7xl space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            <div className="md:col-span-4 space-y-3">
              <div className="flex items-center gap-3">
                <BrandLogo className="h-10 w-10" glow />
                <div>
                  <div className="font-logo text-lg font-bold tracking-[0.24em] text-[#E5C158]">
                    WANDERLIT
                  </div>
                  <div className={`font-quest text-[9px] uppercase tracking-[0.24em] ${subText}`}>
                    GET LOST BEYOND REALITY.
                  </div>
                </div>
              </div>
              <p className={`text-xs sm:text-sm leading-relaxed max-w-sm ${subText}`}>
                WANDERLIT Editorial Portal &amp; Grand Archive — empowering independent writers,
                archivists, and immersive storytellers worldwide.
              </p>
            </div>

            <div className="md:col-span-2 space-y-3">
              <h3 className="font-quest text-xs uppercase tracking-[0.2em] text-[#E5C158]">
                Explore
              </h3>
              <ul className="space-y-2 text-xs sm:text-sm">
                <li>
                  <Link to="/dashboard" className="opacity-80 hover:text-[#E5C158] transition-colors">
                    Reader Sanctuary
                  </Link>
                </li>
                <li>
                  <Link to="/explore" className="opacity-80 hover:text-[#E5C158] transition-colors">
                    Explore Books
                  </Link>
                </li>
                <li>
                  <Link to="/shorts" className="opacity-80 hover:text-[#E5C158] transition-colors">
                    60s Book Shorts
                  </Link>
                </li>
                <li>
                  <Link to="/" className="opacity-80 hover:text-[#E5C158] transition-colors">
                    Landing Showcase
                  </Link>
                </li>
              </ul>
            </div>

            <div className="md:col-span-2 space-y-3">
              <h3 className="font-quest text-xs uppercase tracking-[0.2em] text-[#E5C158]">
                Author Tools
              </h3>
              <ul className="space-y-2 text-xs sm:text-sm">
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('publishing-studio')}
                    className="opacity-80 hover:text-[#E5C158] transition-colors cursor-pointer"
                  >
                    Publishing Studio
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('draft-pipeline')}
                    className="opacity-80 hover:text-[#E5C158] transition-colors cursor-pointer"
                  >
                    Draft Pipeline
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('promotion-management')}
                    className="opacity-80 hover:text-[#E5C158] transition-colors cursor-pointer"
                  >
                    Promotion Studio
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('kpi-overview')}
                    className="opacity-80 hover:text-[#E5C158] transition-colors cursor-pointer"
                  >
                    KPI &amp; Royalties
                  </button>
                </li>
              </ul>
            </div>

            <div className="md:col-span-2 space-y-3">
              <h3 className="font-quest text-xs uppercase tracking-[0.2em] text-[#E5C158]">
                Support
              </h3>
              <ul className="space-y-2 text-xs sm:text-sm">
                <li>
                  <button
                    type="button"
                    onClick={() => setAuthorRequestsOpen(true)}
                    className="opacity-80 hover:text-[#E5C158] transition-colors cursor-pointer"
                  >
                    Author Clearance
                  </button>
                </li>
                <li>
                  <Link
                    to="/admin/console"
                    className="opacity-80 hover:text-[#E5C158] transition-colors"
                  >
                    Platform Console
                  </Link>
                </li>
                <li>
                  <Link
                    to="/legal/terms"
                    className="opacity-80 hover:text-[#E5C158] transition-colors"
                  >
                    Terms &amp; Conditions
                  </Link>
                </li>
                <li>
                  <Link
                    to="/legal/privacy"
                    className="opacity-80 hover:text-[#E5C158] transition-colors"
                  >
                    Privacy Policy
                  </Link>
                </li>
              </ul>
            </div>

            <div className="md:col-span-2 space-y-3">
              <h3 className="font-quest text-xs uppercase tracking-[0.2em] text-[#E5C158]">
                Connect
              </h3>
              <ul className="space-y-2 text-xs sm:text-sm">
                <li>
                  <a
                    href="https://instagram.com"
                    target="_blank"
                    rel="noreferrer"
                    className="opacity-80 hover:text-[#E5C158] transition-colors"
                  >
                    Instagram
                  </a>
                </li>
                <li>
                  <a
                    href="https://x.com"
                    target="_blank"
                    rel="noreferrer"
                    className="opacity-80 hover:text-[#E5C158] transition-colors"
                  >
                    X / Twitter
                  </a>
                </li>
                <li>
                  <a
                    href="https://youtube.com"
                    target="_blank"
                    rel="noreferrer"
                    className="opacity-80 hover:text-[#E5C158] transition-colors"
                  >
                    YouTube
                  </a>
                </li>
                <li>
                  <Link to="/account" className="opacity-80 hover:text-[#E5C158] transition-colors">
                    Account Sanctuary
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-6 border-t border-[#E5C158]/15 flex flex-wrap items-center justify-between gap-3 text-xs opacity-75">
            <span>© 2026 WANDERLIT Editorial Portal. All rights reserved.</span>
            <span className="font-quest text-[11px] uppercase tracking-wider text-[#E5C158]">
              100% Creator Ownership · Archivist Clearance Active
            </span>
          </div>
        </div>
      </footer>

      {/* Admin / Archivist Pass Drawer */}
      <AdminArchivistPassDrawer
        isOpen={passOpen}
        onClose={() => setPassOpen(false)}
        profile={profile}
        pendingRequestsCount={pendingAuthors.length}
        onJumpToSection={scrollToSection}
        onOpenAuthorRequests={() => setAuthorRequestsOpen(true)}
      />

      {/* Author Onboarding Requests Modal */}
      <AnimatePresence>
        {authorRequestsOpen && (
          <AuthorRequestsModal
            isOpen={authorRequestsOpen}
            onClose={() => setAuthorRequestsOpen(false)}
            requests={pendingAuthors}
            approvingId={approvingAuthorId}
            onApprove={handleApproveAuthor}
            isDark={isDark}
          />
        )}
      </AnimatePresence>

      {/* Manuscript Creation / Upload / Edit / Review Modal */}
      <AnimatePresence>
        {studioModal && (
          <ManuscriptStudioModal
            key={`${studioModal.mode}-${studioModal.manuscript?.id || 'new'}`}
            mode={studioModal.mode}
            manuscript={studioModal.manuscript}
            isDark={isDark}
            onClose={() => setStudioModal(null)}
            onCreate={handleCreateManuscript}
            onUpload={handleUploadManuscript}
            onUpdate={handleUpdateManuscript}
            onUpdateStatus={handleUpdateManuscriptStatus}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
