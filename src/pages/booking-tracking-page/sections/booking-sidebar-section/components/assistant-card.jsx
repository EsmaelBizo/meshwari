import { useTranslation } from 'react-i18next';
import { Check, MessageSquare, Star } from 'lucide-react';
import Button from '../../../../../components/ui/button';
import { formatNumber } from '../../../../../i18n/formatters';

const SPECIALTY_KEY_MAP = {
  Shopping: 'shopping',
  'Pickup & drop-off': 'pickupDropoff',
};

/**
 * Displays the assigned assistant's identity, service area, selected badge,
 * rating, short bio, and action to preview their full profile.
 */
export function AssistantCard({ assistant, onViewProfile, onOpenChat }) {
  const { t, i18n } = useTranslation(['dashboard', 'common']);
  const language = i18n.resolvedLanguage || i18n.language;

  const assistantName = assistant?.name || '';
  const assistantArea = assistant.area || '';
  const assistantBadge = t('bookingTracking.sidebar.assistant.badge', {
    defaultValue: assistant.badge,
  });
  const assistantBio = assistant.bio || '';
  const localizedSpecialties = assistant.specialties.map((specialty) => {
    const key = SPECIALTY_KEY_MAP[specialty];
    return key
      ? t(`bookingTracking.sidebar.assistant.specialties.${key}`, {
          defaultValue: specialty,
        })
      : specialty;
  });

  const formattedRating = formatNumber(assistant.rating, {
    language,
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });

  return (
    <section
      aria-labelledby="your-assistant-heading"
      className="flex flex-col rounded-2xl border border-[var(--color-divider)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-xs)] sm:p-6"
    >
      <div>
        <h2
          id="your-assistant-heading"
          className="font-display text-lg font-semibold text-[var(--color-text-primary)]"
        >
          {t('bookingTracking.sidebar.assistant.heading')}
        </h2>
        <p className="mt-0.5 text-sm text-[var(--color-text-muted)]">
          {t('bookingTracking.sidebar.assistant.subtitle')}
        </p>
      </div>

      <div className="mt-5 flex items-start gap-3.5">
        <div
          aria-hidden="true"
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[var(--color-primary-soft-hover)] font-display text-base font-bold text-[var(--color-primary-text)]"
        >
          {assistant.initials}
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="font-display text-base font-bold text-[var(--color-text-primary)]">
            {assistantName}
          </h3>
          {(assistantArea || localizedSpecialties.length > 0) && (
            <p className="mt-0.5 text-xs leading-relaxed text-[var(--color-text-muted)]">
              {[assistantArea, localizedSpecialties.join(' & ')].filter(Boolean).join(' · ')}
            </p>
          )}

          <span className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-[var(--color-primary-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--color-primary-text)]">
            <Check className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
            {assistantBadge}
          </span>
        </div>
      </div>

      <div className="mt-3.5 flex items-center gap-1.5 text-sm font-semibold text-[var(--color-text-primary)]">
        <Star
          className="h-4 w-4 fill-[#E5A91D] text-[#E5A91D]"
          aria-hidden="true"
        />
        <span
          className="tabular-nums"
          aria-label={t('bookingTracking.sidebar.assistant.ratedAria', {
            rating: formattedRating,
          })}
        >
          {formattedRating}
        </span>
        <span className="text-xs font-normal text-[var(--color-text-subtle)]">
          {t('bookingTracking.sidebar.assistant.tasksCount', {
            count: formatNumber(assistant.completedTasks, { language }),
          })}
        </span>
      </div>

      {assistantBio && (
        <p className="mt-4 border-t border-[var(--color-divider)] pt-4 text-sm leading-relaxed text-[var(--color-text-secondary)]">
          {assistantBio}
        </p>
      )}

      <div className="mt-5 flex flex-col gap-2 sm:flex-row">
        <Button
          variant="outline"
          size="sm"
          onClick={onViewProfile}
          className="w-full flex-1"
        >
          {t('bookingTracking.sidebar.assistant.viewProfile')}
        </Button>
        {onOpenChat && (
          <Button
            variant="primary"
            size="sm"
            onClick={onOpenChat}
            className="w-full flex-1"
          >
            <MessageSquare className="h-4 w-4" aria-hidden="true" />
            <span>{t('taskChat.buttonLabel')}</span>
          </Button>
        )}
      </div>
    </section>
  );
}

export default AssistantCard;
