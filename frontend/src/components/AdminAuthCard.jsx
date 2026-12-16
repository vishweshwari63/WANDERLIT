import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  CheckSquare,
  Eye,
  EyeOff,
  Feather,
  KeyRound,
  Lock,
  Mail,
  Shield,
  ShieldCheck,
  Square,
} from 'lucide-react';
import { useAuth } from '../context/useAuth';
import GoldFiligreeCorner from './GoldFiligreeCorner';

function AdminArchiveCrest() {
  return (
    <div className="relative inline-flex items-center justify-center">
      <div
        aria-hidden="true"
        className="absolute inset-0 rounded-full bg-[#E5C158]/25 blur-xl scale-150"
      />
      <svg
        viewBox="0 0 72 80"
        fill="none"
        aria-hidden="true"
        className="relative w-14 h-16 drop-shadow-[0_0_14px_rgba(229,193,88,0.45)]"
      >
        <path
          d="M10 72 V34 C10 18 22 6 36 6 C50 6 62 18 62 34 V72 Z"
          stroke="#E5C158"
          strokeWidth="1.6"
          fill="rgba(229, 193, 88, 0.06)"
        />
        <path
          d="M15 68 V34 C15 21 24 11 36 11 C48 11 57 21 57 34 V68"
          stroke="#E5C158"
          strokeOpacity="0.45"
          strokeWidth="1"
        />
        {/* Compass star */}
        <path
          d="M36 15 L38.5 23.5 L47 26 L38.5 28.5 L36 37 L33.5 28.5 L25 26 L33.5 23.5 Z"
          fill="#E5C158"
        />
        {/* Open book */}
        <path
          d="M36 44 C32 41.5 25 40.8 19 42.3 V58 C25 56.5 32 57.2 36 59.7 C40 57.2 47 56.5 53 58 V42.3 C47 40.8 40 41.5 36 44 Z"
          stroke="#E5C158"
          strokeWidth="1.5"
          fill="rgba(229, 193, 88, 0.14)"
          strokeLinejoin="round"
        />
        <line x1="36" y1="44" x2="36" y2="59.7" stroke="#E5C158" strokeWidth="1.3" />
        {/* Small shield */}
        <path
          d="M47 49 L55 51.5 V57.5 C55 61.5 51.4 64.5 47 66 C42.6 64.5 39 61.5 39 57.5 V51.5 Z"
          fill="#141015"
          stroke="#E5C158"
          strokeWidth="1.3"
        />
        <circle cx="47" cy="57" r="1.6" fill="#E5C158" />
        {/* Small key */}
        <circle cx="24" cy="64" r="2.6" stroke="#E5C158" strokeWidth="1.3" />
        <path d="M26.6 64 H35 V66.5 M32 64 V66" stroke="#E5C158" strokeWidth="1.3" strokeLinecap="round" />
      </svg>
    </div>
  );
}

function AdminField({
  id,
  label,
  type = 'text',
  value,
  onChange,
  placeholder,
  leftIcon: LeftIcon,
  rightSlot = null,
  labelRightSlot = null,
  autoComplete,
  error = '',
}) {
  return (
    <div className="space-y-1.5 text-left">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={id}
          className="block font-quest text-[10px] uppercase tracking-[0.18em] text-[#E5C158]/90"
        >
          {label}
        </label>
        {labelRightSlot}
      </div>

      <div
        className={`flex items-center rounded-xl border bg-[#0B0A0C]/85 transition-colors ${
          error
            ? 'border-[#E05252]/75'
            : 'border-[#E5C158]/28 focus-within:border-[#E5C158] focus-within:shadow-[0_0_16px_rgba(229,193,88,0.22)]'
        }`}
      >
        {LeftIcon && <LeftIcon className="ml-3 w-4 h-4 text-[#E5C158]/70 shrink-0" />}
        <input
          id={id}
          type={type}
          autoComplete={autoComplete}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className="w-full bg-transparent px-3 py-2.5 text-xs sm:text-sm text-[#F5F2EB] placeholder:text-[#F5F2EB]/32 focus:outline-none"
        />
        {rightSlot}
      </div>

      {error && <p className="text-[11px] text-[#E05252]">{error}</p>}
    </div>
  );
}

