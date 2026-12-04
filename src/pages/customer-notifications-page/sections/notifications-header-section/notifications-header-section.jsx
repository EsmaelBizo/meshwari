import { CheckCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Badge from '../../../../components/ui/badge';
import Button from '../../../../components/ui/button';

/**
 * Page header for CustomerNotificationsPage.
 */
export function NotificationsHeaderSection({
  unreadCount,
  onMarkAllAsRead,
}) {
  const { t } = useTranslation('dashboard');

  return (
    <section
      aria-labelledby="notifications-page-heading"
      className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
    >
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 id="notifications-page-heading" className="msw-page-title">
            {t('customerNotifications.page.title')}
          </h1>
          {unreadCount > 0 && (
            <Badge intent="primary" size="md" dot>
              <span className="msw-num">
                {t('customerNotifications.page.unreadPill', { count: unreadCount })}
              </span>
            </Badge>
          )}
        </div>
        <p className="max-w-[640px] text-sm sm:text-[15px] leading-relaxed text-[var(--color-text-muted)]">
          {t('customerNotifications.page.subtitle')}
        </p>
      </div>

      <div className="flex items-center gap-2.5 self-start sm:self-auto">
        <Button
          variant="outline"
          size="sm"
          onClick={onMarkAllAsRead}
          disabled={unreadCount === 0}
          aria-label={t('customerNotifications.page.markAllReadAria')}
          className="w-full sm:w-auto"
        >
          <CheckCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{t('customerNotifications.page.markAllRead')}</span>
        </Button>
      </div>
    </section>
  );
}

export default NotificationsHeaderSection;
