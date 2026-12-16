import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'framer-motion';
import {
  ArrowLeft,
  BookOpen,
  CheckSquare,
  Compass,
  Feather,
  Lock,
  Mail,
  Phone,
  Shield,
  Square,
  User,
} from 'lucide-react';
import { useAuth } from '../context/useAuth';
import AdminAuthCard from './AdminAuthCard';
import BrandLogo from './BrandLogo';
import SparkleBackground from './SparkleBackground';
import { AppleIcon, GoogleIcon, MicrosoftIcon } from './ProviderIcons';

const OAUTH_ERROR_MESSAGES = {
  account_exists_link_required:
    'An account with this email already exists. Sign in with your existing method first, then connect this provider from your Account Sanctuary.',
  provider_already_linked:
    'This social account is already linked to another WANDERLIT account.',
  provider_slot_occupied:
    'Your account already has a different identity connected for this provider.',
  email_not_verified:
    'Your social provider email is not verified. Verify it with your provider first.',
  email_required:
    'The authentication provider did not share an email address for this account.',
  account_suspended: 'This WANDERLIT account is currently suspended.',
  access_denied: 'Social sign-in was cancelled before authorization completed.',
  invalid_token: 'The identity token could not be validated. Please try again.',
  policy_acceptance_required:
    'Please read and agree to the Terms & Conditions and acknowledge the Privacy Policy before creating an account.',
  policy_version_mismatch:
    'Policy versions have been updated. Please review the latest Terms & Conditions and Privacy Policy and try again.',
  provider_not_configured:
    'This OAuth2 provider is not configured on the backend yet. Add its client credentials in backend/.env and restart the Spring Boot server.',
  oauth_failed: 'Social authentication failed. Please try again.',
};

const SOCIAL_PROVIDERS = [
  { id: 'google', label: 'Continue with Google', Icon: GoogleIcon },
  { id: 'microsoft', label: 'Continue with Microsoft', Icon: MicrosoftIcon },
  { id: 'apple', label: 'Continue with Apple', Icon: AppleIcon },
];

const PORTAL_ROLE_OPTIONS = {
  signup: [
    { id: 'reader', label: 'Reader', icon: BookOpen },
    { id: 'author', label: 'Request Author', icon: Feather },
    { id: 'admin', label: 'Admin', icon: Shield },
  ],
  login: [
    { id: 'reader', label: 'Reader', icon: BookOpen },
    { id: 'author', label: 'Author', icon: Feather },
    { id: 'admin', label: 'Admin', icon: Shield },
  ],
};