export default function AdminAuthCard({ mode, onSwitchMode, roleToggle = null }) {
  const isSignup = mode === 'signup';
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();
  const { loginAdmin, registerAdmin, policies } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [realmAccessCode, setRealmAccessCode] = useState('');
  const [password, setPassword] = useState('');
  const [securityPasscode, setSecurityPasscode] = useState('');
  const [covenantAccepted, setCovenantAccepted] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showPassRequirements, setShowPassRequirements] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    const nextErrors = {};
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = 'Enter a valid administrator email.';
    }
    if (!password) {
      nextErrors.password = 'Enter your security key / password.';
    }

    if (isSignup) {
      if (!fullName.trim() || fullName.trim().length < 2) {
        nextErrors.fullName = 'Full name & title must be at least 2 characters.';
      }
      if (!realmAccessCode.trim()) {
        nextErrors.realmAccessCode = 'Realm access code / security token is required.';
      }
      const strong =
        password.length >= 8 &&
        /[A-Z]/.test(password) &&
        /[a-z]/.test(password) &&
        /[0-9]/.test(password) &&
        /[^A-Za-z0-9]/.test(password);
      if (password && !strong) {
        nextErrors.password = 'Use 8+ chars with uppercase, lowercase, number, and symbol.';
      }
      if (!covenantAccepted) {
        nextErrors.covenant = 'You must agree to the Realm Confidentiality Covenant.';
      }
    }

    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setLoading(true);
    try {
      if (isSignup) {
        await registerAdmin({
          fullName: fullName.trim(),
          email: trimmedEmail,
          realmAccessCode: realmAccessCode.trim(),
          password,
          covenantAccepted,
          acceptedTermsVersion: policies?.terms?.version || '1.0.0',
          acceptedPrivacyVersion: policies?.privacy?.version || '1.0.0',
        });
      } else {
        await loginAdmin({
          email: trimmedEmail,
          password,
          securityPasscode: securityPasscode.trim(),
        });
      }
      navigate('/admin', { replace: true });
    } catch (error) {
      setServerError(
        error.response?.data?.message ||
          'Unable to verify administrator credentials right now.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.section
      key={`admin-${mode}`}
      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
      transition={{ duration: prefersReducedMotion ? 0.01 : 0.35, ease: [0.22, 1, 0.36, 1] }}
      aria-label={isSignup ? 'Admin Sign Up Card' : 'Admin Login Card'}
      className="relative z-10 rounded-3xl p-6 sm:p-8 bg-[#141015]/85 backdrop-blur-xl border border-[#E5C158]/35 overflow-hidden text-[#F5F2EB]"
      style={{
        boxShadow:
          '0 28px 80px rgba(0, 0, 0, 0.72), 0 0 44px rgba(229, 193, 88, 0.14), inset 0 1px 0 rgba(229, 193, 88, 0.2)',
      }}
    >
      {/* Inner double border & subtle golden aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-2.5 rounded-[20px] border border-[#E5C158]/18"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 24%, rgba(229, 193, 88, 0.1), rgba(61, 16, 28, 0.25) 55%, transparent 80%)',
        }}
      />

      <GoldFiligreeCorner positionClass="top-3 left-3" />
      <GoldFiligreeCorner positionClass="top-3 right-3 rotate-90" />
      <GoldFiligreeCorner positionClass="bottom-3 right-3 rotate-180" />
      <GoldFiligreeCorner positionClass="bottom-3 left-3 -rotate-90" />

      <div className="relative z-10 space-y-4 text-center">
        <div className="flex justify-center">
          <AdminArchiveCrest />
        </div>

        <div className="space-y-0.5">
          <div className="font-logo text-xl sm:text-2xl font-bold tracking-[0.24em] text-[#E5C158]">
            WANDERLIT
          </div>
          <div className="font-quest text-[11px] uppercase tracking-[0.28em] text-[#E5C158]/85">
            REALM ADMINISTRATION
          </div>
          <div className="font-quest text-[9px] uppercase tracking-[0.26em] text-[#9D8EC7]">
            {isSignup ? 'REGISTER ARCHIVIST · ADMIN SIGN UP' : 'SECURE PORTAL · ADMIN ACCESS'}
          </div>
        </div>

        <div className="h-px w-full bg-gradient-to-r from-transparent via-[#E5C158]/30 to-transparent" />

        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 bg-[#0B0A0C]/80 border border-[#E5C158]/30 font-quest text-[9px] uppercase tracking-[0.2em] text-[#E5C158]">
            {isSignup ? <KeyRound className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
            <span>
              {isSignup
                ? 'SECURE REGISTRATION · ARCHIVE ACCESS PROTOCOL'
                : 'SECURE ACCESS PROTOCOL v4.2'}
            </span>
          </span>
        </div>

        <div className="space-y-1">
          <h2 className="font-display text-3xl sm:text-4xl font-semibold leading-tight bg-gradient-to-b from-[#F5F2EB] via-[#F2E4BE] to-[#E5C158] bg-clip-text text-transparent">
            {isSignup ? 'Enlist as Realm Archivist' : 'Enter the Grand Archive'}
          </h2>
          <p className="text-xs sm:text-sm text-[#9D8EC7]">
            {isSignup
              ? 'Create administrative credentials to oversee realms, authors, and lore.'
              : 'Administrative login required to oversee realms, authors, and lore.'}
          </p>
        </div>

        {roleToggle && <div className="pt-0.5">{roleToggle}</div>}

        <form onSubmit={handleSubmit} noValidate className="space-y-3.5 pt-1">
          {isSignup ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <AdminField
                id="admin-full-name"
                label="FULL NAME & TITLE"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Archivist Full Name"
                leftIcon={Feather}
                autoComplete="name"
                error={fieldErrors.fullName}
              />

              <AdminField
                id="admin-signup-email"
                label="ADMINISTRATOR EMAIL"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin.archivist@wanderlit.com"
                leftIcon={Mail}
                autoComplete="email"
                error={fieldErrors.email}
              />

              <AdminField
                id="admin-realm-token"
                label="REALM ACCESS CODE / SECURITY TOKEN"
                type="password"
                value={realmAccessCode}
                onChange={(e) => setRealmAccessCode(e.target.value)}
                placeholder="Enter 12-digit admin invitation token"
                leftIcon={Lock}
                autoComplete="off"
                error={fieldErrors.realmAccessCode}
              />

              <AdminField
                id="admin-signup-password"
                label="SECURITY KEY / PASSWORD"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                autoComplete="new-password"
                error={fieldErrors.password}
                rightSlot={
                  <div className="flex items-center gap-1 pr-2.5">
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="p-1 text-[#9D8EC7] hover:text-[#E5C158] cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowPassRequirements((prev) => !prev)}
                      className="font-quest text-[9px] text-[#E5C158]/80 hover:text-[#E5C158] whitespace-nowrap cursor-pointer"
                    >
                      Requirements
                    </button>
                  </div>
                }
              />
            </div>
          ) : (
            <div className="space-y-3.5">
              <AdminField
                id="admin-login-email"
                label="ADMINISTRATOR EMAIL / SIGNATURE"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin.archivist@wanderlit.com"
                leftIcon={Mail}
                autoComplete="email"
                error={fieldErrors.email}
              />

              <AdminField
                id="admin-login-password"
                label="SECURITY KEY / PASSWORD"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                autoComplete="current-password"
                error={fieldErrors.password}
                labelRightSlot={
                  <Link
                    to="/forgot-password"
                    className="font-quest text-[10px] text-[#9D8EC7] hover:text-[#E5C158]"
                  >
                    Reset Access Credentials?
                  </Link>
                }
                rightSlot={
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="mr-3 p-1 text-[#9D8EC7] hover:text-[#E5C158] cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                }
              />

              <AdminField
                id="admin-login-passcode"
                label="SECURITY PASSCODE / 2FA TOKEN"
                type="password"
                value={securityPasscode}
                onChange={(e) => setSecurityPasscode(e.target.value)}
                placeholder="••• •••"
                leftIcon={KeyRound}
                autoComplete="one-time-code"
              />
            </div>
          )}

          {isSignup && showPassRequirements && (
            <p className="text-left text-[11px] text-[#9D8EC7] bg-[#0B0A0C]/70 border border-[#E5C158]/20 rounded-xl px-3 py-2">
              Password must be 8+ characters and include uppercase, lowercase, a digit, and a symbol.
            </p>
          )}

          {isSignup && (
            <div className="space-y-1 text-left">
              <div className="flex items-start gap-2.5 text-xs text-[#F5F2EB]/80">
                <button
                  type="button"
                  aria-pressed={covenantAccepted}
                  aria-label="Agree to Realm Confidentiality Covenant & Data Security Protocol"
                  onClick={() => {
                    setCovenantAccepted((prev) => !prev);
                    setFieldErrors((prev) => ({ ...prev, covenant: '' }));
                  }}
                  className="shrink-0 mt-0.5 cursor-pointer"
                >
                  {covenantAccepted ? (
                    <CheckSquare className="w-4 h-4 text-[#E5C158]" />
                  ) : (
                    <Square className="w-4 h-4 text-[#9D8EC7]" />
                  )}
                </button>
                <span className="leading-relaxed">
                  I agree to the{' '}
                  <Link to="/legal/terms" className="text-[#E5C158] underline underline-offset-2">
                    Realm Confidentiality Covenant
                  </Link>{' '}
                  &amp;{' '}
                  <Link to="/legal/privacy" className="text-[#E5C158] underline underline-offset-2">
                    Data Security Protocol
                  </Link>
                </span>
              </div>
              {fieldErrors.covenant && (
                <p className="text-[11px] text-[#E05252]">{fieldErrors.covenant}</p>
              )}
            </div>
          )}

          {serverError && (
            <div
              role="alert"
              className="rounded-xl border border-[#E05252]/50 bg-[#3D101C]/70 px-3.5 py-2.5 text-xs text-[#FFD7D7] text-left"
            >
              {serverError}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl py-3.5 px-6 font-quest text-xs font-bold uppercase tracking-[0.18em] text-[#0B0A0C] bg-gradient-to-r from-[#F0D278] via-[#E5C158] to-[#D4AF37] shadow-[0_0_24px_rgba(229,193,88,0.34)] hover:shadow-[0_0_34px_rgba(229,193,88,0.52)] transition-all inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>
              {loading
                ? 'Verifying Clearance...'
                : isSignup
                  ? 'ENLIST & CREATE ADMIN ACCOUNT'
                  : 'AUTHORIZE & ENTER ARCHIVE'}
            </span>
          </button>
        </form>

        <div className="pt-1 text-xs text-[#F5F2EB]/75">
          {isSignup ? 'Already have administrator access? ' : 'Need archivist credentials? '}
          <button
            type="button"
            onClick={() => onSwitchMode(isSignup ? 'login' : 'signup')}
            className="text-[#E5C158] hover:underline font-medium cursor-pointer"
          >
            {isSignup ? 'Admin Login here' : 'Enlist as Realm Archivist'}
          </button>
        </div>

        <p className="flex items-center justify-center gap-1.5 text-[10px] text-[#9D8EC7]/80 pt-1">
          <Shield className="w-3 h-3 shrink-0 text-[#E5C158]/70" />
          <span>
            {isSignup
              ? 'All administrative accounts require master archivist clearance before activation. Secured with 256-bit encryption.'
              : 'This session is monitored and encrypted with 256-bit realm protocol. Unauthorized access is forbidden.'}
          </span>
        </p>
      </div>
    </motion.section>
  );
}
