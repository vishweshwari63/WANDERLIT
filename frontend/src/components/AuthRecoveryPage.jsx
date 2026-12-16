import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, KeyRound, Mail, ShieldCheck } from 'lucide-react';
import api from '../services/api';
import SparkleBackground from './SparkleBackground';

export default function AuthRecoveryPage({ mode = 'forgot' }) {
  const [searchParams] = useSearchParams();
  const queryToken = searchParams.get('token') || '';

  const [email, setEmail] = useState('');
  const [token, setToken] = useState(queryToken);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (mode !== 'verify' || !queryToken) return;
    let active = true;
    (async () => {
      setLoading(true);
      try {
        const res = await api.post('/auth/verify-email', { token: queryToken });
        if (active) {
          setStatusMessage(res.data?.message || 'Your email address has been verified.');
        }
      } catch (err) {
        if (active) {
          setErrorMessage(
            err.response?.data?.message || 'Verification link is invalid or has expired.'
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [mode, queryToken]);

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage('');
    setStatusMessage('');
    try {
      const res = await api.post('/auth/forgot-password', { email: email.trim() });
      setStatusMessage(
        res.data?.message ||
          'If an account exists for that email, password reset instructions have been sent.'
      );
    } catch (err) {
      setErrorMessage(
        err.response?.data?.message || 'Unable to process recovery request right now.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResetSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage('');
    setStatusMessage('');
    try {
      const res = await api.post('/auth/reset-password', {
        token: token.trim(),
        newPassword,
        confirmPassword,
      });
      setStatusMessage(res.data?.message || 'Password has been reset successfully.');
    } catch (err) {
      setErrorMessage(
        err.response?.data?.message || 'Password reset link is invalid or has expired.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative min-h-screen bg-[#0B0A0C] text-[#F5F2EB] flex items-center justify-center px-4 py-12 font-body">
      <SparkleBackground />

      <div className="relative z-10 w-full max-w-md space-y-5">
        <Link
          to="/login"
          className="inline-flex items-center gap-2 font-quest text-[11px] uppercase tracking-[0.22em] text-[#E5C158] hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Sign In
        </Link>

        <section className="rounded-3xl p-7 sm:p-8 bg-[#141015]/80 backdrop-blur-xl border border-[#E5C158]/30 space-y-6">
          <div className="text-center space-y-2">
            <div className="font-logo text-xl font-bold tracking-[0.26em] text-[#E5C158]">
              WANDERLIT
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#F5F2EB]">
              {mode === 'forgot'
                ? 'Recover Sanctuary Access'
                : mode === 'reset'
                  ? 'Set a New Password'
                  : 'Email Verification'}
            </h1>
            <p className="text-xs sm:text-sm text-[#9D8EC7]">
              {mode === 'forgot'
                ? 'Enter your email to receive a single-use recovery link.'
                : mode === 'reset'
                  ? 'Choose a strong password for your WANDERLIT account.'
                  : 'Confirming your email verification token.'}
            </p>
          </div>

          {mode === 'forgot' && (
            <form onSubmit={handleForgotSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="forgot-email"
                  className="block font-quest text-[11px] uppercase tracking-[0.2em] text-[#E5C158]"
                >
                  EMAIL ADDRESS
                </label>
                <div className="flex items-center rounded-xl bg-[#0B0A0C]/85 border border-[#E5C158]/25 px-3.5">
                  <Mail className="w-4 h-4 text-[#9D8EC7]" />
                  <input
                    id="forgot-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="navi@learner.com"
                    className="w-full bg-transparent px-3 py-3 text-sm text-[#F5F2EB] focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-full py-3.5 font-quest text-xs font-bold uppercase tracking-[0.18em] gold-glow-btn cursor-pointer"
              >
                {loading ? 'Sending...' : 'Send Recovery Link'}
              </button>
            </form>
          )}

          {mode === 'reset' && (
            <form onSubmit={handleResetSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="reset-token"
                  className="block font-quest text-[11px] uppercase tracking-[0.2em] text-[#E5C158]"
                >
                  RESET TOKEN
                </label>
                <div className="flex items-center rounded-xl bg-[#0B0A0C]/85 border border-[#E5C158]/25 px-3.5">
                  <KeyRound className="w-4 h-4 text-[#9D8EC7]" />
                  <input
                    id="reset-token"
                    type="text"
                    required
                    value={token}
                    onChange={(e) => setToken(e.target.value)}
                    placeholder="Paste token from recovery link"
                    className="w-full bg-transparent px-3 py-3 text-sm text-[#F5F2EB] focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="reset-new-password"
                  className="block font-quest text-[11px] uppercase tracking-[0.2em] text-[#E5C158]"
                >
                  NEW PASSWORD
                </label>
                <input
                  id="reset-new-password"
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="8+ chars, upper, lower, number, symbol"
                  className="w-full rounded-xl bg-[#0B0A0C]/85 border border-[#E5C158]/25 px-4 py-3 text-sm text-[#F5F2EB] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="reset-confirm-password"
                  className="block font-quest text-[11px] uppercase tracking-[0.2em] text-[#E5C158]"
                >
                  CONFIRM NEW PASSWORD
                </label>
                <input
                  id="reset-confirm-password"
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl bg-[#0B0A0C]/85 border border-[#E5C158]/25 px-4 py-3 text-sm text-[#F5F2EB] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-full py-3.5 font-quest text-xs font-bold uppercase tracking-[0.18em] gold-glow-btn cursor-pointer"
              >
                {loading ? 'Updating Password...' : 'Reset Password'}
              </button>
            </form>
          )}

          {mode === 'verify' && (
            <div className="text-center space-y-4 py-2">
              <ShieldCheck className="w-10 h-10 text-[#E5C158] mx-auto" />
              {loading && (
                <p className="text-sm text-[#9D8EC7]">Verifying your token...</p>
              )}
              {!queryToken && !loading && (
                <p className="text-sm text-[#E05252]">
                  No verification token was found in this link.
                </p>
              )}
            </div>
          )}

          {statusMessage && (
            <div className="rounded-xl border border-emerald-400/45 bg-emerald-950/60 px-4 py-3 text-xs text-emerald-200 flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{statusMessage}</span>
            </div>
          )}

          {errorMessage && (
            <div className="rounded-xl border border-[#E05252]/50 bg-[#3D101C]/70 px-4 py-3 text-xs text-[#FFD7D7]">
              {errorMessage}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
