import { useTranslation } from 'react-i18next';
import { NOTIFICATION_GROUP_KEYS } from '../../../data/notifications-data';
import NotificationItem from './notification-item';

/**
 * Time-grouped section inside the notifications feed (e.g., TODAY / EARLIER).
 */
export function NotificationGroup({
  groupId,
  items,
  confirmedOfferIds,
  onOpenDetail,
  onToggleRead,
}) {
  const { t } = useTranslation('dashboard');
  const label = NOTIFICATION_GROUP_KEYS[groupId]
    ? t(NOTIFICATION_GROUP_KEYS[groupId])
    : groupId.toUpperCase();

  return (
    <section aria-labelledby={`notifications-group-${groupId}`} className="space-y-2.5">
      <div className="flex items-center gap-2.5 pt-1">
        <h3
          id={`notifications-group-${groupId}`}
          className="msw-eyebrow text-[11px] font-bold tracking-[var(--tracking-eyebrow)] text-[var(--color-text-muted)]"
        >
          {label}
        </h3>
        <span className="text-xs font-medium text-[var(--color-text-subtle)] msw-num">
          {t('customerNotifications.groups.updateCount', { count: items.length })}
        </span>
        <div className="h-px flex-1 bg-[var(--color-divider)]" aria-hidden="true" />
      </div>

      <div className="space-y-2">
        {items.map((item) => (
          <NotificationItem
            key={item.id}
            notification={item}
            isOfferConfirmed={confirmedOfferIds.includes(item.id)}
            onOpenDetail={onOpenDetail}
            onToggleRead={onToggleRead}
          />
        ))}
      </div>
    </section>
  );
}

export default NotificationGroup;