function PortalRoleToggle({ mode, activeRole, onSelect }) {
  const options = mode === 'signup' ? PORTAL_ROLE_OPTIONS.signup : PORTAL_ROLE_OPTIONS.login;

  return (
    <div
      role="tablist"
      aria-label={mode === 'signup' ? 'Select registration role' : 'Select login role'}
      className="relative grid grid-cols-3 p-1 rounded-full bg-[#0B0A0C]/85 border border-[#E5C158]/25"
    >
      {options.map((item) => {
        const Icon = item.icon;
        const active = activeRole === item.id;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onSelect(item.id)}
            className={`relative z-10 inline-flex items-center justify-center gap-1 sm:gap-1.5 rounded-full px-1.5 sm:px-2 py-1.5 text-[10px] sm:text-[11px] font-quest uppercase tracking-wider whitespace-nowrap transition-colors cursor-pointer ${
              active
                ? 'text-[#0B0A0C] font-semibold'
                : 'text-[#F5F2EB]/75 hover:text-[#E5C158]'
            }`}
          >
            {active && (
              <motion.span
                layoutId="guildRolePill"
                transition={{
                  type: 'spring',
                  stiffness: 380,
                  damping: 30,
                }}
                className="absolute inset-0 rounded-full bg-gradient-to-r from-[#F0D278] via-[#E5C158] to-[#D4AF37]"
              />
            )}
            <span className="relative z-10 inline-flex items-center justify-center gap-1 sm:gap-1.5">
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>{item.label}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

function GoldenCardRing({ reducedMotion }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[124%] h-[116%] sm:w-[630px] sm:h-[630px] z-0 flex items-center justify-center"
    >
      <div
        className="absolute inset-8 rounded-full blur-2xl opacity-55"
        style={{
          background:
            'radial-gradient(circle, rgba(229, 193, 88, 0.22) 35%, rgba(212, 175, 55, 0.10) 58%, transparent 74%)',
        }}
      />

      <motion.svg
        viewBox="0 0 600 600"
        fill="none"
        className="w-full h-full"
        animate={reducedMotion ? undefined : { rotate: 360 }}
        transition={
          reducedMotion
            ? undefined
            : { duration: 64, repeat: Infinity, ease: 'linear' }
        }
      >
        <defs>
          <linearGradient id="portalRingArcA" x1="60" y1="120" x2="520" y2="480" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#E5C158" stopOpacity="0" />
            <stop offset="30%" stopColor="#E5C158" stopOpacity="0.65" />
            <stop offset="55%" stopColor="#FFF0B8" stopOpacity="0.95" />
            <stop offset="80%" stopColor="#D4AF37" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#E5C158" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="portalRingArcB" x1="540" y1="140" x2="80" y2="470" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#D4AF37" stopOpacity="0" />
            <stop offset="35%" stopColor="#E5C158" stopOpacity="0.7" />
            <stop offset="60%" stopColor="#FFF0B8" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#E5C158" stopOpacity="0" />
          </linearGradient>
          <filter id="portalRingBlur" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="5.5" />
          </filter>
        </defs>

        <circle
          cx="300"
          cy="300"
          r="254"
          stroke="rgba(229, 193, 88, 0.22)"
          strokeWidth="1"
          strokeDasharray="3 6"
        />

        <path
          d="M 105 425 A 232 232 0 0 1 180 95"
          stroke="url(#portalRingArcA)"
          strokeWidth="14"
          strokeLinecap="round"
          filter="url(#portalRingBlur)"
          opacity="0.7"
        />
        <path
          d="M 495 175 A 232 232 0 0 1 420 505"
          stroke="url(#portalRingArcB)"
          strokeWidth="14"
          strokeLinecap="round"
          filter="url(#portalRingBlur)"
          opacity="0.7"
        />

        <path
          d="M 92 408 A 235 235 0 0 1 205 84"
          stroke="url(#portalRingArcA)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M 508 192 A 235 235 0 0 1 395 516"
          stroke="url(#portalRingArcB)"
          strokeWidth="2"
          strokeLinecap="round"
        />

        <path
          d="M96 346L99 354L107 357L99 360L96 368L93 360L85 357L93 354L96 346Z"
          fill="#FFF2C2"
        />
        <path
          d="M506 232L510 242L520 246L510 250L506 260L502 250L492 246L502 242L506 232Z"
          fill="#FFF2C2"
        />
        <circle cx="132" cy="432" r="2.5" fill="#E5C158" />
        <circle cx="472" cy="176" r="2.5" fill="#E5C158" />
      </motion.svg>
    </div>
  );
}

function FiligreeCorner({ positionClass }) {
  return (
    <svg
      viewBox="0 0 44 44"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none absolute w-8 h-8 text-[#E5C158]/65 ${positionClass}`}
    >
      <path
        d="M3 26V8C3 5.23858 5.23858 3 8 3H26"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      <path
        d="M8.5 19V10.5C8.5 9.39543 9.39543 8.5 10.5 8.5H19"
        stroke="currentColor"
        strokeWidth="0.9"
        strokeOpacity="0.65"
        strokeLinecap="round"
      />
      <circle cx="7.5" cy="7.5" r="1.6" fill="currentColor" />
    </svg>
  );
}

function AnimatedEyeIcon({ visible, reducedMotion }) {
  return (
    <AnimatePresence mode="wait" initial={false}>
      {visible ? (
        <motion.svg
          key="eye-open"
          viewBox="0 0 24 24"
          fill="none"
          className="w-4 h-4"
          initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scaleY: 0.25 }}
          animate={reducedMotion ? { opacity: 1 } : { opacity: 1, scaleY: 1 }}
          exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scaleY: 0.2 }}
          transition={{ duration: reducedMotion ? 0.01 : 0.18, ease: 'easeOut' }}
        >
          <path
            d="M2.5 12C4.6 7.9 8.1 5.8 12 5.8C15.9 5.8 19.4 7.9 21.5 12C19.4 16.1 15.9 18.2 12 18.2C8.1 18.2 4.6 16.1 2.5 12Z"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="12" r="2.8" stroke="currentColor" strokeWidth="1.75" />
        </motion.svg>
      ) : (
        <motion.svg
          key="eye-closed"
          viewBox="0 0 24 24"
          fill="none"
          className="w-4 h-4"
          initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scaleY: 0.25 }}
          animate={reducedMotion ? { opacity: 1 } : { opacity: 1, scaleY: 1 }}
          exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scaleY: 0.2 }}
          transition={{ duration: reducedMotion ? 0.01 : 0.18, ease: 'easeOut' }}
        >
          <path
            d="M3 10.5C5.2 13.8 8.3 15.5 12 15.5C15.7 15.5 18.8 13.8 21 10.5"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
          <path
            d="M4 4L20 20"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </motion.svg>
      )}
    </AnimatePresence>
  );
}

