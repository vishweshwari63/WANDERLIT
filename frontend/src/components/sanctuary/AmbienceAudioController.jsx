import { motion, useReducedMotion } from 'framer-motion';
import { AudioWaveform, Compass, Volume2, VolumeX, X } from 'lucide-react';
import GoldFiligreeCorner from '../GoldFiligreeCorner';

export default function AmbienceAudioController({
  ambienceName,
  ambienceTag,
  volume,
  isMuted,
  foleyEnabled,
  onChangeVolume,
  onToggleMuted,
  onToggleFoley,
  onSwitchScene,
  onClose,
}) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: 20 }}
      transition={{ duration: prefersReducedMotion ? 0.01 : 0.22 }}
      className="relative w-full max-w-[340px] max-h-full overflow-y-auto rounded-2xl border border-[#E5C158]/35 bg-[#141015]/96 backdrop-blur-2xl p-4 sm:p-5 space-y-4 shadow-[0_28px_72px_rgba(0,0,0,0.9)]"
    >
      <GoldFiligreeCorner positionClass="top-1.5 left-1.5" sizeClass="w-4 h-4" />
      <GoldFiligreeCorner positionClass="bottom-1.5 right-1.5 rotate-180" sizeClass="w-4 h-4" />

      <div className="flex items-center justify-between border-b border-[#E5C158]/18 pb-2.5">
        <div className="flex items-center gap-2">
          <AudioWaveform className="w-4 h-4 text-[#E5C158]" />
          <h2 className="font-display text-lg font-semibold text-[#F5EFE2]">
            Acoustic Sanctuary
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close audio controls"
          className="h-7 w-7 rounded-full border border-[#E5C158]/25 inline-flex items-center justify-center text-[#E5C158] hover:border-[#E5C158] cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="rounded-xl border border-[#E5C158]/22 bg-[#0B0A0C]/75 p-3 space-y-2.5">
        <div className="flex items-center justify-between">
          <div>
            <div className="font-display text-base font-semibold text-[#F5EFE2]">
              {ambienceName}
            </div>
            <div className="font-quest text-[9px] uppercase tracking-[0.2em] text-[#9D8EC7]">
              {ambienceTag}
            </div>
          </div>
          <button
            type="button"
            onClick={onToggleMuted}
            className={`h-9 w-9 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
              isMuted
                ? 'border-[#9D8EC7]/40 bg-[#0B0A0C] text-[#9D8EC7]'
                : 'border-[#E5C158] bg-[#E5C158]/20 text-[#E5C158]'
            }`}
            title={isMuted ? 'Unmute Ambience' : 'Mute Ambience'}
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between font-quest text-[10px] uppercase tracking-wider text-[#9D8EC7]">
            <span>Soundscape Level</span>
            <span className="text-[#E5C158]">{isMuted ? 'Muted' : `${volume}%`}</span>
          </div>
          <input
            type="range"
            min={5}
            max={100}
            value={volume}
            onChange={(e) => onChangeVolume(Number(e.target.value))}
            aria-label="Ambient soundscape volume"
            className="w-full accent-[#E5C158] cursor-pointer"
          />
        </div>
      </div>

      {/* Tactile Foley Effects Toggle */}
      <button
        type="button"
        onClick={onToggleFoley}
        className={`w-full rounded-xl border p-3 flex items-center justify-between text-left transition-all cursor-pointer ${
          foleyEnabled
            ? 'border-[#E5C158]/55 bg-[#3D101C]/40 text-[#F5EFE2]'
            : 'border-[#9D8EC7]/28 bg-[#0B0A0C]/65 text-[#9D8EC7]'
        }`}
      >
        <div>
          <div className="font-quest text-[11px] uppercase tracking-wider font-semibold">
            Tactile Foley Effects
          </div>
          <div className="text-[11px] opacity-80">
            Page flips, paper tears, ink &amp; silk
          </div>
        </div>
        <span
          className={`rounded-full px-2.5 py-0.5 font-quest text-[9px] uppercase tracking-wider ${
            foleyEnabled
              ? 'bg-[#E5C158] text-[#0B0A0C] font-bold'
              : 'border border-[#9D8EC7]/40 text-[#9D8EC7]'
          }`}
        >
          {foleyEnabled ? 'On' : 'Off'}
        </span>
      </button>

      <button
        type="button"
        onClick={onSwitchScene}
        className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[#E5C158]/35 bg-[#0B0A0C]/75 py-2 font-quest text-[10px] uppercase tracking-wider text-[#E5C158] hover:border-[#E5C158] cursor-pointer"
      >
        <Compass className="w-3.5 h-3.5" />
        <span>Change Ambience Scene</span>
      </button>
    </motion.div>
  );
}
