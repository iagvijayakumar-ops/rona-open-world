import React from 'react';
import { BookOpen } from 'lucide-react';
import { StoryBeatEntry } from '../game/alignmentSystem';

interface StoryDialogueStripProps {
  entry: StoryBeatEntry | null;
  opacity: number; // 0.35 - 0.95 (default 0.72 for >=4.5:1 contrast)
  onOpenBacklog?: () => void;
}

export const StoryDialogueStrip: React.FC<StoryDialogueStripProps> = ({
  entry,
  opacity,
  onOpenBacklog,
}) => {
  if (!entry) return null;

  const clampedOpacity = Math.max(0.35, Math.min(0.95, opacity));
  const speakerAccent =
    entry.category === 'twist'
      ? 'text-rose-300'
      : entry.category === 'morality'
        ? 'text-emerald-300'
        : entry.category === 'triage'
          ? 'text-amber-300'
          : entry.category === 'stealth'
            ? 'text-sky-300'
            : 'text-cyan-300';

  return (
    <div
      className="fixed left-1/2 -translate-x-1/2 z-20 w-[min(860px,90vw)] pointer-events-none"
      style={{ bottom: '9.5%' }}
      aria-live="polite"
      aria-label="Live story and dialogue strip"
    >
      <div
        className="rounded-2xl border border-white/25 px-5 py-3 shadow-[0_12px_36px_rgba(0,0,0,0.45)] transition-all duration-200"
        style={{
          backgroundColor: `rgba(10, 14, 24, ${clampedOpacity})`,
          backdropFilter: 'blur(20px) saturate(180%)',
          WebkitBackdropFilter: 'blur(20px) saturate(180%)',
        }}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1 min-w-0">
            {/* Line 1: Spoken Dialogue with Speaker Label (18px accessible standard) */}
            <p className="text-[16px] sm:text-[18px] leading-snug text-white font-medium tracking-[0.005em]">
              <span className={`font-mono text-xs sm:text-[13px] font-bold uppercase tracking-wider mr-2 ${speakerAccent}`}>
                {entry.speaker}:
              </span>
              <span>{entry.dialogue}</span>
            </p>
            {/* Line 2: Bracketed Real-Time Story Context */}
            <p className="text-[13px] sm:text-[14px] leading-snug text-amber-100/95 font-medium">
              {entry.storyContext}
            </p>
          </div>

          {onOpenBacklog && (
            <button
              type="button"
              onClick={onOpenBacklog}
              className="pointer-events-auto shrink-0 p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white/80 hover:text-white transition-colors"
              title="Open Story & Ledger Backlog [L]"
              aria-label="Open story backlog"
            >
              <BookOpen className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
