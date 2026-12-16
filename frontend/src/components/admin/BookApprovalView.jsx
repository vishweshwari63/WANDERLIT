import { useMemo, useState } from 'react';
import {
  BookCheck,
  BookOpen,
  CheckCircle2,
  Eye,
  Film,
  Package,
  Search,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import { AnimatePresence } from 'framer-motion';
import { formatRelativeDate } from '../../services/adminApi';
import {
  AdminKpiCard,
  AdminModal,
  GoldFiligreeCorners,
  StatusPill,
} from './AdminPrimitives';

export default function BookApprovalView({
  books = [],
  flaggedShortsCount = 0,
  activeOrdersCount = 0,
  openClaimsCount = 0,
  onReviewBook,
}) {
  const [search, setSearch] = useState('');
  const [realmFilter, setRealmFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [sortOrder, setSortOrder] = useState('NEWEST');

  const [inspectBook, setInspectBook] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [busyId, setBusyId] = useState(null);

  const realms = useMemo(() => {
    const set = new Set(books.map((b) => b.genreRealm).filter(Boolean));
    return ['ALL', ...Array.from(set)];
  }, [books]);

  const filteredBooks = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = books.filter((b) => {
      const matchesSearch =
        !q ||
        (b.title || '').toLowerCase().includes(q) ||
        (b.authorName || '').toLowerCase().includes(q) ||
        (b.genreRealm || '').toLowerCase().includes(q);
      const matchesRealm = realmFilter === 'ALL' || b.genreRealm === realmFilter;
      const matchesStatus = statusFilter === 'ALL' || b.status === statusFilter;
      return matchesSearch && matchesRealm && matchesStatus;
    });
    return [...list].sort((a, b) => {
      const da = new Date(a.submittedAt || 0).getTime();
      const db = new Date(b.submittedAt || 0).getTime();
      return sortOrder === 'NEWEST' ? db - da : da - db;
    });
  }, [books, search, realmFilter, statusFilter, sortOrder]);

  const pendingApprovals = books.filter(
    (b) => b.status === 'PENDING_REVIEW' || b.status === 'UNDER_INSPECTION' || b.status === 'REVIEW_DELAYED'
  ).length;

  const handleAction = async (bookId, action, reason = null) => {
    setBusyId(bookId);
    try {
      await onReviewBook(bookId, action, reason);
      if (action === 'REJECT') {
        setRejectTarget(null);
        setRejectReason('');
      }
      if (inspectBook && inspectBook.id === bookId) {
        setInspectBook(null);
      }
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Filters */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <span className="font-quest text-[10px] uppercase tracking-[0.24em] text-[#E5C158]">
            Manuscript Verification
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold mt-0.5">
            Book Approval &amp; Editorial Queue
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex items-center rounded-xl border border-[#E5C158]/28 bg-[#0B0A0C]/80 px-3 py-2 min-w-[220px]">
            <Search className="w-3.5 h-3.5 text-[#E5C158] mr-2 shrink-0" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title, author, genre..."
              className="w-full bg-transparent text-xs text-[#F5F2EB] placeholder:text-[#9D8EC7]/65 focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter by realm"
            value={realmFilter}
            onChange={(e) => setRealmFilter(e.target.value)}
            className="rounded-xl border border-[#E5C158]/28 bg-[#141015] px-3 py-2 font-quest text-xs text-[#F5F2EB] focus:border-[#E5C158] focus:outline-none"
          >
            {realms.map((realm) => (
              <option key={realm} value={realm}>
                {realm === 'ALL' ? 'All Realms' : realm}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-[#E5C158]/28 bg-[#141015] px-3 py-2 font-quest text-xs text-[#F5F2EB] focus:border-[#E5C158] focus:outline-none"
          >
            <option value="ALL">Pending Status (All)</option>
            <option value="PENDING_REVIEW">Pending Review</option>
            <option value="UNDER_INSPECTION">Under Inspection</option>
            <option value="REVIEW_DELAYED">Review Delayed</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
          </select>

          <select
            aria-label="Sort by date"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
            className="rounded-xl border border-[#E5C158]/28 bg-[#141015] px-3 py-2 font-quest text-xs text-[#F5F2EB] focus:border-[#E5C158] focus:outline-none"
          >
            <option value="NEWEST">Date: Newest First</option>
            <option value="OLDEST">Date: Oldest First</option>
          </select>
        </div>
      </div>

      {/* 4 Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <AdminKpiCard
          label="Pending Approvals"
          value={pendingApprovals}
          sublabel="Editorial manuscripts queued"
          icon={BookCheck}
          sparkline={[6, 5, 7, 5, 4, 6, 4, pendingApprovals]}
        />
        <AdminKpiCard
          label="Flagged Videos"
          value={flaggedShortsCount}
          sublabel="Shorts awaiting moderation"
          icon={Film}
          accent="#E05252"
          sparkline={[2, 3, 2, 1, 2, 1, 2, flaggedShortsCount]}
        />
        <AdminKpiCard
          label="Active Orders"
          value={activeOrdersCount}
          sublabel="Print & digital fulfillments"
          icon={Package}
          accent="#9D8EC7"
          sparkline={[14, 18, 17, 22, 24, 21, 26, activeOrdersCount]}
        />
        <AdminKpiCard
          label="Copyright Claims"
          value={openClaimsCount}
          sublabel="Open DMCA / plagiarism checks"
          icon={ShieldAlert}
          accent="#E05252"
          sparkline={[3, 2, 2, 3, 1, 2, 2, openClaimsCount]}
        />
      </div>

      {/* Book Submission Queue Table */}
      <div className="relative rounded-2xl border border-[#E5C158]/28 bg-[#141015]/80 backdrop-blur-xl overflow-hidden">
        <GoldFiligreeCorners sizeClass="w-5 h-5" />
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E5C158]/18 bg-[#0B0A0C]/65 font-quest text-[10px] uppercase tracking-[0.2em] text-[#E5C158]">
                <th className="py-3.5 px-5">Manuscript</th>
                <th className="py-3.5 px-4">Genre / Realm</th>
                <th className="py-3.5 px-4">Submitted</th>
                <th className="py-3.5 px-4">Word Count</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5C158]/12 text-xs">
              {filteredBooks.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-[#9D8EC7]">
                    No manuscripts match your current queue filter.
                  </td>
                </tr>
              ) : (
                filteredBooks.map((book) => (
                  <tr key={book.id} className="hover:bg-[#3D101C]/20 transition-colors">
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-3">
                        <div
                          className="h-12 w-9 rounded border border-[#E5C158]/45 shrink-0 flex items-center justify-center shadow-md"
                          style={{ background: book.coverGradient }}
                        >
                          <BookOpen className="w-3.5 h-3.5 text-[#E5C158]" />
                        </div>
                        <div className="min-w-0">
                          <div className="font-display text-base font-semibold text-[#F5F2EB] truncate">
                            {book.title}
                          </div>
                          <div className="text-[11px] text-[#9D8EC7] truncate">
                            {book.authorName} • {book.language}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="inline-flex rounded-full border border-[#E5C158]/25 bg-[#0B0A0C]/65 px-2.5 py-0.5 font-quest text-[10px] uppercase tracking-wider text-[#F2D675]">
                        {book.genreRealm}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-[#F5F2EB]/75">
                      {formatRelativeDate(book.submittedAt)}
                    </td>
                    <td className="py-3.5 px-4 font-quest text-[#E5C158]">
                      {(book.wordCount || 0).toLocaleString()} words
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusPill value={book.status} />
                    </td>
                    <td className="py-3.5 px-5">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setInspectBook(book)}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#9D8EC7]/35 bg-[#0B0A0C]/70 px-2.5 py-1.5 font-quest text-[10px] uppercase tracking-wider text-[#D2C7F2] hover:border-[#9D8EC7] cursor-pointer"
                        >
                          <Eye className="w-3 h-3" />
                          <span>Inspect</span>
                        </button>
                        <button
                          type="button"
                          disabled={busyId === book.id || book.status === 'APPROVED'}
                          onClick={() => handleAction(book.id, 'APPROVE')}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#E5C158] px-2.5 py-1.5 font-quest text-[10px] font-semibold uppercase tracking-wider text-[#0B0A0C] hover:bg-[#F2D675] disabled:opacity-45 cursor-pointer"
                        >
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Approve</span>
                        </button>
                        <button
                          type="button"
                          disabled={busyId === book.id || book.status === 'REJECTED'}
                          onClick={() => {
                            setRejectTarget(book);
                            setRejectReason('');
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#E05252]/45 bg-[#3D101C]/60 px-2.5 py-1.5 font-quest text-[10px] uppercase tracking-wider text-[#FFB4B4] hover:border-[#E05252] disabled:opacity-45 cursor-pointer"
                        >
                          <XCircle className="w-3 h-3" />
                          <span>Reject</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Manuscript Inspection Drawer/Modal */}
      <AnimatePresence>
        {inspectBook && (
          <AdminModal
            title={inspectBook.title}
            subtitle={`${inspectBook.genreRealm} • ${inspectBook.language}`}
            onClose={() => setInspectBook(null)}
            maxWidth="max-w-2xl"
          >
            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-2xl border border-[#E5C158]/22 bg-[#0B0A0C]/70 p-4">
                <div>
                  <div className="font-quest text-[10px] uppercase text-[#9D8EC7]">Author</div>
                  <div className="font-semibold mt-0.5">{inspectBook.authorName}</div>
                  <div className="text-[11px] text-[#9D8EC7]">{inspectBook.authorEmail}</div>
                </div>
                <div>
                  <div className="font-quest text-[10px] uppercase text-[#9D8EC7]">Length</div>
                  <div className="font-quest text-sm text-[#E5C158] mt-0.5">
                    {(inspectBook.wordCount || 0).toLocaleString()} words
                  </div>
                </div>
                <div>
                  <div className="font-quest text-[10px] uppercase text-[#9D8EC7]">Current Status</div>
                  <div className="mt-1">
                    <StatusPill value={inspectBook.status} />
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="font-quest text-[10px] uppercase tracking-wider text-[#E5C158]">
                  Editorial Synopsis
                </div>
                <p className="leading-relaxed text-[#F5F2EB]/85">{inspectBook.synopsis}</p>
              </div>

              <div className="rounded-2xl border border-[#E5C158]/25 bg-[#0B0A0C]/75 p-4 space-y-1.5">
                <div className="font-quest text-[10px] uppercase tracking-wider text-[#E5C158]">
                  Opening Chapter Excerpt
                </div>
                <p className="font-display italic text-base leading-relaxed text-[#F5F2EB]">
                  {inspectBook.sampleExcerpt}
                </p>
              </div>

              {inspectBook.reviewReason && (
                <div className="rounded-xl border border-[#E05252]/40 bg-[#3D101C]/45 p-3 text-[#FFB4B4]">
                  Review Note: {inspectBook.reviewReason}
                </div>
              )}

              <div className="flex flex-wrap justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  disabled={busyId === inspectBook.id}
                  onClick={() => handleAction(inspectBook.id, 'INSPECT')}
                  className="rounded-full border border-[#9D8EC7]/45 px-4 py-2 font-quest text-xs uppercase tracking-wider text-[#D2C7F2] cursor-pointer"
                >
                  Mark Under Inspection
                </button>
                <button
                  type="button"
                  disabled={busyId === inspectBook.id}
                  onClick={() => handleAction(inspectBook.id, 'APPROVE')}
                  className="rounded-full bg-[#E5C158] px-5 py-2 font-quest text-xs font-semibold uppercase tracking-wider text-[#0B0A0C] cursor-pointer"
                >
                  Approve Manuscript
                </button>
              </div>
            </div>
          </AdminModal>
        )}
      </AnimatePresence>

      {/* Reject Reason Modal */}
      <AnimatePresence>
        {rejectTarget && (
          <AdminModal
            title={`Reject • ${rejectTarget.title}`}
            subtitle="Editorial Revision Notice"
            onClose={() => setRejectTarget(null)}
          >
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleAction(rejectTarget.id, 'REJECT', rejectReason);
              }}
              className="space-y-4"
            >
              <div className="space-y-1.5">
                <label className="font-quest text-[11px] uppercase tracking-wider text-[#9D8EC7]">
                  Feedback sent to {rejectTarget.authorName}
                </label>
                <textarea
                  required
                  rows={3}
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  placeholder="Describe formatting, content guideline, or metadata corrections required..."
                  className="w-full rounded-xl border border-[#E5C158]/30 bg-[#0B0A0C]/80 p-3 text-xs text-[#F5F2EB] focus:border-[#E5C158] focus:outline-none"
                />
              </div>
              <div className="flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setRejectTarget(null)}
                  className="rounded-full px-4 py-2 text-xs text-[#9D8EC7] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busyId === rejectTarget.id}
                  className="rounded-full bg-[#E05252] px-5 py-2 font-quest text-xs font-semibold uppercase tracking-wider text-[#F5F2EB] cursor-pointer"
                >
                  Confirm Rejection
                </button>
              </div>
            </form>
          </AdminModal>
        )}
      </AnimatePresence>
    </div>
  );
}
