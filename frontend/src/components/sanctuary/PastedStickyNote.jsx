import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Check, Edit3, GripHorizontal, MoreHorizontal, RefreshCw, Trash2 } from 'lucide-react';
import { STICKY_FONT_STYLES, STICKY_NOTE_COLORS } from './sanctuaryConstants';

/**
 * Draggable torn-edge sticky note pinned anywhere across the sanctuary desk.
 * Supports Edit inline, Replace with a fresh color/sheet style, and Delete.
 */
export default function PastedStickyNote({
  note,
  dragConstraintsRef,
  onUpdatePosition,
  onEditNote,
  onReplaceNote,
  onDeleteNote,
}) {
  const prefersReducedMotion = useReducedMotion();
  const [menuOpen, setMenuOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [draftText, setDraftText] = useState(note.content || '');

  const colorMeta =
    STICKY_NOTE_COLORS.find((c) => c.id === note.pageColor) || STICKY_NOTE_COLORS[0];
  const fontMeta =
    STICKY_FONT_STYLES.find((f) => f.id === note.fontStyle) || STICKY_FONT_STYLES[0];

  const handleSaveEdit = () => {
    const trimmed = draftText.trim();
    if (trimmed) {
      onEditNote(note.id, trimmed);
    }
    setEditing(false);
    setMenuOpen(false);
  };

  const handleDragEnd = (_event, info) => {
    const host = dragConstraintsRef?.current;
    if (!host) return;
    const rect = host.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nextX = Math.max(4, Math.min(82, (note.posX ?? 72) + (info.offset.x / rect.width) * 100));
    const nextY = Math.max(8, Math.min(76, (note.posY ?? 24) + (info.offset.y / rect.height) * 100));
    onUpdatePosition(note.id, nextX, nextY);
  };

  return (
    <motion.div
      drag={!editing}
      dragConstraints={dragConstraintsRef}
      dragMomentum={false}
      onDragEnd={handleDragEnd}
      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.85, y: -16 }}
      animate={{ opacity: 1, scale: 1, y: 0, rotate: (note.id % 3) - 1 }}
      exit={
        prefersReducedMotion
          ? { opacity: 0 }
          : { opacity: 0, scale: 0.65, rotate: -14, y: 24 }
      }
      whileDrag={prefersReducedMotion ? undefined : { scale: 1.05, rotate: -2.2, zIndex: 60 }}
      transition={{ type: 'spring', stiffness: 280, damping: 24 }}
      style={{
        left: `${Math.max(4, Math.min(82, note.posX ?? 72))}%`,
        top: `${Math.max(8, Math.min(76, note.posY ?? 24))}%`,
        background: colorMeta.bg,
        borderColor: colorMeta.border,
      }}
      className="fixed z-35 w-52 sm:w-56 rounded-b-xl border shadow-[0_18px_36px_rgba(0,0,0,0.52)] select-none"
    >
      {/* Realistic Torn-Paper Top Edge */}
      <div
        aria-hidden="true"
        className="h-2.5 w-full -mt-2"
        style={{
          background: colorMeta.solid,
          clipPath:
            'polygon(0 100%, 4% 25%, 9% 95%, 14% 20%, 20% 90%, 26% 18%, 32% 88%, 38% 22%, 44% 92%, 50% 15%, 56% 90%, 62% 28%, 68% 95%, 74% 18%, 80% 90%, 86% 24%, 92% 92%, 96% 20%, 100% 100%)',
        }}
      />

      {/* Top Drag Grip & ••• Menu */}
      <div
        className="flex items-center justify-between px-2.5 py-1.5 border-b border-dashed"
        style={{ borderColor: `${colorMeta.border}66`, color: note.textColor || '#241913' }}
      >
        <div className="flex items-center gap-1 opacity-65 cursor-grab active:cursor-grabbing">
          <GripHorizontal className="w-3.5 h-3.5" />
          <span className="font-quest text-[9px] uppercase tracking-wider">
            p.{note.pageNumber}
          </span>
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setMenuOpen((prev) => !prev);
            }}
            aria-label="Sticky note options"
            className="h-5 w-6 rounded hover:bg-black/10 inline-flex items-center justify-center cursor-pointer"
          >
            <MoreHorizontal className="w-3.5 h-3.5" />
          </button>

          {menuOpen && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="absolute right-0 top-6 w-32 rounded-xl border border-[#E5C158]/40 bg-[#141015]/96 text-[#F5EFE2] py-1 shadow-2xl z-50"
            >
              <button
                type="button"
                onClick={() => {
                  setDraftText(note.content || '');
                  setEditing(true);
                  setMenuOpen(false);
                }}
                className="w-full px-3 py-1.5 text-left text-xs flex items-center gap-2 hover:bg-[#3D101C]/60 cursor-pointer"
              >
                <Edit3 className="w-3 h-3 text-[#E5C158]" />
                <span>Edit</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onReplaceNote(note);
                  setMenuOpen(false);
                }}
                className="w-full px-3 py-1.5 text-left text-xs flex items-center gap-2 hover:bg-[#3D101C]/60 cursor-pointer"
              >
                <RefreshCw className="w-3 h-3 text-[#9D8EC7]" />
                <span>Replace</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onDeleteNote(note.id);
                }}
                className="w-full px-3 py-1.5 text-left text-xs flex items-center gap-2 text-rose-300 hover:bg-rose-950/50 cursor-pointer"
              >
                <Trash2 className="w-3 h-3" />
                <span>Delete</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Note Body / Inline Edit */}
      <div className="px-3 py-2.5">
        {editing ? (
          <div className="space-y-2">
            <textarea
              rows={3}
              value={draftText}
              onChange={(e) => setDraftText(e.target.value)}
              className={`w-full rounded bg-white/45 p-1.5 resize-none focus:outline-none ${fontMeta.className}`}
              style={{
                color: note.textColor || '#241913',
                fontSize: `${note.fontSize || 15}px`,
              }}
            />
            <div className="flex justify-end gap-1.5">
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="rounded px-2 py-0.5 text-[10px] font-quest uppercase bg-black/10 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveEdit}
                className="rounded px-2 py-0.5 text-[10px] font-quest uppercase bg-[#3D101C] text-[#F5EFE2] inline-flex items-center gap-1 cursor-pointer"
              >
                <Check className="w-2.5 h-2.5" />
                Save
              </button>
            </div>
          </div>
        ) : (
          <p
            className={`leading-snug whitespace-pre-wrap break-words ${fontMeta.className}`}
            style={{
              color: note.textColor || '#241913',
              fontSize: `${note.fontSize || 15}px`,
            }}
          >
            {note.content}
          </p>
        )}
      </div>
    </motion.div>
  );
}
