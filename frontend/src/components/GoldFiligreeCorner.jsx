/** Delicate champagne-gold corner filigree accent for glassmorphic cards. */
export default function GoldFiligreeCorner({ positionClass = 'top-2.5 left-2.5', sizeClass = 'w-7 h-7' }) {
  return (
    <svg
      viewBox="0 0 44 44"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none absolute text-[#E5C158]/65 ${sizeClass} ${positionClass}`}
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
