import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, LayoutDashboard, LogOut, ShieldCheck, Users } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/useAuth';
import BrandLogo from './BrandLogo';
import GoldFiligreeCorner from './GoldFiligreeCorner';
import SparkleBackground from './SparkleBackground';

export default function AdminArchivePage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [feedback, setFeedback] = useState('');
  const [approvingId, setApprovingId] = useState(null);

  const loadPendingRequests = useCallback(async () => {
    try {
      const response = await api.get('/admin/author-requests');
      setRequests(Array.isArray(response.data) ? response.data : []);
      setErrorMsg('');
    } catch (err) {
      setErrorMsg(
        err.response?.data?.message || 'Unable to load pending author requests.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const response = await api.get('/admin/author-requests');
        if (active) {
          setRequests(Array.isArray(response.data) ? response.data : []);
          setErrorMsg('');
        }
      } catch (err) {
        if (active) {
          setErrorMsg(
            err.response?.data?.message || 'Unable to load pending author requests.'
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

  const handleApprove = async (requestId) => {
    setApprovingId(requestId);
    setFeedback('');
    setErrorMsg('');
    try {
      await api.post(`/admin/author-requests/${requestId}/approve`);
      setFeedback('Author request approved. User privileges have been elevated.');
      await loadPendingRequests();
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Unable to approve author request.');
    } finally {
      setApprovingId(null);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <main className="relative min-h-screen bg-[#0B0A0C] text-[#F5F2EB] px-4 py-10 sm:py-12 font-body">
      <SparkleBackground />

      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            'radial-gradient(circle at 50% 18%, rgba(229, 193, 88, 0.14) 0%, rgba(61, 16, 28, 0.35) 45%, transparent 75%)',
        }}
      />

      <div className="relative z-10 mx-auto max-w-5xl space-y-6">
        <header className="relative rounded-2xl border border-[#E5C158]/30 bg-[#141015]/85 backdrop-blur-xl px-5 py-4 flex flex-wrap items-center justify-between gap-4">
          <GoldFiligreeCorner positionClass="top-1.5 left-1.5" sizeClass="w-5 h-5" />
          <GoldFiligreeCorner positionClass="top-1.5 right-1.5 rotate-90" sizeClass="w-5 h-5" />

          <div className="flex items-center gap-3">
            <BrandLogo className="h-10 w-10" glow />
            <div>
              <div className="font-logo text-base font-bold tracking-[0.22em] text-[#E5C158]">
                WANDERLIT · GRAND ARCHIVE
              </div>
              <div className="font-quest text-[10px] uppercase tracking-[0.22em] text-[#9D8EC7]">
                Realm Administration · {user?.fullName}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 font-quest text-[11px] uppercase tracking-wider border border-[#E5C158]/35 text-[#E5C158] hover:bg-[#3D101C]/45"
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span>Reader View</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 font-quest text-[11px] uppercase tracking-wider border border-[#E5C158]/30 text-[#F5F2EB]/85 hover:border-[#E5C158] hover:text-[#E5C158] cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </header>

        <section className="relative rounded-3xl border border-[#E5C158]/30 bg-[#141015]/85 backdrop-blur-xl p-6 sm:p-8 space-y-5">
          <GoldFiligreeCorner positionClass="top-3 left-3" />
          <GoldFiligreeCorner positionClass="top-3 right-3 rotate-90" />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 font-quest text-[10px] uppercase tracking-[0.24em] text-[#E5C158]">
                <ShieldCheck className="w-3.5 h-3.5" />
                Archivist Oversight
              </span>
              <h1 className="font-display text-3xl sm:text-4xl font-semibold mt-1">
                Pending Author Onboarding Requests
              </h1>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 bg-[#E5C158]/15 border border-[#E5C158]/35 font-quest text-xs text-[#E5C158]">
              <Users className="w-3.5 h-3.5" />
              <span>{requests.length} Pending</span>
            </span>
          </div>

          {feedback && (
            <div className="rounded-xl border border-emerald-400/40 bg-emerald-950/40 px-4 py-2.5 text-xs text-emerald-200">
              {feedback}
            </div>
          )}
          {errorMsg && (
            <div className="rounded-xl border border-[#E05252]/50 bg-[#3D101C]/70 px-4 py-2.5 text-xs text-[#FFD7D7]">
              {errorMsg}
            </div>
          )}

          {loading ? (
            <div className="py-10 text-center text-xs font-quest uppercase tracking-widest text-[#E5C158]">
              Consulting Archive Ledger...
            </div>
          ) : requests.length === 0 ? (
            <div className="rounded-2xl border border-[#E5C158]/18 bg-[#0B0A0C]/65 p-8 text-center text-sm text-[#9D8EC7]">
              No pending author elevation requests at this moment.
            </div>
          ) : (
            <div className="space-y-3">
              {requests.map((req) => (
                <div
                  key={req.id}
                  className="rounded-2xl border border-[#E5C158]/22 bg-[#0B0A0C]/75 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="font-display text-xl font-semibold">
                      {req.penName || 'Unnamed Author'}
                    </div>
                    <div className="text-xs text-[#9D8EC7]">{req.email}</div>
                    <div className="font-quest text-[10px] uppercase tracking-wider text-[#E5C158]/80">
                      Status: {req.status}
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={approvingId === req.id}
                    onClick={() => handleApprove(req.id)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-full px-5 py-2 font-quest text-xs font-semibold uppercase tracking-wider text-[#0B0A0C] bg-gradient-to-r from-[#F0D278] via-[#E5C158] to-[#D4AF37] cursor-pointer disabled:opacity-55"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{approvingId === req.id ? 'Approving...' : 'Approve Author'}</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
