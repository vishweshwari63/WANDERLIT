import { Link, Navigate, useLocation } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/useAuth';
import SparkleBackground from './SparkleBackground';

export default function ProtectedRoute({ children, allowedRoles = null }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <main className="relative min-h-screen flex items-center justify-center bg-[#0B0A0C] text-[#E5C158]">
        <SparkleBackground />
        <div className="relative z-10 glass-panel rounded-2xl px-8 py-6 text-center space-y-2">
          <div className="mx-auto h-6 w-6 rounded-full border-2 border-[#E5C158] border-t-transparent animate-spin" />
          <p className="font-quest text-xs uppercase tracking-[0.2em]">
            Verifying Sanctuary Session...
          </p>
        </div>
      </main>
    );
  }

  if (!user || !user.authenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (allowedRoles && allowedRoles.length > 0) {
    const userRoles = user.roles || [];
    const authorized = allowedRoles.some((r) => userRoles.includes(r));
    if (!authorized) {
      return (
        <main className="relative min-h-screen flex items-center justify-center bg-[#0B0A0C] text-[#F5F2EB] px-4">
          <SparkleBackground />
          <div className="relative z-10 glass-panel rounded-3xl max-w-md w-full p-8 text-center space-y-5">
            <ShieldAlert className="w-10 h-10 text-[#E5C158] mx-auto" />
            <h1 className="font-display text-3xl font-semibold text-[#E5C158]">
              Sanctuary Access Restricted
            </h1>
            <p className="text-sm text-[#F5F2EB]/75">
              Your current role does not grant access to this realm.
            </p>
            <Link
              to="/dashboard"
              className="inline-flex items-center justify-center rounded-full px-6 py-3 text-xs font-quest font-semibold uppercase tracking-[0.18em] gold-glow-btn"
            >
              Return to Dashboard
            </Link>
          </div>
        </main>
      );
    }
  }

  return children;
}