function InkField({
  id,
  label,
  type = 'text',
  autoComplete,
  value,
  onChange,
  onFocus,
  onBlur,
  focused = false,
  error = '',
  placeholder,
  leftIcon: LeftIcon,
  rightSlot = null,
  labelRightSlot = null,
  variants,
}) {
  const hasError = Boolean(error);

  return (
    <motion.div variants={variants} className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={id}
          className={`block font-quest text-[11px] uppercase tracking-[0.2em] transition-all duration-200 ${
            hasError
              ? 'text-[#E05252]'
              : focused
                ? 'text-[#E5C158] -translate-y-0.5 drop-shadow-[0_0_8px_rgba(229,193,88,0.45)]'
                : 'text-[#E5C158]/80'
          }`}
        >
          {label}
        </label>
        {labelRightSlot}
      </div>

      <div
        className="relative flex items-center rounded-xl transition-all duration-250"
        style={{
          background: 'rgba(11, 10, 12, 0.86)',
          border: hasError
            ? '1px solid #E05252'
            : focused
              ? '1px solid #E5C158'
              : '1px solid rgba(229, 193, 88, 0.25)',
          boxShadow: hasError
            ? '0 0 14px rgba(224, 82, 82, 0.36)'
            : focused
              ? '0 0 16px rgba(229, 193, 88, 0.35)'
              : 'none',
        }}
      >
        {LeftIcon && (
          <LeftIcon
            className={`ml-3.5 w-4 h-4 shrink-0 transition-colors duration-200 ${
              hasError
                ? 'text-[#E05252]'
                : focused
                  ? 'text-[#E5C158]'
                  : 'text-[#9D8EC7]/75'
            }`}
          />
        )}
        <input
          id={id}
          type={type}
          autoComplete={autoComplete}
          value={value}
          onFocus={onFocus}
          onBlur={onBlur}
          onChange={onChange}
          placeholder={placeholder}
          aria-invalid={hasError}
          className="w-full bg-transparent px-3 py-2.5 text-sm text-[#F5F2EB] placeholder:text-[#F5F2EB]/32 focus:outline-none"
        />
        {rightSlot}
      </div>
      {error && error.trim() && <p className="text-xs text-[#E05252]">{error}</p>}
    </motion.div>
  );
}

