import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  FileWarning,
  Scale,
  Search,
  ShieldAlert,
  ShieldCheck,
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

export default function ReportsCopyrightsView({ reports = [], onResolveReport }) {
  const [search, setSearch] = useState('');
  const [claimFilter, setClaimFilter] = useState('ALL');
  const [severityFilter, setSeverityFilter] = useState('ALL');
  const [sortOrder, setSortOrder] = useState('NEWEST');

  const [evidenceReport, setEvidenceReport] = useState(null);
  const [resolutionNote, setResolutionNote] = useState('');
  const [busyId, setBusyId] = useState(null);

  const filteredReports = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = reports.filter((r) => {
      const matchesSearch =
        !q ||
        (r.caseCode || '').toLowerCase().includes(q) ||
        (r.reportedTitle || '').toLowerCase().includes(q) ||
        (r.claimantName || '').toLowerCase().includes(q);

      const matchesClaim =
        claimFilter === 'ALL' ||
        (claimFilter === 'DMCA' &&
          (r.claimType === 'COPYRIGHT_CLAIM' || r.claimType === 'PLAGIARISM')) ||
        (claimFilter === 'USER' && r.claimType === 'CONTENT_REPORT');

      const matchesSeverity = severityFilter === 'ALL' || r.severity === severityFilter;
      return matchesSearch && matchesClaim && matchesSeverity;
    });
    return [...list].sort((a, b) => {
      const da = new Date(a.filedAt || 0).getTime();
      const db = new Date(b.filedAt || 0).getTime();
      return sortOrder === 'NEWEST' ? db - da : da - db;
    });
  }, [reports, search, claimFilter, severityFilter, sortOrder]);

  const openCopyrightClaims = reports.filter(
    (r) =>
      (r.claimType === 'COPYRIGHT_CLAIM' || r.claimType === 'PLAGIARISM') &&
      r.status !== 'RESOLVED_CLOSED' &&
      r.status !== 'UPHELD'
  ).length;
  const userReportsFiled = reports.filter((r) => r.claimType === 'CONTENT_REPORT').length;
  const resolvedCases = reports.filter(
    (r) => r.status === 'RESOLVED_CLOSED' || r.status === 'UPHELD'
  ).length;
  const takedownsIssued = reports.filter((r) => r.status === 'UPHELD').length;

  const handleResolve = async (reportId, action, note = null) => {
    setBusyId(reportId);
    try {
      await onResolveReport(reportId, action, note);
      if (evidenceReport?.id === reportId) {
        setEvidenceReport(null);
        setResolutionNote('');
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
            Intellectual Property &amp; Trust
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold mt-0.5">
            Reports and Copyrights Registry
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex items-center rounded-xl border border-[#E5C158]/28 bg-[#0B0A0C]/80 px-3 py-2 min-w-[210px]">
            <Search className="w-3.5 h-3.5 text-[#E5C158] mr-2 shrink-0" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search case ID, title, claimant..."
              className="w-full bg-transparent text-xs text-[#F5F2EB] placeholder:text-[#9D8EC7]/65 focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter by claim category"
            value={claimFilter}
            onChange={(e) => setClaimFilter(e.target.value)}
            className="rounded-xl border border-[#E5C158]/28 bg-[#141015] px-3 py-2 font-quest text-xs text-[#F5F2EB] focus:border-[#E5C158] focus:outline-none"
          >
            <option value="ALL">All Claims</option>
            <option value="DMCA">DMCA / Copyright</option>
            <option value="USER">User Reports</option>
          </select>

          <select
            aria-label="Filter by severity"
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="rounded-xl border border-[#E5C158]/28 bg-[#141015] px-3 py-2 font-quest text-xs text-[#F5F2EB] focus:border-[#E5C158] focus:outline-none"
          >
            <option value="ALL">All Severities</option>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
            <option value="LOW">Low</option>
          </select>

          <select
            aria-label="Sort reports"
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
          label="Open Copyright Claims"
          value={openCopyrightClaims}
          sublabel="DMCA & originality reviews"
          icon={ShieldAlert}
          accent="#E05252"
          sparkline={[3, 2, 3, 2, 2, 1, 2, openCopyrightClaims]}
        />
        <AdminKpiCard
          label="User Reports Filed"
          value={userReportsFiled}
          sublabel="Reader community flags"
          icon={FileWarning}
          accent="#9D8EC7"
          sparkline={[4, 3, 5, 4, 3, 2, 2, userReportsFiled]}
        />
        <AdminKpiCard
          label="Resolved Cases"
          value={resolvedCases}
          sublabel="Closed or dismissed filings"
          icon={ShieldCheck}
          sparkline={[5, 8, 9, 12, 14, 15, 17, Math.max(resolvedCases, 18)]}
        />
        <AdminKpiCard
          label="Takedowns Issued"
          value={takedownsIssued}
          sublabel="Upheld DMCA protections"
          icon={Scale}
          sparkline={[1, 1, 2, 1, 0, 1, 1, takedownsIssued]}
        />
      </div>

      {/* Claims & Moderation Table */}
      <div className="relative rounded-2xl border border-[#E5C158]/28 bg-[#141015]/80 backdrop-blur-xl overflow-hidden">
        <GoldFiligreeCorners sizeClass="w-5 h-5" />
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E5C158]/18 bg-[#0B0A0C]/65 font-quest text-[10px] uppercase tracking-[0.2em] text-[#E5C158]">
                <th className="py-3.5 px-5">Case &amp; Reported Title</th>
                <th className="py-3.5 px-4">Claimant / Reporter</th>
                <th className="py-3.5 px-4">Claim Type</th>
                <th className="py-3.5 px-4">Severity &amp; Status</th>
                <th className="py-3.5 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5C158]/12 text-xs">
              {filteredReports.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-[#9D8EC7]">
                    No copyright claims or reports match your filters.
                  </td>
                </tr>
              ) : (
                filteredReports.map((rep) => {
                  const isClosed =
                    rep.status === 'RESOLVED_CLOSED' || rep.status === 'UPHELD';
                  const severityLabel =
                    rep.severity.charAt(0) + rep.severity.slice(1).toLowerCase();
                  const statusLabel = rep.status
                    .replaceAll('_', ' ')
                    .toLowerCase()
                    .replace(/\b\w/g, (c) => c.toUpperCase());

                  return (
                    <tr key={rep.id} className="hover:bg-[#3D101C]/20 transition-colors">
                      <td className="py-3.5 px-5">
                        <div className="font-quest text-[11px] font-semibold text-[#E5C158]">
                          {rep.caseCode}
                        </div>
                        <div className="font-display text-base font-semibold text-[#F5F2EB]">
                          {rep.reportedTitle}
                        </div>
                        <div className="text-[10px] text-[#9D8EC7]">
                          Filed {formatRelativeDate(rep.filedAt)}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-[#F5F2EB]/90">{rep.claimantName}</td>
                      <td className="py-3.5 px-4">
                        <StatusPill value={rep.claimType} />
                      </td>
                      <td className="py-3.5 px-4">
                        <StatusPill
                          value={rep.status}
                          label={`${severityLabel} • ${statusLabel}`}
                        />
                      </td>
                      <td className="py-3.5 px-5">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setEvidenceReport(rep);
                              setResolutionNote(rep.resolutionNote || '');
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#E5C158]/30 bg-[#0B0A0C]/70 px-2.5 py-1.5 font-quest text-[10px] uppercase tracking-wider text-[#E5C158] hover:border-[#E5C158] cursor-pointer"
                          >
                            <Eye className="w-3 h-3" />
                            <span>Review Evidence</span>
                          </button>
                          <button
                            type="button"
                            disabled={busyId === rep.id || isClosed}
                            onClick={() => handleResolve(rep.id, 'UPHOLD')}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#E5C158] px-2.5 py-1.5 font-quest text-[10px] font-semibold uppercase tracking-wider text-[#0B0A0C] disabled:opacity-40 cursor-pointer"
                          >
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Uphold</span>
                          </button>
                          <button
                            type="button"
                            disabled={busyId === rep.id || isClosed}
                            onClick={() => handleResolve(rep.id, 'DISMISS')}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#9D8EC7]/35 bg-[#0B0A0C]/70 px-2.5 py-1.5 font-quest text-[10px] uppercase tracking-wider text-[#D2C7F2] disabled:opacity-40 cursor-pointer"
                          >
                            <XCircle className="w-3 h-3" />
                            <span>Dismiss</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Side-by-Side Evidence Review Modal */}
      <AnimatePresence>
        {evidenceReport && (
          <AdminModal
            title={`${evidenceReport.caseCode} • ${evidenceReport.reportedTitle}`}
            subtitle={`Claimant: ${evidenceReport.claimantName}`}
            onClose={() => setEvidenceReport(null)}
            maxWidth="max-w-3xl"
          >
            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-2xl border border-[#E05252]/40 bg-[#3D101C]/35 p-4 space-y-2">
                  <div className="font-quest text-[10px] uppercase tracking-wider text-[#FFB4B4]">
                    Claimant Reference Passage
                  </div>
                  <p className="font-display italic text-base leading-relaxed text-[#F5F2EB]">
                    {evidenceReport.claimantExcerpt}
                  </p>
                </div>

                <div className="rounded-2xl border border-[#E5C158]/35 bg-[#0B0A0C]/75 p-4 space-y-2">
                  <div className="font-quest text-[10px] uppercase tracking-wider text-[#E5C158]">
                    Reported Manuscript Passage
                  </div>
                  <p className="font-display italic text-base leading-relaxed text-[#F5F2EB]">
                    {evidenceReport.reportedExcerpt}
                  </p>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="font-quest text-[10px] uppercase tracking-wider text-[#9D8EC7]">
                  Archivist Resolution Note
                </label>
                <textarea
                  rows={2}
                  value={resolutionNote}
                  onChange={(e) => setResolutionNote(e.target.value)}
                  placeholder="Document comparison outcome or takedown rationale..."
                  className="w-full rounded-xl border border-[#E5C158]/28 bg-[#0B0A0C]/80 p-3 text-xs text-[#F5F2EB] focus:border-[#E5C158] focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap justify-end gap-2.5">
                <button
                  type="button"
                  disabled={busyId === evidenceReport.id}
                  onClick={() => handleResolve(evidenceReport.id, 'DISMISS', resolutionNote)}
                  className="rounded-full border border-[#9D8EC7]/45 px-4 py-2 font-quest text-xs uppercase tracking-wider text-[#D2C7F2] cursor-pointer"
                >
                  Dismiss Claim
                </button>
                <button
                  type="button"
                  disabled={busyId === evidenceReport.id}
                  onClick={() => handleResolve(evidenceReport.id, 'UPHOLD', resolutionNote)}
                  className="rounded-full bg-[#E5C158] px-5 py-2 font-quest text-xs font-semibold uppercase tracking-wider text-[#0B0A0C] cursor-pointer"
                >
                  Uphold Claim &amp; Issue Takedown
                </button>
              </div>
            </div>
          </AdminModal>
        )}
      </AnimatePresence>
    </div>
  );
}
