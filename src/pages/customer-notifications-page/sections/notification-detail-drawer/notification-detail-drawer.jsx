import { useEffect } from 'react';
import { X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Badge from '../../../../components/ui/badge';
import Button from '../../../../components/ui/button';
import { NOTIFICATION_TONES } from '../../data/notifications-data';

/**
 * Responsive detail drawer (slide-over on tablet/desktop, bottom sheet on mobile)
 * displaying contextual booking, payment, or support details for a selected notification.
 */
export function NotificationDetailDrawer({
  notification,
  onClose,
}) {
  const { t } = useTranslation('dashboard');

  useEffect(() => {
    if (!notification) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [notification, onClose]);

  if (!notification) {
    return null;
  }

  const tone = NOTIFICATION_TONES[notification.tone] || NOTIFICATION_TONES.teal;
  const prefix = `customerNotifications.items.${notification.i18nKey}`;
  const title = notification.rawTitle || t(`${prefix}.title`);
  const badgeLabel = t(`${prefix}.badgeLabel`);
  const timestamp = notification.rawTimestamp || t(`${prefix}.timestamp`);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-stretch sm:justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="notification-detail-title"
    >
      {/* Backdrop */}
      <button
        type="button"
        aria-label={t('customerNotifications.drawer.closeAria')}
        onClick={onClose}
        className="fixed inset-0 bg-[var(--color-modal-backdrop)] backdrop-blur-[2px] transition-opacity cursor-pointer"
      />

      {/* Panel */}
      <div className="relative z-10 flex max-h-[88vh] w-full flex-col overflow-hidden rounded-t-3xl border-t border-[var(--color-border)] bg-[var(--color-surface-elevated)] shadow-[var(--shadow-lg)] sm:h-full sm:max-h-none sm:max-w-[460px] sm:rounded-none sm:border-t-0 sm:border-s">
        {/* Drawer Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[var(--color-divider)] px-5 py-4 sm:px-6 sm:py-5">
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge intent={tone.badgeIntent} size="sm">
                <span>{badgeLabel}</span>
              </Badge>
              {notification.referenceId && (
                <span
                  dir="ltr"
                  className="msw-ltr-isolate text-xs font-semibold text-[var(--color-text-muted)]"
                >
                  {notification.referenceId}
                </span>
              )}
            </div>
            <h2
              id="notification-detail-title"
              className="msw-card-title text-lg"
            >
              {title}
            </h2>
            <p className="text-xs font-medium text-[var(--color-text-subtle)]">
              {timestamp}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t('customerNotifications.drawer.closeAria')}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-primary-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6">
          <p className="text-sm leading-relaxed text-[var(--color-text-secondary)]">
            {notification.rawDescription || t(`${prefix}.description`)}
          </p>
        </div>

        {/* Drawer Footer Actions */}
        <div className="flex flex-col gap-2.5 border-t border-[var(--color-divider)] bg-[var(--color-background-secondary)] px-5 py-4 sm:flex-row sm:items-center sm:justify-end sm:px-6">
          <Button
            variant="outline"
            size="sm"
            onClick={onClose}
            className="w-full sm:w-auto"
          >
            {t('customerNotifications.drawer.close')}
          </Button>

        </div>
      </div>
    </div>
  );
}

export default NotificationDetailDrawer;