function MagicalPortalOverlay({ active, reducedMotion }) {
  return (
    <AnimatePresence>
      {active && (
        <motion.div
          aria-hidden="true"
          className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center overflow-hidden"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <motion.div
            className="w-24 h-24 rounded-full"
            style={{
              background:
                'radial-gradient(circle, #FFF8DE 0%, #E5C158 28%, #3D101C 68%, #0B0A0C 100%)',
              boxShadow: '0 0 120px rgba(229, 193, 88, 0.9)',
            }}
            initial={reducedMotion ? { scale: 30, opacity: 0 } : { scale: 0, opacity: 0.9 }}
            animate={{ scale: 30, opacity: 1 }}
            transition={{
              duration: reducedMotion ? 0.35 : 0.9,
              ease: [0.22, 1, 0.36, 1],
            }}
          />

          {!reducedMotion && (
            <motion.div
              className="absolute w-32 h-32 rounded-full border-2 border-[#FFF3C4]"
              style={{ boxShadow: '0 0 40px rgba(229, 193, 88, 0.95)' }}
              initial={{ scale: 0.2, opacity: 0.95 }}
              animate={{ scale: 18, opacity: 0 }}
              transition={{ duration: 0.85, ease: 'easeOut' }}
            />
          )}

          <motion.div
            className="absolute inset-0 bg-[#FFF5D6]"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.25, 0.92] }}
            transition={{
              duration: reducedMotion ? 0.35 : 0.9,
              ease: 'easeIn',
            }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default function AuthPortal() {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const prefersReducedMotion = useReducedMotion();
  const {
    user,
    providers,
    backendReachable,
    policies,
    login,
    register,
    prepareOAuthSignup,
    initiateSocialLogin,
  } = useAuth();

  const mode = location.pathname.endsWith('/signup') ? 'signup' : 'login';
  const isSignup = mode === 'signup';
  const paramRole = searchParams.get('role');
  const activeRole =
    location.pathname.includes('/admin') || paramRole === 'admin'
      ? 'admin'
      : paramRole === 'author'
        ? 'author'
        : 'reader';
  const isAdminRole = activeRole === 'admin';
  const requestAuthor = activeRole === 'author';
  const urlAuthError = searchParams.get('authError');

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({
    name: '',
    email: '',
    password: '',
    mobileNumber: '',
    terms: '',
  });
  const [authError, setAuthError] = useState('');
  const [loading, setLoading] = useState(false);
  const [portalBurst, setPortalBurst] = useState(false);
  const [shakeTrigger, setShakeTrigger] = useState(0);
  const [isButtonHovered, setIsButtonHovered] = useState(false);

  const mouseX = useMotionValue(50);
  const mouseY = useMotionValue(38);
  const springX = useSpring(mouseX, { stiffness: 120, damping: 24, mass: 0.6 });
  const springY = useSpring(mouseY, { stiffness: 120, damping: 24, mass: 0.6 });
  const spotlightBg = useMotionTemplate`radial-gradient(560px circle at ${springX}% ${springY}%, rgba(229, 193, 88, 0.14), rgba(157, 142, 199, 0.05) 38%, transparent 72%)`;

  useEffect(() => {
    if (user?.authenticated && !portalBurst) {
      const roles = Array.isArray(user.roles) ? user.roles : [];
      if (roles.includes('ADMIN')) {
        navigate('/admin', { replace: true });
      } else if (roles.includes('AUTHOR') && (paramRole === 'author' || !roles.includes('READER'))) {
        navigate('/author', { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    }
  }, [user, portalBurst, paramRole, navigate]);

  useEffect(() => {
    if (prefersReducedMotion) return undefined;

    const handlePointerMove = (e) => {
      mouseX.set((e.clientX / window.innerWidth) * 100);
      mouseY.set((e.clientY / window.innerHeight) * 100);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', handlePointerMove);
  }, [mouseX, mouseY, prefersReducedMotion]);

  const displayedAuthError =
    authError ||
    (urlAuthError
      ? OAUTH_ERROR_MESSAGES[urlAuthError] || OAUTH_ERROR_MESSAGES.oauth_failed
      : '');

  const buildPortalPath = (targetMode, role) => {
    if (role === 'admin') {
      return targetMode === 'signup' ? '/admin/signup' : '/admin/login';
    }
    const base = targetMode === 'signup' ? '/signup' : '/login';
    return role === 'author' ? `${base}?role=author` : base;
  };

  const clearPortalErrors = () => {
    setFieldErrors({
      name: '',
      email: '',
      password: '',
      mobileNumber: '',
      terms: '',
    });
    setAuthError('');
  };

  const handleRoleSelect = (nextRole) => {
    if (nextRole === activeRole) return;
    clearPortalErrors();
    navigate(buildPortalPath(mode, nextRole), { replace: true });
  };

  const switchMode = (targetMode) => {
    clearPortalErrors();
    navigate(buildPortalPath(targetMode, activeRole));
  };

  const handleSocialClick = async (providerId) => {
    setAuthError('');
    if (!backendReachable) {
      setAuthError(
        'Cannot reach the WANDERLIT authentication backend on http://localhost:8080. Start the Spring Boot server and try again.'
      );
      setShakeTrigger((prev) => prev + 1);
      return;
    }

    const providerInfo = providers.find((p) => p.id === providerId);
    if (providerInfo && !providerInfo.configured) {
      setAuthError(
        `${providerInfo.name} OAuth2 credentials are not configured on the backend yet. Add the provider keys in backend/.env and restart the backend to enable real ${providerInfo.name} sign-in.`
      );
      setShakeTrigger((prev) => prev + 1);
      return;
    }

    if (isSignup) {
      if (!termsAccepted) {
        setFieldErrors((prev) => ({
          ...prev,
          terms:
            'Please agree to the Terms & Conditions and acknowledge the Privacy Policy before continuing.',
        }));
        setShakeTrigger((prev) => prev + 1);
        return;
      }

      setLoading(true);
      try {
        await prepareOAuthSignup({
          policyAccepted: true,
          termsVersion: policies?.terms?.version || '1.0.0',
          privacyVersion: policies?.privacy?.version || '1.0.0',
        });
      } catch (error) {
        setAuthError(
          error.response?.data?.message ||
            'Unable to record legal policy acceptance before social registration.'
        );
        setShakeTrigger((prev) => prev + 1);
        setLoading(false);
        return;
      }
    }

    initiateSocialLogin(providerId);
  };

  const validateInputs = () => {
    const nextErrors = {
      name: '',
      email: '',
      password: '',
      mobileNumber: '',
      terms: '',
    };
    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();
    const trimmedMobile = mobileNumber.trim();

    if (isSignup) {
      if (!trimmedName || trimmedName.length < 2) {
        nextErrors.name = 'Full name must be at least 2 characters.';
      }
    }

    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    if (!password) {
      nextErrors.password = isSignup
        ? 'Please create a password.'
        : 'Please enter your password.';
    } else if (isSignup) {
      const strong =
        password.length >= 8 &&
        /[A-Z]/.test(password) &&
        /[a-z]/.test(password) &&
        /[0-9]/.test(password) &&
        /[^A-Za-z0-9]/.test(password);
      if (!strong) {
        nextErrors.password =
          'Use 8+ chars with uppercase, lowercase, number, and symbol.';
      }
    }

    if (isSignup) {
      const digitsOnly = trimmedMobile.replace(/\D/g, '');
      if (
        !trimmedMobile ||
        digitsOnly.length < 7 ||
        digitsOnly.length > 15 ||
        !/^[+\d\s()-]+$/.test(trimmedMobile)
      ) {
        nextErrors.mobileNumber = 'Please enter a valid mobile number.';
      }
      if (!termsAccepted) {
        nextErrors.terms = 'You must agree to the Terms and Privacy Policy.';
      }
    }

    setFieldErrors(nextErrors);
    return (
      !nextErrors.name &&
      !nextErrors.email &&
      !nextErrors.password &&
      !nextErrors.mobileNumber &&
      !nextErrors.terms
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');

    if (!validateInputs()) {
      setShakeTrigger((prev) => prev + 1);
      return;
    }

    setLoading(true);
    try {
      let authRes = null;
      if (isSignup) {
        authRes = await register({
          fullName: fullName.trim(),
          email: email.trim(),
          mobileNumber: mobileNumber.trim(),
          password,
          confirmPassword: password,
          termsAccepted,
          acceptedTermsVersion: policies?.terms?.version || '1.0.0',
          acceptedPrivacyVersion: policies?.privacy?.version || '1.0.0',
          requestAuthor,
        });
      } else {
        authRes = await login({
          email: email.trim(),
          password,
          role: activeRole === 'author' ? 'AUTHOR' : 'READER',
        });
      }

      setPortalBurst(true);
      const roles = Array.isArray(authRes?.roles) ? authRes.roles : [];
      let destination = location.state?.from;
      if (!destination) {
        if (roles.includes('ADMIN')) {
          destination = '/admin';
        } else if (activeRole === 'author' && roles.includes('AUTHOR')) {
          destination = '/author';
        } else if (!roles.includes('READER') && roles.includes('AUTHOR')) {
          destination = '/author';
        } else {
          destination = '/dashboard';
        }
      }
      window.setTimeout(
        () => {
          navigate('/welcome', { replace: true, state: { next: destination } });
        },
        prefersReducedMotion ? 320 : 850
      );
    } catch (error) {
      const status = error.response?.status;
      const serverMsg = error.response?.data?.message;

      if (status === 401) {
        setFieldErrors((prev) => ({
          ...prev,
          email: ' ',
          password: 'Invalid email or password.',
        }));
        setAuthError(serverMsg || 'Invalid email or password.');
      } else if (status === 409) {
        setFieldErrors((prev) => ({
          ...prev,
          email: serverMsg || 'An account with this email already exists.',
        }));
        setAuthError(serverMsg || 'An account with this email already exists.');
      } else if (status === 429) {
        setAuthError(
          serverMsg || 'Too many authentication attempts. Please wait a moment and try again.'
        );
      } else {
        setAuthError(
          serverMsg ||
            'Unable to complete authentication with the server. Check your network and try again.'
        );
      }
      setShakeTrigger((prev) => prev + 1);
    } finally {
      setLoading(false);
    }
  };

  const pageTurnVariants = {
    initial: prefersReducedMotion ? { opacity: 0 } : { rotateY: 90, opacity: 0.35 },
    animate: prefersReducedMotion
      ? { opacity: 1, transition: { duration: 0.25 } }
      : {
          rotateY: 0,
          opacity: 1,
          transition: { duration: 0.52, ease: [0.22, 1, 0.36, 1] },
        },
    exit: prefersReducedMotion
      ? { opacity: 0, transition: { duration: 0.2 } }
      : {
          rotateY: -90,
          opacity: 0.25,
          transition: { duration: 0.42, ease: [0.55, 0.06, 0.68, 0.19] },
        },
  };

  const inkContainerVariants = {
    initial: {},
    animate: {
      transition: {
        staggerChildren: prefersReducedMotion ? 0 : 0.06,
        delayChildren: prefersReducedMotion ? 0 : 0.12,
      },
    },
  };

  const inkItemVariants = {
    initial: prefersReducedMotion
      ? { opacity: 0 }
      : {
          opacity: 0,
          y: 8,
          filter: 'blur(6px)',
          clipPath: 'inset(0 0 100% 0)',
        },
    animate: prefersReducedMotion
      ? { opacity: 1, transition: { duration: 0.25 } }
      : {
          opacity: 1,
          y: 0,
          filter: 'blur(0px)',
          clipPath: 'inset(0 0 0% 0)',
          transition: { duration: 0.48, ease: [0.22, 1, 0.36, 1] },
        },
  };

  return (
    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: prefersReducedMotion ? 0.01 : 0.7 }}
      className="relative min-h-screen w-full overflow-hidden bg-[#0B0A0C] text-[#F5F2EB] flex items-center justify-center px-4 py-10 sm:py-14 font-body"
    >
      <SparkleBackground />

      {!prefersReducedMotion && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0"
          style={{ background: spotlightBg }}
        />
      )}

      <MagicalPortalOverlay active={portalBurst} reducedMotion={prefersReducedMotion} />

      <div
        className={`relative z-10 w-full mx-auto space-y-5 ${
          isAdminRole && isSignup ? 'max-w-xl' : 'max-w-[500px]'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="group inline-flex items-center gap-2 font-quest text-[11px] uppercase tracking-[0.22em] text-[#E5C158]/85 hover:text-[#E5C158] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5 transition-transform duration-300 group-hover:-translate-x-1" />
            <span>RETURN TO MAIN REALM ✦</span>
          </button>
        </div>

        <div id="portal-auth-card" className="space-y-4">
          <motion.div
            key={shakeTrigger}
            animate={
              shakeTrigger > 0 && !prefersReducedMotion
                ? { x: [0, -8, 8, -6, 6, -3, 3, 0] }
                : { x: 0 }
            }
            transition={{ duration: 0.45, ease: 'easeInOut' }}
            className="relative"
            style={{ perspective: '1400px', transformStyle: 'preserve-3d' }}
          >
            <GoldenCardRing reducedMotion={prefersReducedMotion} />

            <AnimatePresence mode="wait">
              {isAdminRole ? (
                <AdminAuthCard
                  key={`admin-${mode}`}
                  mode={mode}
                  onSwitchMode={switchMode}
                  roleToggle={
                    <PortalRoleToggle
                      mode={mode}
                      activeRole={activeRole}
                      onSelect={handleRoleSelect}
                    />
                  }
                />
              ) : (
                <motion.section
                  key={`guild-${mode}`}
                  variants={pageTurnVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  aria-label={isSignup ? 'Sign up for WANDERLIT' : 'Sign in to WANDERLIT'}
                  className="relative z-10 rounded-3xl p-6 sm:p-8 bg-[#141015]/80 backdrop-blur-xl border border-[#E5C158]/30 overflow-hidden"
                  style={{
                    transformOrigin: 'left center',
                    transformStyle: 'preserve-3d',
                    boxShadow:
                      '0 28px 80px rgba(0, 0, 0, 0.72), 0 0 46px rgba(229, 193, 88, 0.12), inset 0 1px 0 rgba(229, 193, 88, 0.18)',
                  }}
                >
                  {!prefersReducedMotion && (
                    <motion.div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-black/75 via-black/30 to-transparent"
                      initial={{ opacity: 0.9 }}
                      animate={{ opacity: 0 }}
                      exit={{ opacity: 0.95 }}
                      transition={{ duration: 0.45 }}
                    />
                  )}

                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-2.5 rounded-[20px] border border-[#E5C158]/15"
                  />

                  <FiligreeCorner positionClass="top-3 left-3" />
                  <FiligreeCorner positionClass="top-3 right-3 rotate-90" />
                  <FiligreeCorner positionClass="bottom-3 right-3 rotate-180" />
                  <FiligreeCorner positionClass="bottom-3 left-3 -rotate-90" />

                  <motion.div
                    variants={inkContainerVariants}
                    initial="initial"
                    animate="animate"
                    className="relative z-10 space-y-4"
                  >
                    <motion.header variants={inkItemVariants} className="text-center space-y-2">
                      <div className="flex justify-center">
                        <BrandLogo className="h-24 w-24 sm:h-28 sm:w-28" glow />
                      </div>
                      <div className="pt-1">
                        <h1 className="font-display text-3xl sm:text-4xl font-semibold leading-tight bg-gradient-to-b from-[#F5F2EB] via-[#F2E4BE] to-[#E5C158] bg-clip-text text-transparent">
                          {isSignup
                            ? 'Enter the Guild'
                            : activeRole === 'author'
                              ? 'Author Guild Sign In'
                              : 'Welcome Back'}
                        </h1>
                        <p className="text-xs sm:text-sm text-[#9D8EC7]">
                          {isSignup
                            ? activeRole === 'author'
                              ? 'Create your Reader account and request Author privileges.'
                              : 'Create your WANDERLIT account to read or publish.'
                            : activeRole === 'author'
                              ? 'Sign in with your approved Author account to access your manuscripts.'
                              : 'Sign in to resume your reading journey.'}
                        </p>
                      </div>
                    </motion.header>

                    <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
                      <motion.div variants={inkItemVariants} className="pt-0.5">
                        <PortalRoleToggle
                          mode={mode}
                          activeRole={activeRole}
                          onSelect={handleRoleSelect}
                        />
                      </motion.div>
                  {isSignup && (
                    <InkField
                      id="portal-name"
                      label="FULL NAME"
                      type="text"
                      autoComplete="name"
                      value={fullName}
                      focused={focusedField === 'name'}
                      error={fieldErrors.name}
                      placeholder="Enter your full name"
                      leftIcon={User}
                      onFocus={() => setFocusedField('name')}
                      onBlur={() => setFocusedField(null)}
                      onChange={(e) => {
                        setFullName(e.target.value);
                        if (fieldErrors.name) {
                          setFieldErrors((prev) => ({ ...prev, name: '' }));
                        }
                      }}
                      variants={inkItemVariants}
                    />
                  )}

                  <InkField
                    id="portal-email"
                    label="EMAIL ADDRESS"
                    type="email"
                    autoComplete="email"
                    value={email}
                    focused={focusedField === 'email'}
                    error={fieldErrors.email}
                    placeholder="navi@learner.com"
                    leftIcon={Mail}
                    onFocus={() => setFocusedField('email')}
                    onBlur={() => setFocusedField(null)}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (fieldErrors.email) {
                        setFieldErrors((prev) => ({ ...prev, email: '' }));
                      }
                    }}
                    rightSlot={
                      <Feather
                        aria-hidden="true"
                        className={`mr-3.5 w-4 h-4 shrink-0 transition-colors duration-200 ${
                          focusedField === 'email' ? 'text-[#E5C158]' : 'text-[#9D8EC7]/45'
                        }`}
                      />
                    }
                    variants={inkItemVariants}
                  />

                  <InkField
                    id="portal-password"
                    label="PASSWORD"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={isSignup ? 'new-password' : 'current-password'}
                    value={password}
                    focused={focusedField === 'password'}
                    error={fieldErrors.password}
                    placeholder="••••••••"
                    leftIcon={Lock}
                    onFocus={() => setFocusedField('password')}
                    onBlur={() => setFocusedField(null)}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (fieldErrors.password) {
                        setFieldErrors((prev) => ({ ...prev, password: '' }));
                      }
                    }}
                    labelRightSlot={
                      !isSignup ? (
                        <Link
                          to="/forgot-password"
                          className="font-quest text-[11px] tracking-wide text-[#9D8EC7] hover:text-[#E5C158] transition-colors"
                        >
                          Forgot Password?
                        </Link>
                      ) : null
                    }
                    rightSlot={
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="mr-3 p-1 text-[#9D8EC7]/80 hover:text-[#E5C158] transition-colors cursor-pointer"
                      >
                        <AnimatedEyeIcon
                          visible={showPassword}
                          reducedMotion={prefersReducedMotion}
                        />
                      </button>
                    }
                    variants={inkItemVariants}
                  />

                  {isSignup && (
                    <InkField
                      id="portal-mobile"
                      label="MOBILE NUMBER"
                      type="tel"
                      autoComplete="tel"
                      value={mobileNumber}
                      focused={focusedField === 'mobileNumber'}
                      error={fieldErrors.mobileNumber}
                      placeholder="+91 98765 43210"
                      leftIcon={Phone}
                      onFocus={() => setFocusedField('mobileNumber')}
                      onBlur={() => setFocusedField(null)}
                      onChange={(e) => {
                        setMobileNumber(e.target.value);
                        if (fieldErrors.mobileNumber) {
                          setFieldErrors((prev) => ({ ...prev, mobileNumber: '' }));
                        }
                      }}
                      variants={inkItemVariants}
                    />
                  )}

                  {isSignup && (
                    <motion.div variants={inkItemVariants} className="space-y-2 pt-0.5">

                      <div className="flex items-start gap-2.5 text-left text-xs text-[#F5F2EB]/80">
                        <button
                          type="button"
                          aria-pressed={termsAccepted}
                          aria-label="Agree to Terms & Conditions and Privacy Policy"
                          onClick={() => {
                            setTermsAccepted((prev) => !prev);
                            if (fieldErrors.terms) {
                              setFieldErrors((prev) => ({ ...prev, terms: '' }));
                            }
                          }}
                          className="shrink-0 mt-0.5 cursor-pointer"
                        >
                          {termsAccepted ? (
                            <CheckSquare className="w-4 h-4 text-[#E5C158]" />
                          ) : (
                            <Square className="w-4 h-4 text-[#9D8EC7]" />
                          )}
                        </button>
                        <span className="leading-relaxed">
                          I have read and agree to the{' '}
                          <Link
                            to="/legal/terms"
                            className="text-[#E5C158] hover:text-[#F0D278] underline underline-offset-2"
                          >
                            Terms &amp; Conditions
                          </Link>{' '}
                          and acknowledge the{' '}
                          <Link
                            to="/legal/privacy"
                            className="text-[#E5C158] hover:text-[#F0D278] underline underline-offset-2"
                          >
                            Privacy Policy
                          </Link>{' '}
                          of WANDERLIT.
                        </span>
                      </div>
                      {fieldErrors.terms && (
                        <p className="text-xs text-[#E05252]">{fieldErrors.terms}</p>
                      )}
                    </motion.div>
                  )}

                  {displayedAuthError && (
                    <div
                      role="alert"
                      className="rounded-xl border border-[#E05252]/50 bg-[#3D101C]/70 px-3.5 py-2.5 text-xs text-[#FFD7D7]"
                    >
                      {displayedAuthError}
                    </div>
                  )}

                  <motion.div variants={inkItemVariants} className="pt-1">
                    <motion.button
                      type="submit"
                      disabled={loading || portalBurst}
                      onHoverStart={() => setIsButtonHovered(true)}
                      onHoverEnd={() => setIsButtonHovered(false)}
                      whileHover={
                        prefersReducedMotion || loading ? undefined : { scale: 1.02 }
                      }
                      whileTap={
                        prefersReducedMotion || loading ? undefined : { scale: 0.99 }
                      }
                      className="relative w-full overflow-hidden rounded-full py-3.5 px-6 font-quest text-xs font-bold uppercase tracking-[0.2em] text-[#0B0A0C] cursor-pointer disabled:opacity-85 transition-shadow duration-300"
                      style={{
                        background:
                          'linear-gradient(135deg, #F0D278 0%, #E5C158 45%, #D4AF37 100%)',
                        boxShadow: isButtonHovered
                          ? '0 0 34px rgba(229, 193, 88, 0.55), inset 0 1px 0 rgba(255, 250, 224, 0.85)'
                          : '0 0 22px rgba(229, 193, 88, 0.32), inset 0 1px 0 rgba(255, 250, 224, 0.65)',
                      }}
                    >
                      {isButtonHovered && !loading && !prefersReducedMotion && (
                        <motion.span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12"
                          style={{
                            background:
                              'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.38), transparent)',
                          }}
                          initial={{ left: '-55%' }}
                          animate={{ left: '125%' }}
                          transition={{
                            duration: 1.1,
                            repeat: Infinity,
                            ease: 'easeInOut',
                          }}
                        />
                      )}

                      <span className="relative z-10 inline-flex items-center justify-center gap-2.5">
                        <motion.span
                          animate={
                            loading && !prefersReducedMotion
                              ? { rotate: 360 }
                              : isButtonHovered && !prefersReducedMotion
                                ? { rotate: [0, 22, -14, 0], scale: [1, 1.12, 1] }
                                : { rotate: 0, scale: 1 }
                          }
                          transition={
                            loading
                              ? { duration: 1.2, repeat: Infinity, ease: 'linear' }
                              : { duration: 0.9, repeat: isButtonHovered ? Infinity : 0 }
                          }
                          className="inline-flex"
                        >
                          <Compass className="w-4 h-4" />
                        </motion.span>
                        <span>
                          {loading
                            ? 'Entering the Realm...'
                            : isSignup
                              ? requestAuthor
                                ? 'CREATE READER & REQUEST AUTHOR'
                                : 'CREATE READER ACCOUNT'
                              : activeRole === 'author'
                                ? 'SIGN IN AS AUTHOR'
                                : 'SIGN IN AS READER'}
                        </span>
                      </span>
                    </motion.button>
                  </motion.div>
                </form>

                <motion.footer
                  variants={inkItemVariants}
                  className="pt-1 text-center text-xs text-[#F5F2EB]/72"
                >
                  {isSignup ? 'Already part of the realm? ' : 'New to WANDERLIT? '}
                  <button
                    type="button"
                    onClick={() => switchMode(isSignup ? 'login' : 'signup')}
                    className="text-[#E5C158] hover:text-[#F0D278] font-medium hover:underline transition-colors cursor-pointer"
                  >
                    {isSignup ? 'Login here' : 'Create Account'}
                  </button>
                </motion.footer>
                  </motion.div>
                </motion.section>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Social provider icon-only options below the Reader / Author card */}
          {!isAdminRole && (
            <div className="relative z-10 pt-2 space-y-3">
              <div className="flex items-center gap-3 text-[10px] font-quest uppercase tracking-[0.22em] text-[#9D8EC7]/80">
                <span className="h-px flex-1 bg-[#E5C158]/20" />
                <span>Other login options</span>
                <span className="h-px flex-1 bg-[#E5C158]/20" />
              </div>
              <div className="flex items-center justify-center gap-4">
                {SOCIAL_PROVIDERS.map(({ id, label, Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleSocialClick(id)}
                    aria-label={label}
                    title={label}
                    className="w-11 h-11 rounded-full inline-flex items-center justify-center bg-[#141015]/85 border border-[#E5C158]/30 text-[#F5F2EB] hover:border-[#E5C158] hover:bg-[#3D101C]/45 hover:scale-105 shadow-[0_0_16px_rgba(0,0,0,0.45)] transition-all duration-200 cursor-pointer"
                  >
                    <Icon className="w-5 h-5" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.main>
  );
}
