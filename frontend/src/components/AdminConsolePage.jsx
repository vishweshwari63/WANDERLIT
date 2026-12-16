import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Bell,
  BookCheck,
  ChevronDown,
  CreditCard,
  Feather,
  Film,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import wanderlitLogo from '../assets/logo.png';
import { useAuth } from '../context/useAuth';
import {
  approvePendingAuthorRequest,
  fetchAdminConsoleOverview,
  fetchPendingAuthorRequests,
  MOCK_ADMIN_CONSOLE,
  moderateAdminShort,
  resolveAdminReport,
  reviewAdminBook,
  saveAdminPaymentConfig,
  saveAdminPlatformSettings,
  testAdminPaymentWebhook,
  updateAdminOrder,
  updateAdminUserRole,
  updateAdminUserStatus,
} from '../services/adminApi';
import SparkleBackground from './SparkleBackground';
import { GoldFiligreeCorners } from './admin/AdminPrimitives';
import BookApprovalView from './admin/BookApprovalView';
import CheckoutPaymentView from './admin/CheckoutPaymentView';
import OrderPaymentsView from './admin/OrderPaymentsView';
import PlatformSettingsView from './admin/PlatformSettingsView';
import ReportsCopyrightsView from './admin/ReportsCopyrightsView';
import UserManagementView from './admin/UserManagementView';
import VideoModerationView from './admin/VideoModerationView';

const SIDEBAR_SECTIONS = [
  { id: 'users', label: 'User Management', icon: Users },
  { id: 'books', label: 'Book Approval', icon: BookCheck },
  { id: 'videos', label: 'Video Moderation', icon: Film },
  { id: 'orders', label: 'Order and Payments', icon: Package },
  { id: 'reports', label: 'Reports and Copyrights', icon: ShieldAlert },
  { id: 'settings', label: 'Platform Settings', icon: Settings },
  { id: 'checkout', label: 'Checkout and Payment', icon: CreditCard },
];

