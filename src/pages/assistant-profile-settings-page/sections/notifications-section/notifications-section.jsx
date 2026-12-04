import { Bell } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import SectionCard from '../../components/section-card';
import ToggleSwitch from '../../components/toggle-switch';

export function NotificationsSection({ notifications, onToggleNotification }) {
  const { t } = useTranslation(['profile', 'common']);

  return (
    <SectionCard
      headingId="notifications-heading"
      title={t('common:notifications.title')}
      description={t('assistant.notifications.description')}
      icon={<Bell className="h-5 w-5" />}
      iconBgClass="bg-[var(--color-primary-soft)] text-[var(--color-primary-text)]"
    >
      <div className="divide-y divide-[var(--color-divider)]">
        {notifications.map((item) => {
          const itemTitle = t(item.titleKey);
          return (
            <div
              key={item.id}
              className="flex items-center justify-between gap-4 py-4 first:pt-1 last:pb-1"
            >
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[var(--color-text-primary)]">
                  {itemTitle}
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-[var(--color-text-muted)]">
                  {t(item.descriptionKey)}
                </p>
              </div>

              <ToggleSwitch
                id={`notification-toggle-${item.id}`}
                checked={item.enabled}
                onChange={() => onToggleNotification(item.id)}
                label={t('assistant.notifications.toggleAria', {
                  notification: itemTitle,
                })}
              />
            </div>
          );
        })}
      </div>
    </SectionCard>
  );
}

export default NotificationsSection;
