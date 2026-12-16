import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  BookMarked,
  CheckCircle2,
  ChevronRight,
  Feather,
  Film,
  LayoutDashboard,
  LogOut,
  MessageSquareQuote,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  UploadCloud,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/useAuth';
import { useTheme } from '../context/useTheme';
import BrandLogo from './BrandLogo';
import GoldFiligreeCorner from './GoldFiligreeCorner';
import { GoldSweepButton } from './ReaderPrimitives';

function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'AR';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function AdminArchivistPassDrawer({
  isOpen,
  onClose,
  profile,
  pendingRequestsCount = 0,
  onJumpToSection,
  onOpenAuthorRequests,
}) {
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();

  const displayName = profile?.fullName || user?.fullName || 'Realm Archivist';
  const displayEmail = profile?.email || user?.email || '';
  const roleTitle = profile?.designation || 'Chief Realm Archivist';
  const clearanceCode = profile?.clearance || 'ARCH-IV · CLEARANCE';

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const handleSignOut = async () => {
    onClose();
    await logout();
    navigate('/login', { replace: true });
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
          aria-label="Admin Archivist Pass"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0.01 : 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/55 backdrop-blur-sm"
          />

          <motion.section
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: -6 }}
            transition={{ duration: prefersReducedMotion ? 0.01 : 0.24, ease: [0.22, 1, 0.36, 1] }}
            className={`relative z-10 mt-14 sm:mt-16 w-full max-w-[400px] rounded-3xl border overflow-hidden p-5 sm:p-6 font-body backdrop-blur-xl ${
              isDark
                ? 'bg-[#141015]/95 border-[#E5C158]/32 text-[#F5F2EB]'
                : 'bg-[#FAF3E3]/98 border-[#B98E28]/45 text-[#1F1712]'
            }`}
            style={{
              boxShadow: isDark
                ? '0 28px 80px rgba(0, 0, 0, 0.78), 0 0 42px rgba(229, 193, 88, 0.16)'
                : '0 24px 60px rgba(45, 28, 12, 0.25)',
            }}
          >
            <GoldFiligreeCorner positionClass="top-2.5 left-2.5" sizeClass="w-6 h-6" />
            <GoldFiligreeCorner positionClass="top-2.5 right-2.5 rotate-90" sizeClass="w-6 h-6" />
            <GoldFiligreeCorner positionClass="bottom-2.5 right-2.5 rotate-180" sizeClass="w-6 h-6" />
            <GoldFiligreeCorner positionClass="bottom-2.5 left-2.5 -rotate-90" sizeClass="w-6 h-6" />

            <div className="relative z-10 space-y-4">
              <div className="flex items-center justify-between">
                <div className="inline-flex items-center gap-2">
                  <BrandLogo className="h-7 w-7" />
                  <div className="leading-none">
                    <span className="block font-logo text-[11px] font-bold tracking-[0.24em] text-[#E5C158]">
                      WANDERLIT
                    </span>
                    <span className={`block font-quest text-[9px] uppercase tracking-[0.22em] mt-0.5 ${mutedText}`}>
                      ARCHIVIST PASS
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close Archivist Pass"
                  className="p-1.5 rounded-full border border-[#E5C158]/30 text-[#E5C158] hover:bg-[#3D101C]/40 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div
                className={`rounded-2xl border p-4 flex items-center gap-3.5 ${
                  isDark ? 'bg-[#0B0A0C]/75 border-[#E5C158]/25' : 'bg-[#FFFDF7]/90 border-[#B98E28]/35'
                }`}
              >
                <div className="h-12 w-12 rounded-full flex items-center justify-center font-logo text-sm font-bold text-[#0B0A0C] bg-gradient-to-br from-[#F2D675] via-[#E5C158] to-[#B98E28] shadow-[0_0_16px_rgba(229,193,88,0.35)] shrink-0">
                  {getInitials(displayName)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-display text-xl font-semibold leading-tight truncate">
                    {displayName}
                  </div>
                  <div className="font-quest text-[10px] uppercase tracking-[0.18em] text-[#E5C158] mt-0.5">
                    {roleTitle} · {clearanceCode}
                  </div>
                  <div className={`text-xs truncate mt-0.5 ${mutedText}`}>{displayEmail}</div>
                </div>
              </div>

              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onJumpToSection('catalog-bookshelf');
                  }}
                  className={`group w-full rounded-2xl border px-3.5 py-2.5 flex items-center justify-between text-left transition-all cursor-pointer ${rowSurface}`}
                >
                  <span className="flex items-center gap-3">
                    <span className="h-8 w-8 rounded-xl flex items-center justify-center bg-[#E5C158]/15 border border-[#E5C158]/30 text-[#E5C158]">
                      <BookMarked className="w-4 h-4" />
                    </span>
                    <span>
                      <span className="block text-sm font-semibold">My Books</span>
                      <span className={`block text-xs ${mutedText}`}>Catalog Bookshelf &amp; Editions</span>
                    </span>
                  </span>
                  <ChevronRight className="w-4 h-4 text-[#E5C158] group-hover:translate-x-1 transition-transform" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onJumpToSection('readers-engagement');
                  }}
                  className={`group w-full rounded-2xl border px-3.5 py-2.5 flex items-center justify-between text-left transition-all cursor-pointer ${rowSurface}`}
                >
                  <span className="flex items-center gap-3">
                    <span className="h-8 w-8 rounded-xl flex items-center justify-center bg-[#9D8EC7]/15 border border-[#9D8EC7]/35 text-[#9D8EC7]">
                      <MessageSquareQuote className="w-4 h-4" />
                    </span>
                    <span>
                      <span className="block text-sm font-semibold">Reader&apos;s Feedback</span>
                      <span className={`block text-xs ${mutedText}`}>Historic Scroll Reviews</span>
                    </span>
                  </span>
                  <ChevronRight className="w-4 h-4 text-[#E5C158] group-hover:translate-x-1 transition-transform" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onJumpToSection('promotion-management');
                  }}
                  className={`group w-full rounded-2xl border px-3.5 py-2.5 flex items-center justify-between text-left transition-all cursor-pointer ${rowSurface}`}
                >
                  <span className="flex items-center gap-3">
                    <span className="h-8 w-8 rounded-xl flex items-center justify-center bg-[#E5C158]/15 border border-[#E5C158]/30 text-[#E5C158]">
                      <Film className="w-4 h-4" />
                    </span>
                    <span>
                      <span className="block text-sm font-semibold">Video Studio</span>
                      <span className={`block text-xs ${mutedText}`}>Promotion Assets &amp; Free Trial</span>
                    </span>
                  </span>
                  <ChevronRight className="w-4 h-4 text-[#E5C158] group-hover:translate-x-1 transition-transform" />
                </button>

                {Array.isArray(user?.roles) && user.roles.includes('ADMIN') && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        navigate('/admin');
                      }}
                      className={`group w-full rounded-2xl border px-3.5 py-2.5 flex items-center justify-between text-left transition-all cursor-pointer ${rowSurface}`}
                    >
                      <span className="flex items-center gap-3">
                        <span className="h-8 w-8 rounded-xl flex items-center justify-center bg-[#E5C158]/15 border border-[#E5C158]/40 text-[#E5C158]">
                          <ShieldCheck className="w-4 h-4" />
                        </span>
                        <span>
                          <span className="block text-sm font-semibold">Admin Console</span>
                          <span className={`block text-xs ${mutedText}`}>Manage Users, Books &amp; Ledger</span>
                        </span>
                      </span>
                      <ChevronRight className="w-4 h-4 text-[#E5C158] group-hover:translate-x-1 transition-transform" />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenAuthorRequests();
                      }}
                      className={`group w-full rounded-2xl border px-3.5 py-2.5 flex items-center justify-between text-left transition-all cursor-pointer ${rowSurface}`}
                    >
                      <span className="flex items-center gap-3">
                        <span className="h-8 w-8 rounded-xl flex items-center justify-center bg-[#3D101C]/70 border border-[#E5C158]/35 text-[#E5C158]">
                          <Users className="w-4 h-4" />
                        </span>
                        <span>
                          <span className="flex items-center gap-2 text-sm font-semibold">
                            <span>Author Clearance</span>
                            {pendingRequestsCount > 0 && (
                              <span className="rounded-full px-2 py-0.5 bg-[#E5C158] text-[#0B0A0C] font-quest text-[10px] font-bold">
                                {pendingRequestsCount}
                              </span>
                            )}
                          </span>
                          <span className={`block text-xs ${mutedText}`}>Approve Pending Authors</span>
                        </span>
                      </span>
                      <ChevronRight className="w-4 h-4 text-[#E5C158] group-hover:translate-x-1 transition-transform" />
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    navigate('/dashboard');
                  }}
                  className={`group w-full rounded-2xl border px-3.5 py-2.5 flex items-center justify-between text-left transition-all cursor-pointer ${rowSurface}`}
                >
                  <span className="flex items-center gap-3">
                    <span className="h-8 w-8 rounded-xl flex items-center justify-center bg-[#9D8EC7]/15 border border-[#9D8EC7]/35 text-[#9D8EC7]">
                      <LayoutDashboard className="w-4 h-4" />
                    </span>
                    <span>
                      <span className="block text-sm font-semibold">Reader Sanctuary</span>
                      <span className={`block text-xs ${mutedText}`}>Switch to Reader Dashboard</span>
                    </span>
                  </span>
                  <ChevronRight className="w-4 h-4 text-[#E5C158] group-hover:translate-x-1 transition-transform" />
                </button>

                <div
                  className={`rounded-2xl border px-3.5 py-2.5 flex items-center justify-between ${
                    isDark ? 'bg-[#0B0A0C]/70 border-[#E5C158]/20' : 'bg-[#FFFDF7]/85 border-[#B98E28]/30'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="h-8 w-8 rounded-xl flex items-center justify-center bg-[#E5C158]/15 border border-[#E5C158]/30 text-[#E5C158]">
                      {isDark ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                    </span>
                    <div>
                      <div className="text-sm font-semibold">Theme Preference</div>
                      <div className={`text-xs ${mutedText}`}>{isDark ? 'Dark Sanctuary' : 'Parchment Light'}</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={!isDark}
                    aria-label="Toggle Dark or Light Mode"
                    onClick={toggleTheme}
                    className={`relative w-12 h-6 rounded-full p-0.5 transition-colors cursor-pointer border ${
                      isDark ? 'bg-[#211A24] border-[#E5C158]/40' : 'bg-[#E5C158] border-[#B98E28]'
                    }`}
                  >
                    <span
                      className={`block w-5 h-5 rounded-full shadow transition-transform ${
                        isDark
                          ? 'bg-[#E5C158] translate-x-0'
                          : 'bg-[#FFFDF7] translate-x-6'
                      }`}
                    />
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={handleSignOut}
                className="w-full rounded-full py-2.5 px-4 border border-[#E5C158]/35 font-quest text-xs uppercase tracking-[0.18em] text-[#E5C158] hover:bg-[#3D101C]/65 inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </motion.section>
        </div>
      )}
    </AnimatePresence>
  );
}

export function ManuscriptStudioModal({
  mode, // 'create' | 'upload' | 'edit' | 'review'
  manuscript,
  isDark,
  onClose,
  onCreate,
  onUpload,
  onUpdate,
  onUpdateStatus,
}) {
  const prefersReducedMotion = useReducedMotion();
  const [title, setTitle] = useState(manuscript?.title || '');
  const [authorName, setAuthorName] = useState(manuscript?.authorName || '');
  const [genre, setGenre] = useState(manuscript?.genre || 'Fantasy');
  const [totalChapters, setTotalChapters] = useState(manuscript?.totalChapters || 14);
  const [currentChapter, setCurrentChapter] = useState(manuscript?.currentChapter || 1);
  const [wordCount, setWordCount] = useState(manuscript?.wordCount || 1200);
  const [synopsis, setSynopsis] = useState(manuscript?.synopsis || '');
  const [content, setContent] = useState(manuscript?.content || '');
  const [fileName, setFileName] = useState(manuscript?.fileName || '');
  const [stage, setStage] = useState(
    manuscript?.stage || (mode === 'upload' ? 'UNDER_REVIEW' : 'DRAFT')
  );
  const [editorialNotes, setEditorialNotes] = useState(manuscript?.editorialNotes || '');
  const [highlightBadge, setHighlightBadge] = useState(manuscript?.highlightBadge || '');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleFilePick = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    if (!title.trim()) {
      setTitle(file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '));
    }
    if (file.type.startsWith('text/') || /\.(txt|md)$/i.test(file.name)) {
      try {
        const text = await file.text();
        if (text) {
          setContent(text.slice(0, 12000));
          setWordCount(text.trim().split(/\s+/).length);
        }
      } catch {
        // ignore read error
      }
    } else {
      setWordCount((prev) => (prev > 2000 ? prev : 36500));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg('');
    try {
      if (mode === 'create') {
        await onCreate({
          title,
          authorName,
          genre,
          totalChapters: Number(totalChapters),
          synopsis,
          content,
          stage,
        });
      } else if (mode === 'upload') {
        await onUpload({
          title,
          authorName,
          genre,
          fileName: fileName || `${title.toLowerCase().replace(/\s+/g, '-')}.docx`,
          wordCount: Number(wordCount),
          totalChapters: Number(totalChapters),
          synopsis,
          content,
          stage,
        });
      } else if (mode === 'edit' && manuscript) {
        const computedWords = content.trim()
          ? Math.max(Number(wordCount), content.trim().split(/\s+/).length)
          : Number(wordCount);
        await onUpdate(manuscript.id, {
          title,
          genre,
          wordCount: computedWords,
          currentChapter: Number(currentChapter),
          totalChapters: Number(totalChapters),
          synopsis,
          content,
          stage,
          editorialNotes,
        });
      } else if (mode === 'review' && manuscript) {
        await onUpdateStatus(manuscript.id, {
          stage,
          editorialNotes,
          highlightBadge,
        });
      }
      onClose();
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Unable to save manuscript changes.');
    } finally {
      setSaving(false);
    }
  };

  const inputClass = `w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#E5C158] ${
    isDark
      ? 'bg-[#0B0A0C]/85 border-[#E5C158]/28 text-[#F5F2EB]'
      : 'bg-[#FFFDF7] border-[#B98E28]/35 text-[#1F1712]'
  }`;

  const modalTitle =
    mode === 'create'
      ? 'Start New Editorial Project'
      : mode === 'upload'
        ? 'Upload Manuscript Folio'
        : mode === 'review'
          ? 'Editorial Review & Seal'
          : 'Continue Writing Manuscript';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={modalTitle}
    >
      <div className="fixed inset-0 bg-black/75 backdrop-blur-sm" onClick={onClose} />

      <motion.form
        onSubmit={handleSubmit}
        initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: 8 }}
        className={`relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl border p-6 sm:p-8 backdrop-blur-xl space-y-5 ${
          isDark
            ? 'bg-[#141015]/95 border-[#E5C158]/35 text-[#F5F2EB]'
            : 'bg-[#FAF3E3]/98 border-[#B98E28]/45 text-[#1F1712]'
        }`}
        style={{
          boxShadow: '0 28px 90px rgba(0,0,0,0.82), 0 0 42px rgba(229,193,88,0.16)',
        }}
      >
        <GoldFiligreeCorner positionClass="top-3 left-3" />
        <GoldFiligreeCorner positionClass="top-3 right-3 rotate-90" />

        <div className="flex items-start justify-between gap-4 border-b border-[#E5C158]/20 pb-4">
          <div>
            <span className="inline-flex items-center gap-1.5 font-quest text-[10px] uppercase tracking-[0.22em] text-[#E5C158]">
              <Feather className="w-3 h-3" />
              WANDERLIT Publishing Studio
            </span>
            <h3 className="font-display text-3xl font-semibold mt-1">{modalTitle}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 rounded-full border border-[#E5C158]/30 text-[#E5C158] hover:bg-[#3D101C]/40 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {errorMsg && (
          <div className="rounded-xl border border-[#E05252]/50 bg-[#3D101C]/70 px-4 py-2.5 text-xs text-[#FFD7D7]">
            {errorMsg}
          </div>
        )}

        {mode === 'review' && manuscript ? (
          <div className="space-y-4">
            <div className="rounded-2xl border border-[#E5C158]/20 bg-[#0B0A0C]/55 p-4 space-y-1.5">
              <div className="font-display text-2xl font-semibold">{manuscript.title}</div>
              <div className="text-xs text-[#9D8EC7]">
                {manuscript.authorName} · {manuscript.genre} · {manuscript.wordCount?.toLocaleString()} words
              </div>
              <p className="text-xs opacity-80 pt-1">{manuscript.synopsis}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="font-quest text-[10px] uppercase tracking-wider text-[#E5C158]">
                  Publication Stage
                </label>
                <select value={stage} onChange={(e) => setStage(e.target.value)} className={inputClass}>
                  <option value="DRAFT">Draft</option>
                  <option value="EDITING">Editing</option>
                  <option value="UNDER_REVIEW">Under Review</option>
                  <option value="IN_PRODUCTION">In Production</option>
                  <option value="PRE_ORDER">Pre-order</option>
                  <option value="PUBLISHED">Published</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="font-quest text-[10px] uppercase tracking-wider text-[#E5C158]">
                  Catalog Highlight Badge
                </label>
                <select
                  value={highlightBadge}
                  onChange={(e) => setHighlightBadge(e.target.value)}
                  className={inputClass}
                >
                  <option value="">None</option>
                  <option value="Best Seller">Best Seller</option>
                  <option value="4.9 ★ Rating">4.9 ★ Rating</option>
                  <option value="Trending">Trending</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="font-quest text-[10px] uppercase tracking-wider text-[#E5C158]">
                Archivist Editorial Notes
              </label>
              <textarea
                rows={3}
                value={editorialNotes}
                onChange={(e) => setEditorialNotes(e.target.value)}
                placeholder="Record copy-edit guidance, seal approval, or production notes..."
                className={inputClass}
              />
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {mode === 'upload' && (
              <label className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-[#E5C158]/45 bg-[#0B0A0C]/55 px-4 py-6 text-center cursor-pointer hover:border-[#E5C158] transition-colors">
                <UploadCloud className="w-7 h-7 text-[#E5C158]" />
                <span className="font-quest text-xs uppercase tracking-wider text-[#E5C158]">
                  {fileName ? `Selected: ${fileName}` : 'Choose .DOCX, .PDF, .TXT or .MD Manuscript'}
                </span>
                <span className="text-xs opacity-70">
                  Text files automatically extract word count and opening folio
                </span>
                <input
                  type="file"
                  accept=".txt,.md,.doc,.docx,.pdf"
                  onChange={handleFilePick}
                  className="hidden"
                />
              </label>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="font-quest text-[10px] uppercase tracking-wider text-[#E5C158]">
                  Manuscript Title
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Echoes of the Golden Spire"
                  className={inputClass}
                />
              </div>
              <div className="space-y-1.5">
                <label className="font-quest text-[10px] uppercase tracking-wider text-[#E5C158]">
                  Author / Pen Name
                </label>
                <input
                  type="text"
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder="Leave blank to use your name"
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="space-y-1.5 col-span-2 sm:col-span-1">
                <label className="font-quest text-[10px] uppercase tracking-wider text-[#E5C158]">
                  Genre
                </label>
                <input
                  type="text"
                  required
                  value={genre}
                  onChange={(e) => setGenre(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div className="space-y-1.5">
                <label className="font-quest text-[10px] uppercase tracking-wider text-[#E5C158]">
                  Stage
                </label>
                <select value={stage} onChange={(e) => setStage(e.target.value)} className={inputClass}>
                  <option value="DRAFT">Draft</option>
                  <option value="EDITING">Editing</option>
                  <option value="UNDER_REVIEW">Under Review</option>
                  <option value="IN_PRODUCTION">In Production</option>
                  <option value="PRE_ORDER">Pre-order</option>
                  <option value="PUBLISHED">Published</option>
                </select>
              </div>
              {mode === 'edit' ? (
                <div className="space-y-1.5">
                  <label className="font-quest text-[10px] uppercase tracking-wider text-[#E5C158]">
                    Chapter
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={200}
                    value={currentChapter}
                    onChange={(e) => setCurrentChapter(e.target.value)}
                    className={inputClass}
                  />
                </div>
              ) : (
                <div className="space-y-1.5">
                  <label className="font-quest text-[10px] uppercase tracking-wider text-[#E5C158]">
                    Word Count
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={wordCount}
                    onChange={(e) => setWordCount(e.target.value)}
                    className={inputClass}
                  />
                </div>
              )}
              <div className="space-y-1.5">
                <label className="font-quest text-[10px] uppercase tracking-wider text-[#E5C158]">
                  Total Ch.
                </label>
                <input
                  type="number"
                  min={1}
                  max={200}
                  value={totalChapters}
                  onChange={(e) => setTotalChapters(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="font-quest text-[10px] uppercase tracking-wider text-[#E5C158]">
                Editorial Synopsis
              </label>
              <textarea
                rows={2}
                required
                value={synopsis}
                onChange={(e) => setSynopsis(e.target.value)}
                placeholder="Brief logline or blurb for the catalog..."
                className={inputClass}
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-quest text-[10px] uppercase tracking-wider text-[#E5C158]">
                Draft Passage / Manuscript Text
              </label>
              <textarea
                rows={5}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Begin writing your opening scene or chapter draft..."
                className={`${inputClass} font-display text-base leading-relaxed`}
              />
            </div>
          </div>
        )}

        <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#E5C158]/20">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full px-4 py-2 font-quest text-xs uppercase tracking-wider text-[#9D8EC7] hover:text-[#E5C158] cursor-pointer"
          >
            Cancel
          </button>
          <GoldSweepButton type="submit" disabled={saving} className="px-6 py-2.5 text-xs">
            <Sparkles className="w-3.5 h-3.5" />
            <span>
              {saving
                ? 'Saving to Archive...'
                : mode === 'review'
                  ? 'Apply Editorial Seal'
                  : mode === 'upload'
                    ? 'Upload Manuscript'
                    : 'Save Manuscript'}
            </span>
          </GoldSweepButton>
        </div>
      </motion.form>
    </div>
  );
}

export function AuthorRequestsModal({
  isOpen,
  onClose,
  requests = [],
  approvingId,
  onApprove,
  isDark,
}) {
  const prefersReducedMotion = useReducedMotion();

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Pending Author Onboarding Requests"
    >
      <div className="fixed inset-0 bg-black/75 backdrop-blur-sm" onClick={onClose} />
      <motion.div
        initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: 8 }}
        className={`relative z-10 w-full max-w-xl max-h-[85vh] overflow-y-auto rounded-3xl border p-6 sm:p-7 space-y-5 backdrop-blur-xl ${
          isDark
            ? 'bg-[#141015]/95 border-[#E5C158]/35 text-[#F5F2EB]'
            : 'bg-[#FAF3E3]/98 border-[#B98E28]/45 text-[#1F1712]'
        }`}
      >
        <GoldFiligreeCorner positionClass="top-3 left-3" />
        <GoldFiligreeCorner positionClass="top-3 right-3 rotate-90" />

        <div className="flex items-start justify-between gap-4 border-b border-[#E5C158]/20 pb-3">
          <div>
            <span className="inline-flex items-center gap-1.5 font-quest text-[10px] uppercase tracking-[0.22em] text-[#E5C158]">
              <ShieldCheck className="w-3.5 h-3.5" />
              Archivist Clearance
            </span>
            <h3 className="font-display text-2xl sm:text-3xl font-semibold mt-0.5">
              Pending Author Requests
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close author requests"
            className="p-2 rounded-full border border-[#E5C158]/30 text-[#E5C158] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {requests.length === 0 ? (
          <div className="rounded-2xl border border-[#E5C158]/20 bg-[#0B0A0C]/55 p-6 text-center text-sm text-[#9D8EC7]">
            No pending author onboarding requests at this moment.
          </div>
        ) : (
          <div className="space-y-3">
            {requests.map((req) => (
              <div
                key={req.id}
                className="rounded-2xl border border-[#E5C158]/25 bg-[#0B0A0C]/65 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-0.5">
                  <div className="font-display text-xl font-semibold">{req.penName}</div>
                  <div className="text-xs text-[#9D8EC7]">{req.email}</div>
                </div>
                <GoldSweepButton
                  disabled={approvingId === req.id}
                  onClick={() => onApprove(req.id)}
                  className="px-4 py-2 text-[11px]"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{approvingId === req.id ? 'Approving...' : 'Approve Author'}</span>
                </GoldSweepButton>
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}
