import React from 'react';
import { CheckCircle2, ArrowRight } from 'lucide-react';

export interface MissionToastPayload {
  id: string;
  completedCode: string;
  completedTitle: string;
  rewardSummary: string;
  nextAction: string;
  nextLocation: string;
}

export const MissionCompleteToast: React.FC<{
  toast: MissionToastPayload | null;
}> = ({ toast }) => {
  if (!toast) return null;

  return (
    <div
      className="pointer-events-none fixed top-20 left-1/2 z-40 -translate-x-1/2 animate-[fadeIn_0.25s_ease-out]"
      role="status"
      aria-live="polite"
    >
      <div className="min-w-[320px] max-w-[460px] rounded-2xl border border-emerald-400/40 bg-slate-950/75 px-5 py-3.5 shadow-[0_18px_50px_rgba(0,0,0,0.65)] backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-emerald-400/45 bg-emerald-500/20 text-emerald-300">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-emerald-300">
                Mission {toast.completedCode} Complete
              </span>
              <span className="text-[11px] font-bold text-amber-300">{toast.rewardSummary}</span>
            </div>
            <div className="truncate text-sm font-extrabold text-white">{toast.completedTitle}</div>
            <div className="mt-1 flex items-center gap-1.5 text-[11px] text-cyan-200/95">
              <ArrowRight className="h-3.5 w-3.5 shrink-0 text-cyan-300" />
              <span className="truncate">
                NEXT: <strong>{toast.nextAction}</strong> → {toast.nextLocation}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
