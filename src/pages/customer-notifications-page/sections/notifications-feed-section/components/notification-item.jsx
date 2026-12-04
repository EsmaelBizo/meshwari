import {
  AlertTriangle,
  ArrowRight,
  CalendarCheck,
  Check,
  Circle,
  Clock,
  MessageSquare,
  ShieldCheck,
  Truck,
  Wallet,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Badge from '../../../../../components/ui/badge';
import { NOTIFICATION_TONES } from '../../../data/notifications-data';

const ICON_MAP = {
  'calendar-check': CalendarCheck,
  truck: Truck,
  wallet: Wallet,
  clock: Clock,
  'message-square': MessageSquare,
  'shield-check': ShieldCheck,
  'alert-triangle': AlertTriangle,
};

/**
 * Individual notification card row with responsive mobile stacking,
 * accessible unread semantics, and per-item read/unread toggle.
 */
export function NotificationItem({
  notification,
  isOfferConfirmed = false,
  onOpenDetail,
  onToggleRead,
}) {
  const { t } = useTranslation('dashboard');
  const IconComponent = ICON_MAP[notification.icon] || CalendarCheck;
  const tone = NOTIFICATION_TONES[notification.tone] || NOTIFICATION_TONES.teal;
  const prefix = `customerNotifications.items.${notification.i18nKey}`;

  const title = t(`${prefix}.title`);
  const description = t(`${prefix}.description`);
  const timestamp = t(`${prefix}.timestamp`);
  const badgeLabel = t(`${prefix}.badgeLabel`);
  const actionLabel = t(`${prefix}.actionLabel`);

  return (
    <article
      className={`group relative rounded-2xl border p-3.5 sm:px-4 sm:py-4 transition-all duration-200 ${
        notification.unread
          ? 'border-[var(--color-primary-border)]/30 bg-[var(--color-primary-soft)]/55 hover:border-[var(--color-primary-border)]/55 hover:bg-[var(--color-primary-soft)]/85'
          : 'border-transparent bg-[var(--color-surface)] hover:border-[var(--color-divider)] hover:bg-[var(--color-hover-bg)]'
      }`}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        {/* Start: Semantic Icon + Text Stack */}
        <div className="flex min-w-0 items-start gap-3 sm:gap-3.5">
          <div
            aria-hidden="true"
            className={`mt-0.5 flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-[13px] ${tone.iconBg} ${tone.iconColor}`}
          >
            <IconComponent className="h-[19px] w-[19px]" />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="msw-subheading text-[14.5px] sm:text-[15px] font-semibold text-[var(--color-text-primary)]">
                {title}
              </h3>

              {notification.unread && (
                <span className="inline-flex items-center gap-1">
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full bg-[var(--color-primary)]"
                  />
                  <span className="sr-only">
                    {t('customerNotifications.item.unreadSr')}
                  </span>
                </span>
              )}

              {isOfferConfirmed && (
                <Badge intent="success" size="sm">
                  <Check className="h-3 w-3" aria-hidden="true" />
                  <span>{t('customerNotifications.item.confirmedDemo')}</span>
                </Badge>
              )}
            </div>

            <p className="mt-1 text-[13.5px] leading-relaxed text-[var(--color-text-secondary)]">
              {description}
            </p>

            <div className="mt-2 flex flex-wrap items-center gap-2">
              <time className="text-xs font-medium text-[var(--color-text-subtle)]">
                {timestamp}
              </time>

              <Badge intent={tone.badgeIntent} size="sm">
                {badgeLabel}
              </Badge>
            </div>
          </div>
        </div>

        {/* End: Action Link + Subtle Read/Unread Toggle */}
        <div className="flex items-center justify-between gap-2 border-t border-[var(--color-divider)] pt-2.5 ps-0 sm:shrink-0 sm:justify-end sm:border-t-0 sm:pt-0 sm:ps-2">
          <button
            type="button"
            onClick={() => onToggleRead(notification.id)}
            aria-label={
              notification.unread
                ? t('customerNotifications.item.markReadAria', { title })
                : t('customerNotifications.item.markUnreadAria', { title })
            }
            title={
              notification.unread
                ? t('customerNotifications.item.markRead')
                : t('customerNotifications.item.markUnread')
            }
            className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-primary-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] sm:opacity-75 sm:group-hover:opacity-100 sm:focus-visible:opacity-100 cursor-pointer"
          >
            {notification.unread ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="sm:hidden lg:inline">
                  {t('customerNotifications.item.markRead')}
                </span>
              </>
            ) : (
              <>
                <Circle className="h-3 w-3" aria-hidden="true" />
                <span className="sm:hidden lg:inline">
                  {t('customerNotifications.item.markUnread')}
                </span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => onOpenDetail(notification.id)}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[13px] font-semibold text-[var(--color-primary-text)] transition-colors hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-primary-text-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] focus-visible:ring-offset-1 cursor-pointer"
          >
            <span>{actionLabel}</span>
            <ArrowRight
              className="h-3.5 w-3.5 msw-rtl-flip transition-transform duration-200"
              aria-hidden="true"
            />
          </button>
        </div>
      </div>
    </article>
  );
}

export default NotificationItem;
