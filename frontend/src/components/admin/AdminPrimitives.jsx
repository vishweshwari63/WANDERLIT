import { motion, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';
import GoldFiligreeCorner from '../GoldFiligreeCorner';

export function GoldFiligreeCorners({ sizeClass = 'w-6 h-6' }) {
  return (
    <>
      <GoldFiligreeCorner positionClass="top-2 left-2" sizeClass={sizeClass} />
      <GoldFiligreeCorner positionClass="top-2 right-2 rotate-90" sizeClass={sizeClass} />
      <GoldFiligreeCorner positionClass="bottom-2 right-2 rotate-180" sizeClass={sizeClass} />
      <GoldFiligreeCorner positionClass="bottom-2 left-2 -rotate-90" sizeClass={sizeClass} />
    </>
  );
}

export function AdminKpiCard({
  label,
  value,
  sublabel,
  icon: Icon,
  sparkline = [32, 46, 41, 58, 54, 72, 69, 86],
  accent = '#E5C158',
}) {
  const max = Math.max(...sparkline, 1);
  const min = Math.min(...sparkline, 0);
  const range = Math.max(max - min, 1);
  const points = sparkline
    .map((v, idx) => {
      const x = (idx / Math.max(sparkline.length - 1, 1)) * 100;
      const y = 26 - ((v - min) / range) * 20;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <div
      className="relative rounded-2xl border border-[#E5C158]/28 bg-[#141015]/80 backdrop-blur-xl p-4 sm:p-5 overflow-hidden transition-colors hover:border-[#E5C158]/50"
      style={{
        boxShadow: '0 14px 36px rgba(0,0,0,0.45)',
      }}
    >
      <GoldFiligreeCorner positionClass="top-1.5 right-1.5 rotate-90" sizeClass="w-4 h-4" />

      <div className="flex items-start justify-between gap-2">
        <div className="space-y-1">
          <span className="font-quest text-[10px] uppercase tracking-[0.2em] text-[#9D8EC7]">
            {label}
          </span>
          <div className="font-quest text-2xl sm:text-3xl font-bold text-[#F5F2EB] tracking-tight">
            {value}
          </div>
          {sublabel && <div className="text-[11px] text-[#E5C158]/85">{sublabel}</div>}
        </div>
        {Icon && (
          <span className="h-9 w-9 rounded-xl border border-[#E5C158]/30 bg-[#3D101C]/45 flex items-center justify-center text-[#E5C158] shrink-0">
            <Icon className="w-4 h-4" />
          </span>
        )}
      </div>

      {/* Sparkline */}
      <svg viewBox="0 0 100 30" className="mt-3 h-7 w-full overflow-visible" aria-hidden="true">
        <polyline
          fill="none"
          stroke={accent}
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={points}
          opacity="0.85"
        />
      </svg>
    </div>
  );
}

const PILL_STYLES = {
  VERIFIED: 'bg-emerald-950/55 border-emerald-400/45 text-emerald-200',
  ACTIVE: 'bg-[#E5C158]/15 border-[#E5C158]/45 text-[#F2D675]',
  SUSPENDED: 'bg-[#3D101C]/80 border-[#E05252]/55 text-[#FFB4B4]',
  APPROVED: 'bg-emerald-950/55 border-emerald-400/45 text-emerald-200',
  PENDING_REVIEW: 'bg-[#E5C158]/15 border-[#E5C158]/45 text-[#F2D675]',
  UNDER_INSPECTION: 'bg-[#9D8EC7]/18 border-[#9D8EC7]/45 text-[#D2C7F2]',
  REVIEW_DELAYED: 'bg-amber-950/60 border-amber-400/45 text-amber-200',
  REJECTED: 'bg-[#3D101C]/80 border-[#E05252]/55 text-[#FFB4B4]',
  FLAGGED: 'bg-[#3D101C]/85 border-[#E05252]/65 text-[#FFB4B4]',
  REMOVED: 'bg-[#1F1A22] border-[#9D8EC7]/30 text-[#9D8EC7]',
  PAID: 'bg-emerald-950/55 border-emerald-400/45 text-emerald-200',
  PENDING: 'bg-amber-950/60 border-amber-400/45 text-amber-200',
  REFUNDED: 'bg-[#3D101C]/75 border-[#E05252]/50 text-[#FFB4B4]',
  DISPATCHED: 'bg-[#9D8EC7]/18 border-[#9D8EC7]/45 text-[#D2C7F2]',
  DELIVERED: 'bg-emerald-950/55 border-emerald-400/45 text-emerald-200',
  DIGITAL_READY: 'bg-[#E5C158]/15 border-[#E5C158]/45 text-[#F2D675]',
  PENDING_DISPATCH: 'bg-amber-950/60 border-amber-400/45 text-amber-200',
  CANCELLED: 'bg-[#1F1A22] border-[#9D8EC7]/30 text-[#9D8EC7]',
  UNDER_REVIEW: 'bg-[#3D101C]/75 border-[#E05252]/55 text-[#FFB4B4]',
  INVESTIGATING: 'bg-amber-950/60 border-amber-400/45 text-amber-200',
  RESOLVED_CLOSED: 'bg-emerald-950/55 border-emerald-400/45 text-emerald-200',
  UPHELD: 'bg-[#E5C158]/18 border-[#E5C158]/50 text-[#F2D675]',
};

export function StatusPill({ value, label }) {
  const key = String(value || '').toUpperCase();
  const display =
    label ||
    key
      .replaceAll('_', ' ')
      .toLowerCase()
      .replace(/\b\w/g, (c) => c.toUpperCase());
  const cls =
    PILL_STYLES[key] || 'bg-[#1E1A22] border-[#E5C158]/28 text-[#F5F2EB]/85';

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-quest text-[10px] uppercase tracking-wider whitespace-nowrap ${cls}`}
    >
      {display}
    </span>
  );
}

export function AdminToggle({ checked, onChange, label, description }) {
  const prefersReducedMotion = useReducedMotion();
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl border border-[#E5C158]/20 bg-[#0B0A0C]/65 px-3.5 py-2.5">
      <div className="min-w-0">
        <div className="text-xs font-semibold text-[#F5F2EB]">{label}</div>
        {description && <div className="text-[11px] text-[#9D8EC7] mt-0.5">{description}</div>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full border transition-colors cursor-pointer ${
          checked
            ? 'bg-[#E5C158] border-[#F2D675]'
            : 'bg-[#1C1620] border-[#E5C158]/35'
        }`}
      >
        <motion.span
          layout
          transition={
            prefersReducedMotion
              ? { duration: 0.01 }
              : { type: 'spring', stiffness: 450, damping: 28 }
          }
          className={`block h-4 w-4 rounded-full shadow-md ${
            checked ? 'ml-6 bg-[#0B0A0C]' : 'ml-1 bg-[#E5C158]'
          }`}
        />
      </button>
    </div>
  );
}

export function AdminModal({ title, subtitle, onClose, maxWidth = 'max-w-lg', children }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0A0C]/80 backdrop-blur-md p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 8 }}
        onClick={(e) => e.stopPropagation()}
        className={`relative w-full ${maxWidth} rounded-3xl border border-[#E5C158]/40 bg-[#141015]/95 p-6 sm:p-7 text-[#F5F2EB] shadow-[0_30px_80px_rgba(0,0,0,0.85)] space-y-5 max-h-[90vh] overflow-y-auto`}
      >
        <GoldFiligreeCorners sizeClass="w-5 h-5" />
        <div className="relative z-10 flex items-start justify-between gap-4">
          <div>
            {subtitle && (
              <span className="font-quest text-[10px] uppercase tracking-[0.22em] text-[#E5C158]">
                {subtitle}
              </span>
            )}
            <h3 className="font-display text-2xl sm:text-3xl font-semibold mt-0.5">{title}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="h-8 w-8 rounded-full border border-[#E5C158]/30 inline-flex items-center justify-center text-[#E5C158] hover:bg-[#3D101C]/45 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="relative z-10">{children}</div>
      </motion.div>
    </div>
  );
}
