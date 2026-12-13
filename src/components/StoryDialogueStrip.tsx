import React, { useEffect, useState } from 'react';
import { BookOpen, X } from 'lucide-react';
import { StoryBeatEntry } from '../game/alignmentSystem';

interface StoryDialogueStripProps {
  entry: StoryBeatEntry | null;
  opacity: number; // 0.35 - 0.95
  isDrivingFast?: boolean;
  onOpenBacklog?: () => void;
}

const AUTO_COLLAPSE_MS = 6500;

/**
 * Compact, auto-collapsing max-2-line story dialogue strip.
 * - Never uses heavy backdrop-blur over the WebGL canvas.
 * - Auto-collapses after 6.5s of inactivity and auto-hides while driving at speed
 *   so the road and intersections stay 100% unobstructed.
 */
export const StoryDialogueStrip: React.FC<StoryDialogueStripProps> = ({
  entry,
  opacity,
  isDrivingFast = false,
  onOpenBacklog,
}) => {
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    if (!entry) return;
    setCollapsed(false);
    const timer = window.setTimeout(() => {
      setCollapsed(true);
    }, AUTO_COLLAPSE_MS);
    return () => window.clearTimeout(timer);
  }, [entry?.id, entry?.dialogue]);

  if (!entry) return null;

  // Auto-hide full dialogue while driving at speed so the vehicle & road stay unobstructed
  if (isDrivingFast || collapsed) {
    if (!onOpenBacklog) return null;
    return (
      <div className="fixed bottom-14 right-4 z-20 pointer-events-auto">
        <button
          type="button"
          onClick={() => (collapsed && !isDrivingFast ? setCollapsed(false) : onOpenBacklog())}
          className="flex items-center gap-1.5 border border-white/20 bg-[#0c111e]/80 hover:bg-[#141d31]/95 px-2.5 py-1 text-[11px] font-medium text-slate-200 transition-colors"
          title="View Story Log [L]"
          aria-label="Open story dialogue log"
        >
          <BookOpen className="w-3 h-3 text-amber-300" />
          <span className="max-w-[120px] truncate">{entry.speaker}</span>
        </button>
      </div>
    );
  }

  const clampedOpacity = Math.max(0.55, Math.min(0.92, opacity));
  const speakerAccent =
    entry.category === 'twist'
      ? 'text-rose-300'
      : entry.category === 'morality'
        ? 'text-emerald-300'
        : entry.category === 'triage'
          ? 'text-amber-300'
          : entry.category === 'stealth'
            ? 'text-sky-300'
            : 'text-amber-200';

  return (
    <div
      className="fixed left-1/2 -translate-x-1/2 z-20 w-[min(540px,86vw)] pointer-events-none"
      style={{ bottom: '64px' }}
      aria-live="polite"
      aria-label="Compact story dialogue"
    >
      <div
        className="border border-white/18 px-3.5 py-2 shadow-[0_8px_24px_rgba(0,0,0,0.42)]"
        style={{
          backgroundColor: `rgba(11, 15, 25, ${clampedOpacity})`,
        }}
      >
        <div className="flex items-start justify-between gap-2.5">
          <div className="min-w-0 flex-1 space-y-0.5">
            <p className="text-[13px] sm:text-[13.5px] leading-snug text-white font-medium line-clamp-2">
              <span className={`font-mono text-[11px] font-bold uppercase tracking-wider mr-1.5 ${speakerAccent}`}>
                {entry.speaker}:
              </span>
              <span>{entry.dialogue}</span>
            </p>
            {entry.storyContext && (
              <p className="text-[11px] leading-tight text-slate-300/90 truncate">
                {entry.storyContext}
              </p>
            )}
          </div>

          <div className="pointer-events-auto flex items-center gap-1 shrink-0">
            {onOpenBacklog && (
              <button
                type="button"
                onClick={onOpenBacklog}
                className="p-1 bg-white/8 hover:bg-white/18 text-slate-200 transition-colors"
                title="Story Backlog [L]"
                aria-label="Open story backlog"
              >
                <BookOpen className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={() => setCollapsed(true)}
              className="p-1 bg-white/8 hover:bg-white/18 text-slate-300 transition-colors"
              title="Minimize dialogue"
              aria-label="Minimize dialogue"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
