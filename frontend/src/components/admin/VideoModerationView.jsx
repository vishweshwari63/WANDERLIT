import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Film,
  Flag,
  Play,
  Search,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import { AnimatePresence } from 'framer-motion';
import quietLibraryImg from '../../assets/Quiet_library.jpeg';
import { formatRelativeDate } from '../../services/adminApi';
import {
  AdminKpiCard,
  AdminModal,
  GoldFiligreeCorners,
  StatusPill,
} from './AdminPrimitives';

export default function VideoModerationView({ shorts = [], onModerateShort }) {
  const [search, setSearch] = useState('');
  const [moodFilter, setMoodFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [sortOrder, setSortOrder] = useState('NEWEST');
  const [previewReel, setPreviewReel] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const moods = useMemo(() => {
    const set = new Set(shorts.map((s) => s.mood).filter(Boolean));
    return ['ALL', ...Array.from(set)];
  }, [shorts]);

  const filteredShorts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = shorts.filter((s) => {
      const matchesSearch =
        !q ||
        (s.title || '').toLowerCase().includes(q) ||
        (s.caption || '').toLowerCase().includes(q) ||
        (s.uploadedBy || '').toLowerCase().includes(q) ||
        (s.linkedBookTitle || '').toLowerCase().includes(q);
      const matchesMood = moodFilter === 'ALL' || s.mood === moodFilter;
      const matchesStatus = statusFilter === 'ALL' || s.status === statusFilter;
      return matchesSearch && matchesMood && matchesStatus;
    });
    return [...list].sort((a, b) => {
      const da = new Date(a.submittedAt || 0).getTime();
      const db = new Date(b.submittedAt || 0).getTime();
      return sortOrder === 'NEWEST' ? db - da : da - db;
    });
  }, [shorts, search, moodFilter, statusFilter, sortOrder]);

  const totalCount = shorts.length;
  const flaggedCount = shorts.filter((s) => s.status === 'FLAGGED').length;
  const approvedCount = shorts.filter((s) => s.status === 'APPROVED').length;
  const removedCount = shorts.filter((s) => s.status === 'REMOVED').length;

  const handleModerate = async (shortId, action, reason = null) => {
    setBusyId(shortId);
    try {
      await onModerateShort(shortId, action, reason);
      if (previewReel?.id === shortId) {
        setPreviewReel(null);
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
            60s Book Reels Safety
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold mt-0.5">
            Video Moderation &amp; Shorts Queue
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex items-center rounded-xl border border-[#E5C158]/28 bg-[#0B0A0C]/80 px-3 py-2 min-w-[210px]">
            <Search className="w-3.5 h-3.5 text-[#E5C158] mr-2 shrink-0" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title, uploader, book..."
              className="w-full bg-transparent text-xs text-[#F5F2EB] placeholder:text-[#9D8EC7]/65 focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter by mood"
            value={moodFilter}
            onChange={(e) => setMoodFilter(e.target.value)}
            className="rounded-xl border border-[#E5C158]/28 bg-[#141015] px-3 py-2 font-quest text-xs text-[#F5F2EB] focus:border-[#E5C158] focus:outline-none"
          >
            {moods.map((m) => (
              <option key={m} value={m}>
                {m === 'ALL' ? 'All Moods' : m}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by moderation status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-[#E5C158]/28 bg-[#141015] px-3 py-2 font-quest text-xs text-[#F5F2EB] focus:border-[#E5C158] focus:outline-none"
          >
            <option value="ALL">All Statuses</option>
            <option value="FLAGGED">Flagged Only</option>
            <option value="PENDING_REVIEW">Pending Review</option>
            <option value="APPROVED">Approved</option>
            <option value="REMOVED">Removed</option>
          </select>

          <select
            aria-label="Sort reels"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
            className="rounded-xl border border-[#E5C158]/28 bg-[#141015] px-3 py-2 font-quest text-xs text-[#F5F2EB] focus:border-[#E5C158] focus:outline-none"
          >
            <option value="NEWEST">Sort by Date: Newest</option>
            <option value="OLDEST">Sort by Date: Oldest</option>
          </select>
        </div>
      </div>

      {/* 4 Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <AdminKpiCard
          label="Total Shorts Reels"
          value={totalCount}
          sublabel="Author & admin promos"
          icon={Film}
          sparkline={[10, 14, 16, 19, 22, 24, 28, totalCount]}
        />
        <AdminKpiCard
          label="Flagged for Review"
          value={flaggedCount}
          sublabel="Audio or copyright flags"
          icon={ShieldAlert}
          accent="#E05252"
          sparkline={[2, 3, 2, 2, 1, 2, 1, flaggedCount]}
        />
        <AdminKpiCard
          label="Approved Reels"
          value={approvedCount}
          sublabel="Live in Shorts discovery"
          icon={CheckCircle2}
          sparkline={[6, 9, 11, 14, 16, 18, 21, approvedCount]}
        />
        <AdminKpiCard
          label="Removed / Takedowns"
          value={removedCount}
          sublabel="Policy enforcement actions"
          icon={Trash2}
          accent="#9D8EC7"
          sparkline={[0, 1, 0, 1, 1, 0, 1, removedCount]}
        />
      </div>

      {/* Shorts Moderation Table */}
      <div className="relative rounded-2xl border border-[#E5C158]/28 bg-[#141015]/80 backdrop-blur-xl overflow-hidden">
        <GoldFiligreeCorners sizeClass="w-5 h-5" />
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E5C158]/18 bg-[#0B0A0C]/65 font-quest text-[10px] uppercase tracking-[0.2em] text-[#E5C158]">
                <th className="py-3.5 px-5">Reel</th>
                <th className="py-3.5 px-4">Uploaded By</th>
                <th className="py-3.5 px-4">Linked Book</th>
                <th className="py-3.5 px-4">Mood &amp; Duration</th>
                <th className="py-3.5 px-4">Status / Flag</th>
                <th className="py-3.5 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5C158]/12 text-xs">
              {filteredShorts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-[#9D8EC7]">
                    No book reels match the selected moderation filters.
                  </td>
                </tr>
              ) : (
                filteredShorts.map((reel) => (
                  <tr key={reel.id} className="hover:bg-[#3D101C]/20 transition-colors">
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setPreviewReel(reel)}
                          aria-label={`Preview ${reel.title}`}
                          className="relative h-14 w-10 rounded-lg border border-[#E5C158]/45 overflow-hidden shrink-0 group cursor-pointer"
                        >
                          <img
                            src={quietLibraryImg}
                            alt=""
                            className="h-full w-full object-cover opacity-80 group-hover:scale-105 transition-transform"
                          />
                          <span className="absolute inset-0 bg-[#0B0A0C]/45 flex items-center justify-center">
                            <Play className="w-3.5 h-3.5 text-[#E5C158] fill-[#E5C158]" />
                          </span>
                        </button>
                        <div className="min-w-0 max-w-xs">
                          <div className="font-semibold text-[#F5F2EB] truncate">
                            {reel.title}
                          </div>
                          <div className="text-[11px] text-[#9D8EC7] truncate">
                            {reel.caption}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-medium text-[#F5F2EB]">{reel.uploadedBy}</div>
                      <div className="font-quest text-[10px] uppercase tracking-wider text-[#E5C158]">
                        {reel.uploaderRole} • {formatRelativeDate(reel.submittedAt)}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-display text-sm font-medium text-[#F5F2EB]">
                      {reel.linkedBookTitle}
                    </td>
                    <td className="py-3.5 px-4 font-quest text-[#D2C7F2]">
                      {reel.durationLabel}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="space-y-1">
                        <StatusPill
                          value={reel.status}
                          label={
                            reel.status === 'FLAGGED'
                              ? 'Flagged • Audio/Copyright'
                              : undefined
                          }
                        />
                        {reel.flagReason && (
                          <div className="text-[10px] text-[#FFB4B4] max-w-[180px] truncate">
                            {reel.flagReason}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-5">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setPreviewReel(reel)}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#E5C158]/30 bg-[#0B0A0C]/70 px-2.5 py-1.5 font-quest text-[10px] uppercase tracking-wider text-[#E5C158] hover:border-[#E5C158] cursor-pointer"
                        >
                          <Play className="w-3 h-3" />
                          <span>Preview</span>
                        </button>
                        <button
                          type="button"
                          disabled={busyId === reel.id || reel.status === 'APPROVED'}
                          onClick={() => handleModerate(reel.id, 'APPROVE')}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#E5C158] px-2.5 py-1.5 font-quest text-[10px] font-semibold uppercase tracking-wider text-[#0B0A0C] disabled:opacity-45 cursor-pointer"
                        >
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Approve</span>
                        </button>
                        <button
                          type="button"
                          disabled={busyId === reel.id || reel.status === 'REMOVED'}
                          onClick={() =>
                            handleModerate(
                              reel.id,
                              reel.status === 'FLAGGED' ? 'REMOVE' : 'FLAG',
                              reel.status === 'FLAGGED'
                                ? 'Removed after copyright review'
                                : 'Flagged for audio/copyright review'
                            )
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-[#E05252]/45 bg-[#3D101C]/65 px-2.5 py-1.5 font-quest text-[10px] uppercase tracking-wider text-[#FFB4B4] hover:border-[#E05252] disabled:opacity-45 cursor-pointer"
                        >
                          <Flag className="w-3 h-3" />
                          <span>{reel.status === 'FLAGGED' ? 'Remove' : 'Flag'}</span>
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

      {/* Preview Reel Modal */}
      <AnimatePresence>
        {previewReel && (
          <AdminModal
            title={previewReel.title}
            subtitle={`${previewReel.uploadedBy} • ${previewReel.durationLabel}`}
            onClose={() => setPreviewReel(null)}
          >
            <div className="space-y-4">
              <div className="relative mx-auto w-56 aspect-[9/15] rounded-2xl border-2 border-[#E5C158]/55 overflow-hidden bg-[#0B0A0C]">
                {previewReel.videoUrl ? (
                  <video
                    src={previewReel.videoUrl}
                    controls
                    autoPlay
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="relative h-full w-full">
                    <img
                      src={quietLibraryImg}
                      alt={previewReel.title}
                      className="h-full w-full object-cover opacity-80"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0B0A0C] via-[#0B0A0C]/25 to-transparent flex flex-col justify-end p-3 space-y-1.5">
                      <span className="font-quest text-[9px] uppercase tracking-wider text-[#E5C158]">
                        Linked: {previewReel.linkedBookTitle}
                      </span>
                      <p className="text-[11px] text-[#F5F2EB]/90">{previewReel.caption}</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => handleModerate(previewReel.id, 'REMOVE', 'Removed by moderator')}
                  className="rounded-full border border-[#E05252]/50 px-4 py-2 font-quest text-xs uppercase tracking-wider text-[#FFB4B4] cursor-pointer"
                >
                  Remove Reel
                </button>
                <button
                  type="button"
                  onClick={() => handleModerate(previewReel.id, 'APPROVE')}
                  className="rounded-full bg-[#E5C158] px-5 py-2 font-quest text-xs font-semibold uppercase tracking-wider text-[#0B0A0C] cursor-pointer"
                >
                  Approve &amp; Clear Flag
                </button>
              </div>
            </div>
          </AdminModal>
        )}
      </AnimatePresence>
    </div>
  );
}
