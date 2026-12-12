import React from 'react';
import { Bell, X } from 'lucide-react';
import { GameNotification } from '../data/gameData';

interface NotificationBannerProps {
  notifications: GameNotification[];
  onDismiss: (id: string) => void;
  onOpenPhone?: () => void;
  offsetForSpeedPill?: boolean;
}

const ACCENT_CLASSES: Record<GameNotification['accent'], string> = {
  cyan: 'border-l-cyan-400 text-cyan-300',
  amber: 'border-l-amber-400 text-amber-300',
  rose: 'border-l-rose-500 text-rose-300',
  emerald: 'border-l-emerald-400 text-emerald-300',
  violet: 'border-l-violet-400 text-violet-300',
};

export const NotificationBanner: React.FC<NotificationBannerProps> = ({
  notifications,
  onDismiss,
  onOpenPhone,
  offsetForSpeedPill = false,
}) => {
  if (notifications.length === 0) return null;

  return (
    <div
      className={`fixed right-4 z-30 flex flex-col gap-2 w-80 max-w-[calc(100vw-2rem)] pointer-events-none transition-all duration-200 ${
        offsetForSpeedPill ? 'top-44' : 'top-16'
      }`}
    >
      {notifications.slice(0, 3).map((n) => {
        const accentCls = ACCENT_CLASSES[n.accent] || ACCENT_CLASSES.cyan;
        return (
          <div
            key={n.id}
            className={`pointer-events-auto rounded-lg bg-[#090e1a]/95 border border-slate-700/90 border-l-4 ${accentCls.split(' ')[0]} px-3 py-2.5 shadow-xl`}
          >
            <div className="flex items-start gap-2.5">
              <div className="w-7 h-7 rounded-md bg-slate-800/90 border border-slate-700 flex items-center justify-center shrink-0 mt-0.5">
                <Bell className={`w-3.5 h-3.5 ${accentCls.split(' ')[1]}`} />
              </div>

              <button
                type="button"
                onClick={onOpenPhone}
                className="text-left flex-1 min-w-0"
                title="Open Smartphone (P)"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={`text-[10.5px] font-mono font-bold uppercase tracking-wider truncate ${accentCls.split(' ')[1]}`}>
                    {n.sender}
                  </span>
                  <span className="text-[10px] font-mono text-slate-400 tabular-nums shrink-0">
                    {n.timestamp}
                  </span>
                </div>
                <div className="text-xs font-semibold text-white mt-0.5 leading-snug">
                  {n.title}
                </div>
                <div className="text-[11px] text-slate-300 mt-0.5 leading-snug line-clamp-2">
                  {n.body}
                </div>
              </button>

              <button
                type="button"
                onClick={() => onDismiss(n.id)}
                className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800 transition-colors shrink-0"
                aria-label="Dismiss notification"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
};
