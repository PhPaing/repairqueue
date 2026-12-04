import { useState } from 'react';
import { MessageCircle, X } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { formatTimeAgo } from '@/lib/queue';

const DISMISSED_KEY = 'repairqueue-dismissed-notifs';

function loadDismissed(): string[] {
  try {
    const raw = localStorage.getItem(DISMISSED_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function LineNotificationToast() {
  const { notifications, myTickets, isAdmin, t, lang } = useApp();
  // Dismissing only hides the banner. The notification stays in the admin history list.
  const [dismissed, setDismissed] = useState<string[]>(loadDismissed);
  // While a confirm card is on screen, park the banner at the top so the buttons stay tappable.
  const confirmVisible = !isAdmin && myTickets.some((tk) => tk.status === 'waiting_confirm');
  const visible = notifications.filter((n) => !dismissed.includes(n.id));
  const [first, ...rest] = visible;

  const dismiss = (ids: string[]) => {
    const next = [...dismissed, ...ids].slice(-200);
    setDismissed(next);
    try {
      localStorage.setItem(DISMISSED_KEY, JSON.stringify(next));
    } catch {
      /* storage unavailable: dismissal lasts until reload */
    }
  };

  if (!first) return null;

  return (
    <div className={`fixed left-1/2 z-[5] w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 px-2 ${confirmVisible ? 'top-[116px] sm:top-[76px]' : 'bottom-4'}`}>
      <div
        role="status"
        onClick={() => dismiss([first.id])}
        className="animate-slide-up cursor-pointer rounded-2xl border border-accent-200 bg-white p-3 shadow-lg"
      >
        <div className="flex items-start gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent-500 text-white">
            <MessageCircle size={18} fill="white" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-accent-600">
                {t('lineBot')}
              </span>
              <span className="flex items-center gap-1.5">
                <span className="text-[10px] text-neutral-400">
                  {formatTimeAgo(first.timestamp, lang)}
                </span>
                <button
                  type="button"
                  aria-label={t('close')}
                  onClick={(e) => { e.stopPropagation(); dismiss([first.id]); }}
                  className="flex h-6 w-6 items-center justify-center rounded-full text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700"
                >
                  <X size={14} />
                </button>
              </span>
            </div>
            <p className={`mt-0.5 text-sm leading-snug text-neutral-700 ${lang === 'th' ? 'font-thai' : ''}`}>
              {first.message}
            </p>
            <p className="mt-1 text-[11px] font-medium text-accent-500">
              {t('lineSent', { room: first.room })}
            </p>
          </div>
        </div>
      </div>
      {rest.length > 0 && (
        <p className="mt-1.5 text-center text-[10px] text-neutral-400">
          +{rest.length} more
        </p>
      )}
    </div>
  );
}

export function NotificationList() {
  const { notifications, t, lang } = useApp();

  if (notifications.length === 0) return null;

  return (
    <div className="space-y-2">
      {notifications.slice(0, 5).map((n) => (
        <div
          key={n.id}
          className="flex items-start gap-2.5 rounded-xl border border-accent-100 bg-accent-50 p-2.5"
        >
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent-500 text-white">
            <MessageCircle size={14} fill="white" />
          </div>
          <div className="min-w-0 flex-1">
            <p className={`text-xs leading-snug text-neutral-700 ${lang === 'th' ? 'font-thai' : ''}`}>
              {n.message}
            </p>
            <p className="mt-0.5 text-[10px] text-neutral-400">
              {t('lineSent', { room: n.room })} • {formatTimeAgo(n.timestamp, lang)}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
