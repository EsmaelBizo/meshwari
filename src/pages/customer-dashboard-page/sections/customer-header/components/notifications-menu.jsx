import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Bell, CheckCheck, Clock, ShieldCheck, Sparkles } from 'lucide-react';

function NotificationIcon({ category }) {
  if (category === 'proof') {
    return <ShieldCheck className="h-4 w-4 text-[var(--color-primary-text)]" aria-hidden="true" />;
  }
  if (category === 'availability') {
    return <Sparkles className="h-4 w-4 text-[var(--color-primary-text)]" aria-hidden="true" />;
  }
  return <Clock className="h-4 w-4 text-[var(--color-primary-text)]" aria-hidden="true" />;
}

export function NotificationsMenu({
  notifications,
  isOpen,
  onToggle,
  onClose,
  onMarkAllRead,
  onMarkRead,
}) {
  const { t } = useTranslation(['dashboard', 'common']);
  const containerRef = useRef(null);
  const unreadCount = notifications.filter((item) => item.unread).length;

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        onClose();
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={onToggle}
        aria-label={
          unreadCount > 0
            ? t('customerDashboard.header.notifications.buttonAriaUnread', {
                count: unreadCount,
              })
            : t('customerDashboard.header.notifications.buttonAriaEmpty')
        }
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        className="relative inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-primary)] transition-colors hover:border-[var(--color-primary-border)] hover:bg-[var(--color-background-secondary)] hover:text-[var(--color-primary-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] focus-visible:ring-offset-2 cursor-pointer"
      >
        <Bell className="h-[18px] w-[18px]" aria-hidden="true" />
        {unreadCount > 0 && (
          <span className="absolute -end-0.5 -top-0.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[var(--color-primary)] px-1 text-[11px] font-bold leading-none text-white ring-2 ring-[var(--color-surface)]">
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div
          role="dialog"
          aria-label={t('customerDashboard.header.notifications.dialogAria')}
          className="absolute end-0 top-[calc(100%+10px)] z-50 w-[min(92vw,340px)] rounded-2xl border border-[var(--color-border)]/80 bg-[var(--color-surface)] p-3 shadow-[var(--shadow-lg)]"
        >
          <div className="flex items-center justify-between gap-2 border-b border-[var(--color-divider)] px-2 pb-2.5 pt-1">
            <div className="flex items-center gap-2">
              <h2 className="font-display text-sm font-bold text-[var(--color-text-primary)]">
                {t('customerDashboard.header.notifications.title')}
              </h2>
              {unreadCount > 0 && (
                <span className="rounded-full bg-[var(--color-primary-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--color-primary-text)]">
                  {t('customerDashboard.header.notifications.newCount', {
                    count: unreadCount,
                  })}
                </span>
              )}
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={onMarkAllRead}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-[var(--color-primary-text)] transition-colors hover:bg-[var(--color-primary-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
              >
                <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
                {t('customerDashboard.header.notifications.markAllRead')}
              </button>
            )}
          </div>

          {notifications.length === 0 ? (
            <div className="px-3 py-8 text-center">
              <p className="text-sm font-medium text-[var(--color-text-primary)]">
                {t('customerDashboard.header.notifications.emptyTitle')}
              </p>
              <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                {t('customerDashboard.header.notifications.emptyDescription')}
              </p>
            </div>
          ) : (
            <ul className="mt-2 flex max-h-[300px] flex-col gap-1 overflow-y-auto">
              {notifications.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => onMarkRead(item.id)}
                    className={`flex w-full items-start gap-3 rounded-xl px-2.5 py-2.5 text-start transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer ${
                      item.unread
                        ? 'bg-[var(--color-primary-soft)]/70 hover:bg-[var(--color-primary-soft)]'
                        : 'hover:bg-[var(--color-background-secondary)]'
                    }`}
                  >
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--color-surface)] shadow-xs ring-1 ring-[var(--color-border)]">
                      <NotificationIcon category={item.category} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center justify-between gap-2">
                        <span className="truncate text-xs font-semibold text-[var(--color-text-primary)]">
                          {t(`customerDashboard.header.notifications.items.${item.id}.title`, {
                            defaultValue: item.title,
                          })}
                        </span>
                        <span className="shrink-0 text-[11px] text-[var(--color-text-subtle)]">
                          {t(`customerDashboard.header.notifications.items.${item.id}.timeAgo`, {
                            defaultValue: item.timeAgo,
                          })}
                        </span>
                      </span>
                      <span className="mt-0.5 block text-xs leading-relaxed text-[var(--color-text-secondary)]">
                        {t(`customerDashboard.header.notifications.items.${item.id}.message`, {
                          defaultValue: item.message,
                        })}
                      </span>
                    </span>
                    {item.unread && (
                      <span
                        className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[var(--color-accent)]"
                        aria-label={t('customerDashboard.header.notifications.unreadAria')}
                      />
                    )}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

export default NotificationsMenu;
