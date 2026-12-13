import React from 'react';
import { AlertTriangle, Bell, ShieldAlert, Sparkles, X } from 'lucide-react';
import { GameNotification } from '../data/gameData';

interface NotificationBannerProps {
  notifications: GameNotification[];
  onDismiss: (id: string) => void;
  onOpenPhone?: () => void;
  offsetForSpeedPill?: boolean;
}

const ACCENT_THEME: Record<
  GameNotification['accent'],
  { bg: string; badge: string; text: string }
> = {
  cyan: { bg: 'bg-[#161129]', badge: 'bg-[#2ce8f5] text-[#09070f]', text: 'text-[#2ce8f5]' },
  amber: { bg: 'bg-[#161129]', badge: 'bg-[#ffd23f] text-[#09070f]', text: 'text-[#ffd23f]' },
  rose: { bg: 'bg-[#210d1b]', badge: 'bg-[#ff3b5c] text-white', text: 'text-[#ff7590]' },
  emerald: { bg: 'bg-[#111f1b]', badge: 'bg-[#39ff88] text-[#09070f]', text: 'text-[#39ff88]' },
  violet: { bg: 'bg-[#1b122e]', badge: 'bg-[#ff4fd8] text-[#09070f]', text: 'text-[#ff7be5]' },
};

/**
 * Single-Queue Priority Notification System:
 * Displays ONLY ONE crisp retro notification banner at a time (never stacks multiple banners).
 */
export const NotificationBanner: React.FC<NotificationBannerProps> = ({
  notifications,
  onDismiss,
  onOpenPhone,
  offsetForSpeedPill = false,
}) => {
  if (notifications.length === 0) return null;

  // Prioritize urgent alerts (rose/amber) first, otherwise latest queued notification
  const active =
    notifications.find((n) => n.accent === 'rose') ??
    notifications[0];
  const queuedCount = Math.max(0, notifications.length - 1);
  const theme = ACCENT_THEME[active.accent] ?? ACCENT_THEME.cyan;

  const renderIcon = () => {
    if (active.accent === 'rose') return <ShieldAlert className="w-3.5 h-3.5" />;
    if (active.accent === 'amber') return <AlertTriangle className="w-3.5 h-3.5" />;
    if (active.accent === 'emerald') return <Sparkles className="w-3.5 h-3.5" />;
    return <Bell className="w-3.5 h-3.5" />;
  };

  return (
    <div
      className={`fixed right-4 z-30 w-72 max-w-[calc(100vw-2rem)] pointer-events-none transition-all duration-150 ${
        offsetForSpeedPill ? 'top-36' : 'top-16'
      }`}
      role="status"
      aria-live="polite"
    >
      <div
        className={`pointer-events-auto border-2 border-[#09070f] ${theme.bg} px-2.5 py-2 shadow-[4px_4px_0_#09070f]`}
      >
        <div className="flex items-start gap-2">
          <div
            className={`w-6 h-6 border-2 border-[#09070f] flex items-center justify-center shrink-0 mt-0.5 ${theme.badge}`}
          >
            {renderIcon()}
          </div>

          <button
            type="button"
            onClick={onOpenPhone}
            className="text-left flex-1 min-w-0"
            title="Open Smartphone (P)"
          >
            <div className="flex items-center justify-between gap-1.5">
              <span className={`text-[10px] font-bold uppercase tracking-wider truncate ${theme.text}`}>
                {active.sender}
              </span>
              {queuedCount > 0 && (
                <span className="border border-[#09070f] bg-[#ffd23f] px-1 text-[9px] font-bold text-[#09070f] shrink-0">
                  +{queuedCount}
                </span>
              )}
            </div>
            <div className="text-[11.5px] font-bold text-[#f7f4ff] leading-tight truncate mt-0.5 uppercase">
              {active.title}
            </div>
            <div className="text-[10.5px] text-[#d8d1ec] leading-snug line-clamp-1 mt-0.5">
              {active.body}
            </div>
          </button>

          <button
            type="button"
            onClick={() => onDismiss(active.id)}
            className="p-0.5 border border-[#09070f] bg-[#241c42] text-[#f7f4ff] hover:bg-[#ff3b5c] shrink-0"
            aria-label="Dismiss notification"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  );
};
