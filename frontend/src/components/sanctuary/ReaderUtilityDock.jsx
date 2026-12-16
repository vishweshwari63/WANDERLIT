import { motion, useReducedMotion } from 'framer-motion';
import { Bookmark, ListTree, StickyNote, Volume2, VolumeX } from 'lucide-react';

export default function ReaderUtilityDock({
  activePanel,
  onSelectPanel,
  hasBookmark = false,
  bookmarkPage = null,
  stickyNotesCount = 0,
  isSoundMuted = false,
  isClosed = false,
  onCloseBookToggle,
}) {
  const prefersReducedMotion = useReducedMotion();

  const items = [
    {
      id: 'bookmark',
      label: 'Bookmark',
      icon: Bookmark,
      badge: hasBookmark ? `p.${bookmarkPage}` : null,
    },
    {
      id: 'toc',
      label: 'Contents',
      icon: ListTree,
      badge: null,
    },
    {
      id: 'sound',
      label: 'Sound',
      icon: isSoundMuted ? VolumeX : Volume2,
      badge: isSoundMuted ? 'Off' : 'Live',
    },
    {
      id: 'notes',
      label: 'Notes',
      icon: StickyNote,
      badge: stickyNotesCount > 0 ? String(stickyNotesCount) : null,
    },
  ];

  return (
    <aside
      aria-label="Reader utility dock"
      className="relative z-25 flex lg:flex-col items-center gap-2.5 shrink-0"
    >
      <div className="rounded-2xl border border-[#E5C158]/32 bg-[#141015]/88 backdrop-blur-xl p-2 shadow-[0_22px_45px_rgba(0,0,0,0.78),inset_0_1px_0_rgba(229,193,88,0.18)] flex lg:flex-col items-center gap-2">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activePanel === item.id;
          return (
            <motion.button
              key={item.id}
              type="button"
              onClick={() => onSelectPanel(isActive ? null : item.id)}
              whileHover={prefersReducedMotion ? undefined : { scale: 1.06, x: -2 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.94 }}
              title={item.label}
              className={`relative w-12 py-2.5 rounded-xl border flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                isActive
                  ? 'border-[#E5C158] bg-[#3D101C]/75 text-[#E5C158] shadow-[0_0_20px_rgba(229,193,88,0.35)]'
                  : 'border-[#E5C158]/22 bg-[#0B0A0C]/75 text-[#F5EFE2]/82 hover:border-[#E5C158]/65 hover:text-[#E5C158]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="font-quest text-[8px] uppercase tracking-wider leading-none">
                {item.label}
              </span>
              {item.badge && (
                <span className="absolute -top-1.5 -right-1.5 rounded-full bg-[#E5C158] px-1.5 py-[1px] font-quest text-[8px] font-bold text-[#0B0A0C] shadow">
                  {item.badge}
                </span>
              )}
            </motion.button>
          );
        })}

        <div className="hidden lg:block w-8 h-px bg-[#E5C158]/22 my-0.5" />

        <button
          type="button"
          onClick={onCloseBookToggle}
          className={`w-12 py-2 rounded-xl border font-quest text-[8px] uppercase tracking-wider transition-all cursor-pointer ${
            isClosed
              ? 'border-[#E5C158] bg-[#E5C158] text-[#0B0A0C] font-bold'
              : 'border-[#9D8EC7]/35 bg-[#0B0A0C]/75 text-[#D2C7F2] hover:border-[#E5C158]/65 hover:text-[#E5C158]'
          }`}
          title={isClosed ? 'Open Hardcover' : 'Close Book on Desk'}
        >
          {isClosed ? 'Open' : 'Close'}
        </button>
      </div>
    </aside>
  );
}
