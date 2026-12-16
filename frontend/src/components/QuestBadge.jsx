import { Sparkles } from 'lucide-react';

export default function QuestBadge({ label }) {
  return (
    <div className="inline-flex items-center gap-2.5 rounded-full px-4 py-1.5 text-[11px] sm:text-xs font-quest uppercase tracking-[0.22em] text-[#E5C158] glass-pill">
      <Sparkles className="w-3.5 h-3.5 text-[#E5C158]" />
      <span>{label}</span>
    </div>
  );
}
