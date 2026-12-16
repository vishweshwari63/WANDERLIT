import logo from '../assets/logo.png';

/** Renders the circular WANDERLIT crest from logo.png with consistent framing. */
export default function BrandLogo({ className = 'h-12 w-12', glow = false }) {
  return (
    <span className="relative inline-flex items-center justify-center">
      {glow && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-full bg-[#E5C158]/25 blur-xl scale-125"
        />
      )}
      <span
        className={`relative block overflow-hidden rounded-full shadow-[0_0_16px_rgba(229,193,88,0.2)] ${className}`}
      >
        <img
          src={logo}
          alt="WANDERLIT — Get Lost Beyond Reality"
          className="h-full w-full object-cover object-center"
          style={{ transform: 'translate(1.1%, 1.4%) scale(1.27)' }}
        />
      </span>
    </span>
  );
}
