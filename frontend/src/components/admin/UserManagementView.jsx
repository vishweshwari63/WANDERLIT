import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  Feather,
  Search,
  ShieldCheck,
  UserCheck,
  UserCog,
  UserMinus,
  Users,
  UserX,
} from 'lucide-react';
import { AnimatePresence } from 'framer-motion';
import { formatRelativeDate } from '../../services/adminApi';
import {
  AdminKpiCard,
  AdminModal,
  GoldFiligreeCorners,
  StatusPill,
} from './AdminPrimitives';

const PAGE_SIZE = 6;

export default function UserManagementView({
  users = [],
  authorRequests = [],
  onToggleUserStatus,
  onChangeUserRole,
  onApproveAuthorRequest,
}) {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [page, setPage] = useState(1);

  const [inspectUser, setInspectUser] = useState(null);
  const [roleModalUser, setRoleModalUser] = useState(null);
  const [selectedNextRole, setSelectedNextRole] = useState('READER');
  const [busyId, setBusyId] = useState(null);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      const matchesSearch =
        !q ||
        (u.fullName || '').toLowerCase().includes(q) ||
        (u.email || '').toLowerCase().includes(q) ||
        (u.primaryRole || '').toLowerCase().includes(q);
      const matchesRole = roleFilter === 'ALL' || u.primaryRole === roleFilter;
      const matchesStatus = statusFilter === 'ALL' || u.status === statusFilter;
      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, search, roleFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageRows = filteredUsers.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const totalUsers = users.length;
  const activeReaders = users.filter((u) => u.primaryRole === 'READER' && u.status !== 'SUSPENDED').length;
  const verifiedAuthors = users.filter((u) => u.primaryRole === 'AUTHOR').length;
  const suspendedCount = users.filter((u) => u.status === 'SUSPENDED').length;

  const handleToggleStatus = async (userRow) => {
    const nextStatus = userRow.status === 'SUSPENDED' ? 'ACTIVE' : 'SUSPENDED';
    setBusyId(userRow.id);
    try {
      await onToggleUserStatus(userRow.id, nextStatus);
    } finally {
      setBusyId(null);
    }
  };

  const handleSaveRole = async (e) => {
    e.preventDefault();
    if (!roleModalUser) return;
    setBusyId(roleModalUser.id);
    try {
      await onChangeUserRole(roleModalUser.id, selectedNextRole);
      setRoleModalUser(null);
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
            Directory &amp; Guild Roles
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold mt-0.5">
            User Management &amp; Realm Members
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex items-center rounded-xl border border-[#E5C158]/28 bg-[#0B0A0C]/80 px-3 py-2 min-w-[230px]">
            <Search className="w-3.5 h-3.5 text-[#E5C158] mr-2 shrink-0" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search name, email, or role..."
              className="w-full bg-transparent text-xs text-[#F5F2EB] placeholder:text-[#9D8EC7]/65 focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter by role"
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-[#E5C158]/28 bg-[#141015] px-3 py-2 font-quest text-xs text-[#F5F2EB] focus:border-[#E5C158] focus:outline-none"
          >
            <option value="ALL">All Roles</option>
            <option value="READER">Readers</option>
            <option value="AUTHOR">Authors</option>
            <option value="ADMIN">Admins</option>
          </select>

          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-[#E5C158]/28 bg-[#141015] px-3 py-2 font-quest text-xs text-[#F5F2EB] focus:border-[#E5C158] focus:outline-none"
          >
            <option value="ALL">All Statuses</option>
            <option value="VERIFIED">Verified</option>
            <option value="ACTIVE">Active</option>
            <option value="SUSPENDED">Suspended</option>
          </select>
        </div>
      </div>

      {/* 4 Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <AdminKpiCard
          label="Total Users"
          value={totalUsers}
          sublabel="Registered realm accounts"
          icon={Users}
          sparkline={[12, 18, 21, 28, 33, 40, 44, Math.max(totalUsers, 48)]}
        />
        <AdminKpiCard
          label="Active Readers"
          value={activeReaders}
          sublabel="Sanctuary pass holders"
          icon={UserCheck}
          sparkline={[8, 12, 14, 19, 23, 27, 30, Math.max(activeReaders, 32)]}
        />
        <AdminKpiCard
          label="Verified Authors"
          value={verifiedAuthors}
          sublabel="Independent storytellers"
          icon={Feather}
          accent="#9D8EC7"
          sparkline={[4, 5, 6, 8, 9, 11, 13, Math.max(verifiedAuthors, 14)]}
        />
        <AdminKpiCard
          label="Suspended Accounts"
          value={suspendedCount}
          sublabel="Flagged or restricted"
          icon={UserX}
          accent="#E05252"
          sparkline={[3, 2, 3, 2, 1, 2, 1, suspendedCount]}
        />
      </div>

      {/* Pending Author Elevation Requests (live from /api/admin/author-requests) */}
      {authorRequests.length > 0 && (
        <div className="relative rounded-2xl border border-[#E5C158]/35 bg-[#141015]/85 backdrop-blur-xl p-4 sm:p-5 space-y-3">
          <GoldFiligreeCorners sizeClass="w-4 h-4" />
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 font-quest text-xs uppercase tracking-wider text-[#E5C158]">
              <ShieldCheck className="w-4 h-4" />
              <span>Pending Author Guild Requests ({authorRequests.length})</span>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {authorRequests.map((req) => (
              <div
                key={req.id}
                className="rounded-xl border border-[#E5C158]/22 bg-[#0B0A0C]/70 px-4 py-3 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="font-display text-lg font-semibold truncate">
                    {req.penName || 'Unnamed Author'}
                  </div>
                  <div className="text-xs text-[#9D8EC7] truncate">{req.email}</div>
                </div>
                <button
                  type="button"
                  onClick={() => onApproveAuthorRequest(req.id)}
                  className="shrink-0 inline-flex items-center gap-1.5 rounded-full bg-[#E5C158] px-3.5 py-1.5 font-quest text-[10px] font-semibold uppercase tracking-wider text-[#0B0A0C] hover:bg-[#F2D675] cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Approve</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* User Directory Table */}
      <div className="relative rounded-2xl border border-[#E5C158]/28 bg-[#141015]/80 backdrop-blur-xl overflow-hidden">
        <GoldFiligreeCorners sizeClass="w-5 h-5" />
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E5C158]/18 bg-[#0B0A0C]/65 font-quest text-[10px] uppercase tracking-[0.2em] text-[#E5C158]">
                <th className="py-3.5 px-5">Member</th>
                <th className="py-3.5 px-4">Role</th>
                <th className="py-3.5 px-4">Activity Summary</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5C158]/12 text-xs">
              {pageRows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-[#9D8EC7]">
                    No members match the selected filters.
                  </td>
                </tr>
              ) : (
                pageRows.map((u) => {
                  const initials = (u.fullName || 'W')
                    .split(/\s+/)
                    .map((p) => p[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase();
                  const roleLabel =
                    u.primaryRole === 'ADMIN'
                      ? 'Admin'
                      : u.primaryRole === 'AUTHOR'
                        ? 'Author'
                        : 'Reader';

                  return (
                    <tr key={u.id} className="hover:bg-[#3D101C]/20 transition-colors">
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-3">
                          <span className="h-9 w-9 rounded-full border border-[#E5C158]/40 bg-gradient-to-br from-[#3D101C] to-[#141015] flex items-center justify-center font-quest text-xs font-semibold text-[#E5C158] shrink-0">
                            {initials}
                          </span>
                          <div className="min-w-0">
                            <div className="font-semibold text-[#F5F2EB] truncate">
                              {u.fullName}
                            </div>
                            <div className="text-[11px] text-[#9D8EC7] truncate">{u.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center rounded-full border border-[#9D8EC7]/35 bg-[#9D8EC7]/12 px-2.5 py-0.5 font-quest text-[10px] uppercase tracking-wider text-[#D2C7F2]">
                          {roleLabel}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-[#F5F2EB]/80">{u.activitySummary}</td>
                      <td className="py-3.5 px-4">
                        <StatusPill value={u.status} />
                      </td>
                      <td className="py-3.5 px-5">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setInspectUser(u)}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#E5C158]/28 bg-[#0B0A0C]/70 px-2.5 py-1.5 font-quest text-[10px] uppercase tracking-wider text-[#E5C158] hover:border-[#E5C158] cursor-pointer"
                          >
                            <Eye className="w-3 h-3" />
                            <span>View</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setRoleModalUser(u);
                              setSelectedNextRole(u.primaryRole || 'READER');
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#9D8EC7]/35 bg-[#0B0A0C]/70 px-2.5 py-1.5 font-quest text-[10px] uppercase tracking-wider text-[#D2C7F2] hover:border-[#9D8EC7] cursor-pointer"
                          >
                            <UserCog className="w-3 h-3" />
                            <span>Role</span>
                          </button>
                          <button
                            type="button"
                            disabled={busyId === u.id}
                            onClick={() => handleToggleStatus(u)}
                            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 font-quest text-[10px] uppercase tracking-wider cursor-pointer disabled:opacity-50 ${
                              u.status === 'SUSPENDED'
                                ? 'border-emerald-400/45 bg-emerald-950/45 text-emerald-200 hover:bg-emerald-900/50'
                                : 'border-[#E05252]/45 bg-[#3D101C]/60 text-[#FFB4B4] hover:border-[#E05252]'
                            }`}
                          >
                            <UserMinus className="w-3 h-3" />
                            <span>{u.status === 'SUSPENDED' ? 'Activate' : 'Suspend'}</span>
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

        {/* Pagination */}
        <div className="flex items-center justify-between border-t border-[#E5C158]/15 bg-[#0B0A0C]/55 px-5 py-3 text-xs text-[#9D8EC7]">
          <span>
            Showing {pageRows.length} of {filteredUsers.length} members
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="h-8 w-8 rounded-full border border-[#E5C158]/30 inline-flex items-center justify-center text-[#E5C158] disabled:opacity-35 cursor-pointer"
              aria-label="Previous page"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="font-quest text-[11px] text-[#F5F2EB]">
              Page {currentPage} of {totalPages}
            </span>
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="h-8 w-8 rounded-full border border-[#E5C158]/30 inline-flex items-center justify-center text-[#E5C158] disabled:opacity-35 cursor-pointer"
              aria-label="Next page"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* View Profile Modal */}
      <AnimatePresence>
        {inspectUser && (
          <AdminModal
            title={inspectUser.fullName}
            subtitle="Member Sanctuary Profile"
            onClose={() => setInspectUser(null)}
          >
            <div className="space-y-4 text-xs">
              <div className="rounded-2xl border border-[#E5C158]/22 bg-[#0B0A0C]/70 p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[#9D8EC7]">Email Address</span>
                  <span className="font-medium text-[#F5F2EB]">{inspectUser.email}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#9D8EC7]">Primary Role</span>
                  <span className="font-quest text-[#E5C158]">{inspectUser.primaryRole}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#9D8EC7]">Account Status</span>
                  <StatusPill value={inspectUser.status} />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#9D8EC7]">Joined Realm</span>
                  <span>{formatRelativeDate(inspectUser.joinedAt)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#9D8EC7]">Activity</span>
                  <span>{inspectUser.activitySummary}</span>
                </div>
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setInspectUser(null)}
                  className="rounded-full bg-[#E5C158] px-5 py-2 font-quest text-xs font-semibold uppercase tracking-wider text-[#0B0A0C] cursor-pointer"
                >
                  Close Profile
                </button>
              </div>
            </div>
          </AdminModal>
        )}
      </AnimatePresence>

      {/* Change Role Modal */}
      <AnimatePresence>
        {roleModalUser && (
          <AdminModal
            title={`Assign Role • ${roleModalUser.fullName}`}
            subtitle="Privilege Elevation"
            onClose={() => setRoleModalUser(null)}
          >
            <form onSubmit={handleSaveRole} className="space-y-4">
              <div className="space-y-2">
                <label className="font-quest text-[11px] uppercase tracking-wider text-[#9D8EC7]">
                  Select Guild Role
                </label>
                <div className="grid grid-cols-3 gap-2.5">
                  {['READER', 'AUTHOR', 'ADMIN'].map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setSelectedNextRole(r)}
                      className={`rounded-xl border py-2.5 font-quest text-xs uppercase tracking-wider cursor-pointer transition-colors ${
                        selectedNextRole === r
                          ? 'bg-[#E5C158] border-[#F2D675] text-[#0B0A0C] font-semibold'
                          : 'bg-[#0B0A0C]/70 border-[#E5C158]/28 text-[#F5F2EB]/80 hover:border-[#E5C158]'
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setRoleModalUser(null)}
                  className="rounded-full px-4 py-2 text-xs text-[#9D8EC7] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busyId === roleModalUser.id}
                  className="rounded-full bg-gradient-to-r from-[#F2D675] to-[#D4AF37] px-5 py-2 font-quest text-xs font-semibold uppercase tracking-wider text-[#0B0A0C] cursor-pointer disabled:opacity-50"
                >
                  Save Role
                </button>
              </div>
            </form>
          </AdminModal>
        )}
      </AnimatePresence>
    </div>
  );
}
