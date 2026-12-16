import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Feather,
  Link2,
  LogOut,
  MailCheck,
  Shield,
  Unlink,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/useAuth';
import SparkleBackground from './SparkleBackground';
import { AppleIcon, GoogleIcon, MicrosoftIcon } from './ProviderIcons';

const PROVIDER_META = [
  { id: 'google', name: 'Google', Icon: GoogleIcon },
  { id: 'microsoft', name: 'Microsoft', Icon: MicrosoftIcon },
  { id: 'apple', name: 'Apple', Icon: AppleIcon },
];

export default function AccountSanctuaryPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const {
    user,
    providers,
    logout,
    initiateProviderLink,
    disconnectProvider,
    requestAuthorRole,
  } = useAuth();

  const [penName, setPenName] = useState(user?.fullName || '');
  const [bio, setBio] = useState('');
  const [feedback, setFeedback] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const linkedBanner = searchParams.get('linked');
  const linkError = searchParams.get('authError');

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const handleResendVerification = async () => {
    setBusy(true);
    setErrorMsg('');
    setFeedback('');
    try {
      const res = await api.post('/auth/resend-verification');
      setFeedback(res.data?.message || 'Verification instructions dispatched.');
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Could not resend verification.');
    } finally {
      setBusy(false);
    }
  };

  const handleLink = async (providerId) => {
    setErrorMsg('');
    setFeedback('');
    try {
      await initiateProviderLink(providerId);
    } catch (err) {
      setErrorMsg(
        err.response?.data?.message || 'Unable to start provider linking right now.'
      );
    }
  };

  const handleDisconnect = async (providerId) => {
    setBusy(true);
    setErrorMsg('');
    setFeedback('');
    try {
      await disconnectProvider(providerId);
      setFeedback(`Disconnected ${providerId} from your account.`);
    } catch (err) {
      setErrorMsg(
        err.response?.data?.message || 'Could not disconnect that authentication method.'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleRequestAuthor = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErrorMsg('');
    setFeedback('');
    try {
      await requestAuthorRole({ penName, bio });
      setFeedback('Author privileges request submitted for review.');
    } catch (err) {
      setErrorMsg(
        err.response?.data?.message || 'Unable to submit author privilege request.'
      );
    } finally {
      setBusy(false);
    }
  };

  const linkedMap = new Map(
    (user?.linkedProviders || []).map((p) => [p.provider, p])
  );
  const roles = user?.roles || [];

  return (
    <main className="relative min-h-screen bg-[#0B0A0C] text-[#F5F2EB] px-4 py-10 sm:py-14 font-body">
      <SparkleBackground />

      <div className="relative z-10 mx-auto max-w-4xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2 font-quest text-xs uppercase tracking-[0.2em] text-[#E5C158] hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            Return to WANDERLIT
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-quest uppercase tracking-wider border border-[#E5C158]/40 text-[#E5C158] hover:bg-[#3D101C]/60 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>

        {(linkedBanner || linkError || feedback || errorMsg) && (
          <div className="space-y-2">
            {(linkedBanner || feedback) && (
              <div className="rounded-xl border border-emerald-400/45 bg-emerald-950/60 px-4 py-3 text-xs text-emerald-200 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>
                  {feedback || `Successfully linked ${linkedBanner} to your account.`}
                </span>
              </div>
            )}
            {(linkError || errorMsg) && (
              <div className="rounded-xl border border-[#E05252]/50 bg-[#3D101C]/75 px-4 py-3 text-xs text-[#FFD7D7]">
                {errorMsg || `Account linking could not be completed (${linkError}).`}
              </div>
            )}
          </div>
        )}

        {/* Sanctuary Identity Overview */}
        <section className="glass-panel rounded-3xl p-6 sm:p-8 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              {user?.profilePicture ? (
                <img
                  src={user.profilePicture}
                  alt={user.fullName}
                  className="w-14 h-14 rounded-full border border-[#E5C158]/50 object-cover"
                />
              ) : (
                <div className="w-14 h-14 rounded-full border border-[#E5C158]/40 bg-[#3D101C]/60 flex items-center justify-center font-logo text-xl text-[#E5C158]">
                  {(user?.fullName || 'W').slice(0, 1).toUpperCase()}
                </div>
              )}
              <div>
                <h1 className="font-display text-3xl font-semibold text-[#F5F2EB]">
                  {user?.fullName}
                </h1>
                <p className="text-sm text-[#9D8EC7]">{user?.email}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {roles.includes('AUTHOR') && (
                <Link
                  to="/author"
                  className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-[11px] font-quest uppercase tracking-widest bg-[#E5C158] text-[#0B0A0C] font-semibold hover:bg-[#F2D675]"
                >
                  <Feather className="w-3 h-3" />
                  Author Dashboard
                </Link>
              )}
              {roles.includes('ADMIN') && (
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-[11px] font-quest uppercase tracking-widest bg-[#3D101C] border border-[#E5C158]/50 text-[#E5C158] hover:border-[#E5C158]"
                >
                  <Shield className="w-3 h-3" />
                  Admin Console
                </Link>
              )}
              {roles.map((r) => (
                <span
                  key={r}
                  className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-[11px] font-quest uppercase tracking-widest bg-[#E5C158]/15 border border-[#E5C158]/40 text-[#E5C158]"
                >
                  <Shield className="w-3 h-3" />
                  {r}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#E5C158]/15 text-xs">
            <span className="inline-flex items-center gap-2 text-[#F5F2EB]/80">
              <MailCheck className="w-4 h-4 text-[#E5C158]" />
              Email Status:{' '}
              <strong className={user?.emailVerified ? 'text-emerald-300' : 'text-amber-300'}>
                {user?.emailVerified ? 'Verified' : 'Pending Verification'}
              </strong>
            </span>

            {!user?.emailVerified && (
              <button
                type="button"
                disabled={busy}
                onClick={handleResendVerification}
                className="font-quest uppercase tracking-wider text-[#E5C158] hover:underline cursor-pointer"
              >
                Resend Verification Link
              </button>
            )}
          </div>
        </section>

        {/* Connected OAuth Providers */}
        <section className="glass-panel rounded-3xl p-6 sm:p-8 space-y-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#E5C158]">
              Connected Authentication Providers
            </h2>
            <p className="text-xs sm:text-sm text-[#9D8EC7]">
              Link Google, Microsoft, or Apple to your existing WANDERLIT account. Your last usable sign-in method is always protected.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {PROVIDER_META.map(({ id, name, Icon }) => {
              const linked = linkedMap.get(id);
              const info = providers.find((p) => p.id === id);
              const configured = info ? info.configured : false;

              return (
                <div
                  key={id}
                  className="rounded-2xl p-4 bg-[#0B0A0C]/80 border border-[#E5C158]/20 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-2 font-quest text-sm text-[#F5F2EB]">
                        <Icon className="w-4 h-4" />
                        {name}
                      </span>
                      <span
                        className={`text-[10px] font-quest uppercase tracking-wider ${
                          linked ? 'text-emerald-300' : 'text-[#9D8EC7]'
                        }`}
                      >
                        {linked ? 'Connected' : 'Not Linked'}
                      </span>
                    </div>
                    {linked?.providerEmail && (
                      <p className="text-xs text-[#F5F2EB]/65 truncate">
                        {linked.providerEmail}
                      </p>
                    )}
                  </div>

                  {linked ? (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleDisconnect(id)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-full py-2 px-4 text-xs font-quest uppercase tracking-wider border border-[#E05252]/45 text-[#FFD7D7] hover:bg-[#3D101C]/60 cursor-pointer"
                    >
                      <Unlink className="w-3.5 h-3.5" />
                      Disconnect
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={busy || !configured}
                      onClick={() => handleLink(id)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-full py-2 px-4 text-xs font-quest uppercase tracking-wider border border-[#E5C158]/40 text-[#E5C158] hover:bg-[#E5C158]/15 disabled:opacity-45 cursor-pointer"
                    >
                      <Link2 className="w-3.5 h-3.5" />
                      {configured ? `Connect ${name}` : 'Credentials Needed'}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Reader -> Author Privilege Request */}
        {!roles.includes('AUTHOR') && (
          <section className="glass-panel rounded-3xl p-6 sm:p-8 space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#E5C158]">
                  Become an Independent Author
                </h2>
                <p className="text-xs sm:text-sm text-[#9D8EC7]">
                  Request Author privileges on this same account—no second account required.
                </p>
              </div>
              {user?.authorRequestStatus && (
                <span className="rounded-full px-3.5 py-1 text-[11px] font-quest uppercase tracking-wider border border-[#E5C158]/35 text-[#E5C158]">
                  Status: {user.authorRequestStatus}
                </span>
              )}
            </div>

            {user?.authorRequestStatus !== 'PENDING' && (
              <form onSubmit={handleRequestAuthor} className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    value={penName}
                    onChange={(e) => setPenName(e.target.value)}
                    placeholder="Author / Pen Name"
                    className="rounded-xl bg-[#0B0A0C]/85 border border-[#E5C158]/25 px-4 py-2.5 text-sm text-[#F5F2EB] focus:outline-none focus:border-[#E5C158]"
                  />
                  <input
                    type="text"
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Short literary bio (optional)"
                    className="rounded-xl bg-[#0B0A0C]/85 border border-[#E5C158]/25 px-4 py-2.5 text-sm text-[#F5F2EB] focus:outline-none focus:border-[#E5C158]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-xs font-quest font-semibold uppercase tracking-[0.16em] gold-glow-btn cursor-pointer"
                >
                  <Feather className="w-3.5 h-3.5" />
                  Request Author Privileges
                </button>
              </form>
            )}
          </section>
        )}
      </div>
    </main>
  );
}