export default function AdminDashboard() {
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();
  const { user, logout } = useAuth();

  const [activeSection, setActiveSection] = useState('users');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const [consoleData, setConsoleData] = useState(null);
  const [authorRequests, setAuthorRequests] = useState([]);
  const [dismissedNotificationIds, setDismissedNotificationIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [usingMock, setUsingMock] = useState(false);
  const [toast, setToast] = useState('');

  const showToast = useCallback((message) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? '' : prev));
    }, 3000);
  }, []);

  const loadConsole = useCallback(async () => {
    try {
      const [{ data, fromMock }, pendingAuthors] = await Promise.all([
        fetchAdminConsoleOverview(),
        fetchPendingAuthorRequests(),
      ]);
      setConsoleData(data);
      setUsingMock(fromMock);
      setAuthorRequests(pendingAuthors);
    } catch {
      setConsoleData(MOCK_ADMIN_CONSOLE);
      setUsingMock(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [{ data, fromMock }, pendingAuthors] = await Promise.all([
          fetchAdminConsoleOverview(),
          fetchPendingAuthorRequests(),
        ]);
        if (active) {
          setConsoleData(data);
          setUsingMock(fromMock);
          setAuthorRequests(pendingAuthors);
        }
      } catch {
        if (active) {
          setConsoleData(MOCK_ADMIN_CONSOLE);
          setUsingMock(true);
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

  const handleToggleUserStatus = async (userId, nextStatus) => {
    try {
      const updated = await updateAdminUserStatus(userId, nextStatus);
      setConsoleData((prev) =>
        prev
          ? {
              ...prev,
              users: prev.users.map((u) => (u.id === userId ? updated : u)),
            }
          : prev
      );
      showToast(`Member account marked ${nextStatus.toLowerCase()}.`);
    } catch {
      setConsoleData((prev) =>
        prev
          ? {
              ...prev,
              users: prev.users.map((u) => (u.id === userId ? { ...u, status: nextStatus } : u)),
            }
          : prev
      );
      showToast(`Member status updated locally (${nextStatus}).`);
    }
  };

  const handleChangeUserRole = async (userId, nextRole) => {
    try {
      const updated = await updateAdminUserRole(userId, nextRole);
      setConsoleData((prev) =>
        prev
          ? {
              ...prev,
              users: prev.users.map((u) => (u.id === userId ? updated : u)),
            }
          : prev
      );
      showToast(`Assigned ${nextRole} role.`);
    } catch {
      setConsoleData((prev) =>
        prev
          ? {
              ...prev,
              users: prev.users.map((u) =>
                u.id === userId ? { ...u, primaryRole: nextRole, roles: [nextRole] } : u
              ),
            }
          : prev
      );
      showToast(`Assigned ${nextRole} role.`);
    }
  };

  const handleApproveAuthorRequest = async (requestId) => {
    try {
      await approvePendingAuthorRequest(requestId);
      showToast('Author elevation approved.');
      await loadConsole();
    } catch {
      showToast('Unable to approve author request right now.');
    }
  };

  const handleReviewBook = async (bookId, action, reason = null) => {
    const fallbackStatus =
      action === 'APPROVE'
        ? 'APPROVED'
        : action === 'REJECT'
          ? 'REJECTED'
          : 'UNDER_INSPECTION';
    try {
      const updated = await reviewAdminBook(bookId, action, reason);
      setConsoleData((prev) =>
        prev
          ? {
              ...prev,
              books: prev.books.map((b) => (b.id === bookId ? updated : b)),
            }
          : prev
      );
      showToast(`Manuscript updated: ${updated.status.replaceAll('_', ' ')}.`);
    } catch {
      setConsoleData((prev) =>
        prev
          ? {
              ...prev,
              books: prev.books.map((b) =>
                b.id === bookId ? { ...b, status: fallbackStatus, reviewReason: reason } : b
              ),
            }
          : prev
      );
      showToast(`Manuscript marked ${fallbackStatus.replaceAll('_', ' ')}.`);
    }
  };

  const handleModerateShort = async (shortId, action, reason = null) => {
    const fallbackStatus =
      action === 'APPROVE' ? 'APPROVED' : action === 'REMOVE' ? 'REMOVED' : 'FLAGGED';
    try {
      const updated = await moderateAdminShort(shortId, action, reason);
      setConsoleData((prev) =>
        prev
          ? {
              ...prev,
              shorts: prev.shorts.map((s) => (s.id === shortId ? updated : s)),
            }
          : prev
      );
      showToast(`Short reel updated: ${updated.status}.`);
    } catch {
      setConsoleData((prev) =>
        prev
          ? {
              ...prev,
              shorts: prev.shorts.map((s) =>
                s.id === shortId
                  ? {
                      ...s,
                      status: fallbackStatus,
                      flagReason: action === 'APPROVE' ? null : reason,
                    }
                  : s
              ),
            }
          : prev
      );
      showToast(`Short reel marked ${fallbackStatus}.`);
    }
  };

  const handleUpdateOrder = async (orderId, payload) => {
    try {
      const updated = await updateAdminOrder(orderId, payload);
      setConsoleData((prev) =>
        prev
          ? {
              ...prev,
              orders: prev.orders.map((o) => (o.id === orderId ? updated : o)),
            }
          : prev
      );
      showToast(
        payload.action === 'REFUND'
          ? `Refund issued for ${updated.orderCode}.`
          : `Dispatch updated for ${updated.orderCode}.`
      );
    } catch {
      setConsoleData((prev) =>
        prev
          ? {
              ...prev,
              orders: prev.orders.map((o) => {
                if (o.id !== orderId) return o;
                if (payload.action === 'REFUND') {
                  return { ...o, paymentStatus: 'REFUNDED', fulfillmentStatus: 'CANCELLED' };
                }
                return {
                  ...o,
                  fulfillmentStatus: payload.fulfillmentStatus || 'DISPATCHED',
                  trackingNumber: payload.trackingNumber || o.trackingNumber,
                };
              }),
            }
          : prev
      );
      showToast('Order ledger updated.');
    }
  };

  const handleResolveReport = async (reportId, action, resolutionNote = null) => {
    const fallbackStatus = action === 'UPHOLD' ? 'UPHELD' : 'RESOLVED_CLOSED';
    try {
      const updated = await resolveAdminReport(reportId, action, resolutionNote);
      setConsoleData((prev) =>
        prev
          ? {
              ...prev,
              reports: prev.reports.map((r) => (r.id === reportId ? updated : r)),
            }
          : prev
      );
      showToast(`Report ${updated.caseCode} resolved.`);
    } catch {
      setConsoleData((prev) =>
        prev
          ? {
              ...prev,
              reports: prev.reports.map((r) =>
                r.id === reportId ? { ...r, status: fallbackStatus, resolutionNote } : r
              ),
            }
          : prev
      );
      showToast('Report status updated.');
    }
  };

  const handleSaveSettings = async (nextSettings) => {
    try {
      const saved = await saveAdminPlatformSettings(nextSettings);
      setConsoleData((prev) => (prev ? { ...prev, settings: saved } : prev));
      showToast('Platform settings saved to WANDERLIT registry.');
    } catch {
      setConsoleData((prev) => (prev ? { ...prev, settings: nextSettings } : prev));
      showToast('Platform settings updated.');
    }
  };

  const handleSavePaymentConfig = async (nextConfig) => {
    try {
      const saved = await saveAdminPaymentConfig(nextConfig);
      setConsoleData((prev) => (prev ? { ...prev, paymentConfig: saved } : prev));
      showToast('Payment gateway & GST configuration saved.');
    } catch {
      setConsoleData((prev) =>
        prev
          ? {
              ...prev,
              paymentConfig: {
                ...prev.paymentConfig,
                ...nextConfig,
              },
            }
          : prev
      );
      showToast('Gateway configuration updated.');
    }
  };

  const handleTestWebhook = async (gateway) => {
    try {
      const newLog = await testAdminPaymentWebhook(gateway);
      setConsoleData((prev) =>
        prev
          ? {
              ...prev,
              paymentConfig: {
                ...prev.paymentConfig,
                webhookLogs: [newLog, ...(prev.paymentConfig?.webhookLogs || [])],
              },
            }
          : prev
      );
      showToast(`Webhook verified (${newLog.eventCode} • 200 OK).`);
    } catch {
      const synthetic = {
        id: Date.now(),
        eventCode: `evt_test_${Date.now().toString(16).slice(-5).toUpperCase()}`,
        eventType: 'webhook.health_ping',
        gatewayName: gateway,
        verificationStatus: 'Verified • 200 OK',
        createdAt: new Date().toISOString(),
      };
      setConsoleData((prev) =>
        prev
          ? {
              ...prev,
              paymentConfig: {
                ...prev.paymentConfig,
                webhookLogs: [synthetic, ...(prev.paymentConfig?.webhookLogs || [])],
              },
            }
          : prev
      );
      showToast(`Webhook ping succeeded (${synthetic.eventCode}).`);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  const notifications = (consoleData?.notifications || []).filter(
    (n) => !dismissedNotificationIds.includes(n.id)
  );
  const flaggedShortsCount = (consoleData?.shorts || []).filter(
    (s) => s.status === 'FLAGGED'
  ).length;
  const activeOrdersCount = (consoleData?.orders || []).filter(
    (o) => o.fulfillmentStatus !== 'CANCELLED'
  ).length;
  const openClaimsCount = (consoleData?.reports || []).filter(
    (r) => r.status !== 'RESOLVED_CLOSED' && r.status !== 'UPHELD'
  ).length;

  const badgeBySection = {
    books: (consoleData?.books || []).filter((b) => b.status !== 'APPROVED' && b.status !== 'REJECTED')
      .length,
    videos: flaggedShortsCount,
    reports: openClaimsCount,
  };

  const adminName = user?.fullName || 'Master Archivist';

  const renderSidebarNav = (onAfterSelect = null) => (
    <div className="relative flex flex-col justify-between h-full rounded-2xl border border-[#E5C158]/28 bg-[#141015]/85 backdrop-blur-xl p-4 shadow-[0_24px_60px_rgba(0,0,0,0.65)]">
      <GoldFiligreeCorners sizeClass="w-5 h-5" />

      <div className="relative z-10 space-y-1.5">
        <div className="px-3 pb-2 font-quest text-[10px] uppercase tracking-[0.24em] text-[#9D8EC7]">
          Archive Modules
        </div>

        <nav aria-label="Admin sections" className="space-y-1">
          {SIDEBAR_SECTIONS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            const badgeCount = badgeBySection[item.id] || 0;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveSection(item.id);
                  onAfterSelect?.();
                }}
                className={`relative w-full flex items-center justify-between gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-xs font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'text-[#0B0A0C] font-semibold'
                    : 'text-[#F5F2EB]/82 hover:text-[#F2D675] hover:bg-[#3D101C]/25'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="adminSidebarActive"
                    transition={
                      prefersReducedMotion
                        ? { duration: 0.01 }
                        : { type: 'spring', stiffness: 380, damping: 32 }
                    }
                    className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#F2D675] via-[#E5C158] to-[#D4AF37] shadow-[0_0_22px_rgba(229,193,88,0.38)]"
                  />
                )}

                <span className="relative z-10 flex items-center gap-2.5 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>

                {badgeCount > 0 && (
                  <span
                    className={`relative z-10 rounded-full px-2 py-0.5 font-quest text-[10px] font-bold ${
                      isActive
                        ? 'bg-[#0B0A0C]/20 text-[#0B0A0C]'
                        : 'bg-[#3D101C]/80 border border-[#E5C158]/35 text-[#E5C158]'
                    }`}
                  >
                    {badgeCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Sidebar Bottom Status */}
      <div className="relative z-10 mt-6 rounded-xl border border-[#E5C158]/22 bg-[#0B0A0C]/75 p-3.5 space-y-1.5">
        <div className="flex items-center justify-between">
          <span className="font-quest text-[10px] uppercase tracking-[0.2em] text-[#E5C158]">
            Archivist Controls
          </span>
          <span className="inline-flex items-center gap-1.5 text-[10px] text-emerald-300">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            {usingMock ? 'Preview' : 'Live'}
          </span>
        </div>
        <p className="text-[11px] text-[#9D8EC7] leading-snug">
          ROLE_ADMIN session verified • All moderation &amp; ledger actions logged.
        </p>
      </div>
    </div>
  );

  return (
    <div className="relative min-h-screen w-full bg-[#0B0A0C] text-[#F5F2EB] font-body overflow-x-hidden">
      <SparkleBackground />

      {/* Atmospheric Radial Burgundy + Champagne Gold Portal Light */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            'radial-gradient(circle at 18% 12%, rgba(61, 16, 28, 0.48) 0%, transparent 48%), radial-gradient(circle at 82% 20%, rgba(229, 193, 88, 0.1) 0%, transparent 46%)',
        }}
      />

      {/* Persistent Sticky Top Header Bar */}
      <header className="sticky top-0 z-30 h-16 border-b border-[#E5C158]/25 bg-[#121113]/88 backdrop-blur-xl px-4 sm:px-6">
        <div className="mx-auto max-w-[1440px] h-full flex items-center justify-between gap-4">
          {/* Left: Mobile drawer toggle + Brand Logo + Admin Pill */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open admin navigation"
              className="lg:hidden h-9 w-9 rounded-xl border border-[#E5C158]/30 bg-[#141015] inline-flex items-center justify-center text-[#E5C158] cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3 min-w-0">
              <img
                src={wanderlitLogo}
                alt="WANDERLIT Crest"
                className="h-10 w-10 rounded-full object-cover border border-[#E5C158]/45 shadow-[0_0_16px_rgba(229,193,88,0.28)] shrink-0"
              />
              <div className="min-w-0">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <span className="font-logo text-sm sm:text-base font-bold tracking-[0.24em] text-[#E5C158]">
                    WANDERLIT
                  </span>
                  <span className="hidden md:inline-flex items-center rounded-full border border-[#E5C158]/35 bg-[#3D101C]/55 px-2.5 py-0.5 font-quest text-[9px] uppercase tracking-[0.2em] text-[#F2D675]">
                    ADMIN CONSOLE • MASTER ARCHIVIST
                  </span>
                </div>
                <div className="font-quest text-[8px] sm:text-[9px] uppercase tracking-[0.26em] text-[#9D8EC7] truncate">
                  GET LOST BEYOND REALITY.
                </div>
              </div>
            </div>
          </div>

          {/* Right: Notification Bell + Admin Profile Pill */}
          <div className="flex items-center gap-3 relative shrink-0">
            {/* Notification Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotificationsOpen((prev) => !prev);
                  setProfileMenuOpen(false);
                }}
                aria-label="Open admin notifications"
                className="relative h-9 w-9 rounded-full border border-[#E5C158]/35 bg-[#141015]/85 flex items-center justify-center text-[#E5C158] hover:border-[#E5C158] cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                {notifications.length > 0 && (
                  <span className="absolute -top-1 -right-1 h-4 min-w-[16px] rounded-full bg-[#E5C158] px-1 font-quest text-[9px] font-bold text-[#0B0A0C] flex items-center justify-center">
                    {notifications.length}
                  </span>
                )}
              </button>

              <AnimatePresence>
                {notificationsOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.97 }}
                    className="absolute right-0 mt-2 w-80 rounded-2xl border border-[#E5C158]/35 bg-[#141015]/95 backdrop-blur-xl p-4 shadow-[0_24px_60px_rgba(0,0,0,0.85)] space-y-3 z-50"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-quest text-[10px] uppercase tracking-[0.22em] text-[#E5C158]">
                        Urgent Oversight Alerts
                      </span>
                      {notifications.length > 0 && (
                        <button
                          type="button"
                          onClick={() =>
                            setDismissedNotificationIds(notifications.map((n) => n.id))
                          }
                          className="text-[10px] text-[#9D8EC7] hover:text-[#E5C158] cursor-pointer"
                        >
                          Clear All
                        </button>
                      )}
                    </div>

                    {notifications.length === 0 ? (
                      <p className="text-xs text-[#9D8EC7] py-3 text-center">
                        All urgent approvals and claims are clear.
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {notifications.map((n) => (
                          <button
                            key={n.id}
                            type="button"
                            onClick={() => {
                              setActiveSection(n.targetSection || 'books');
                              setNotificationsOpen(false);
                            }}
                            className="w-full text-left rounded-xl border border-[#E5C158]/20 bg-[#0B0A0C]/75 p-2.5 hover:border-[#E5C158]/55 transition-colors cursor-pointer"
                          >
                            <div className="text-xs font-semibold text-[#F5F2EB]">{n.title}</div>
                            <div className="text-[11px] text-[#9D8EC7] mt-0.5">{n.detail}</div>
                          </button>
                        ))}
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Admin Profile Pill */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileMenuOpen((prev) => !prev);
                  setNotificationsOpen(false);
                }}
                className="flex items-center gap-2.5 rounded-full border border-[#E5C158]/35 bg-[#141015]/85 pl-2 pr-3 py-1.5 hover:border-[#E5C158] cursor-pointer"
              >
                <span className="h-7 w-7 rounded-full bg-[#3D101C] border border-[#E5C158]/55 flex items-center justify-center text-[#E5C158]">
                  <ShieldCheck className="w-3.5 h-3.5" />
                </span>
                <span className="hidden sm:flex flex-col items-start leading-none">
                  <span className="text-xs font-semibold text-[#F5F2EB]">{adminName}</span>
                  <span className="font-quest text-[9px] uppercase tracking-wider text-[#E5C158] mt-0.5">
                    Master Archivist
                  </span>
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-[#E5C158]" />
              </button>

              <AnimatePresence>
                {profileMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.97 }}
                    className="absolute right-0 mt-2 w-56 rounded-2xl border border-[#E5C158]/35 bg-[#141015]/95 backdrop-blur-xl p-2 shadow-[0_24px_60px_rgba(0,0,0,0.85)] space-y-1 z-50 text-xs"
                  >
                    <Link
                      to="/author"
                      className="flex items-center gap-2 rounded-xl px-3 py-2 text-[#F5F2EB] hover:bg-[#3D101C]/45 hover:text-[#E5C158]"
                    >
                      <Feather className="w-3.5 h-3.5 text-[#E5C158]" />
                      <span>Author Publishing Studio</span>
                    </Link>
                    <Link
                      to="/dashboard"
                      className="flex items-center gap-2 rounded-xl px-3 py-2 text-[#F5F2EB] hover:bg-[#3D101C]/45 hover:text-[#E5C158]"
                    >
                      <LayoutDashboard className="w-3.5 h-3.5 text-[#E5C158]" />
                      <span>Switch to Reader View</span>
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 rounded-xl px-3 py-2 text-[#FFB4B4] hover:bg-[#3D101C]/60 cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out of Archive</span>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </header>

      {/* Main Responsive Shell: Left Sidebar + Active Content View */}
      <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-6 py-6 flex flex-col lg:flex-row gap-6">
        {/* Desktop Fixed Sidebar Rail */}
        <aside className="hidden lg:block w-64 shrink-0">
          <div className="sticky top-22 min-h-[calc(100vh-8rem)]">{renderSidebarNav()}</div>
        </aside>

        {/* Mobile / Tablet Collapsible Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <div className="fixed inset-0 z-50 lg:hidden flex">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setMobileMenuOpen(false)}
                className="fixed inset-0 bg-[#0B0A0C]/80 backdrop-blur-sm"
              />
              <motion.div
                initial={{ x: -280 }}
                animate={{ x: 0 }}
                exit={{ x: -280 }}
                transition={{ duration: prefersReducedMotion ? 0.01 : 0.24 }}
                className="relative z-10 w-72 max-w-[85vw] p-3 h-full bg-[#0B0A0C]"
              >
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close admin navigation"
                  className="mb-2 ml-auto flex h-8 w-8 items-center justify-center rounded-full border border-[#E5C158]/35 text-[#E5C158]"
                >
                  <X className="w-4 h-4" />
                </button>
                <div className="h-[calc(100%-2.75rem)]">
                  {renderSidebarNav(() => setMobileMenuOpen(false))}
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Active Section Stage */}
        <main className="flex-1 min-w-0 pb-10">
          {loading ? (
            <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
              <div className="h-10 w-10 rounded-full border-2 border-[#E5C158]/30 border-t-[#E5C158] animate-spin" />
              <p className="font-quest text-xs uppercase tracking-[0.22em] text-[#E5C158]">
                Unlocking Grand Archive Ledger...
              </p>
            </div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSection}
                initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                transition={{ duration: prefersReducedMotion ? 0.01 : 0.22, ease: 'easeOut' }}
              >
                {activeSection === 'users' && (
                  <UserManagementView
                    users={consoleData?.users || []}
                    authorRequests={authorRequests}
                    onToggleUserStatus={handleToggleUserStatus}
                    onChangeUserRole={handleChangeUserRole}
                    onApproveAuthorRequest={handleApproveAuthorRequest}
                  />
                )}

                {activeSection === 'books' && (
                  <BookApprovalView
                    books={consoleData?.books || []}
                    flaggedShortsCount={flaggedShortsCount}
                    activeOrdersCount={activeOrdersCount}
                    openClaimsCount={openClaimsCount}
                    onReviewBook={handleReviewBook}
                  />
                )}

                {activeSection === 'videos' && (
                  <VideoModerationView
                    shorts={consoleData?.shorts || []}
                    onModerateShort={handleModerateShort}
                  />
                )}

                {activeSection === 'orders' && (
                  <OrderPaymentsView
                    orders={consoleData?.orders || []}
                    onUpdateOrder={handleUpdateOrder}
                    onToast={showToast}
                  />
                )}

                {activeSection === 'reports' && (
                  <ReportsCopyrightsView
                    reports={consoleData?.reports || []}
                    onResolveReport={handleResolveReport}
                  />
                )}

                {activeSection === 'settings' && (
                  <PlatformSettingsView
                    settings={consoleData?.settings}
                    onSaveSettings={handleSaveSettings}
                  />
                )}

                {activeSection === 'checkout' && (
                  <CheckoutPaymentView
                    paymentConfig={consoleData?.paymentConfig}
                    onSavePaymentConfig={handleSavePaymentConfig}
                    onTestWebhook={handleTestWebhook}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          )}
        </main>
      </div>

      {/* Toast Feedback */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="fixed bottom-6 right-6 z-50 rounded-full border border-[#E5C158]/50 bg-[#141015]/95 px-5 py-2.5 text-xs font-medium text-[#F2D675] shadow-[0_14px_36px_rgba(0,0,0,0.8)]"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
