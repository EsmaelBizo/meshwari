import { BadgeCheck, Clock, MapPin, Star } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Button from '../../../../../components/ui/button';
import { formatCurrency, formatNumber } from '../../../../../i18n/formatters';

const AVATAR_TONES = {
  mint: 'bg-[var(--color-primary-soft)] text-[var(--color-primary-text)]',
  rose: 'bg-[var(--color-error-bg)] text-[var(--color-error)]',
  sky: 'bg-[var(--color-info-bg)] text-[var(--color-info)]',
};

const TAG_TONES = {
  blue: 'bg-[var(--color-info-bg)] text-[var(--color-info)]',
  lime: 'bg-[var(--color-accent-soft)] text-[var(--color-accent-text)]',
};

const MAX_VISIBLE_TAGS = 3;

/**
 * Assistant summary card.
 */
export function AssistantCard({ assistant, onViewProfile }) {
  const { t, i18n } = useTranslation(['services', 'common']);
  const avatarClasses = AVATAR_TONES[assistant.avatarTone] || AVATAR_TONES.mint;
  const tags = Array.isArray(assistant.tags) ? assistant.tags : [];
  const visibleTags = tags.slice(0, MAX_VISIBLE_TAGS);
  const hiddenTagCount = tags.length - visibleTags.length;
  const formattedHiddenTagCount = formatNumber(hiddenTagCount, {
    language: i18n.language,
  });

  const specialty = assistant.specialty
    ? t(`findAssistants.assistants.${assistant.id}.specialty`, {
        defaultValue: assistant.specialty,
      })
    : '';
  const workArea = assistant.workArea
    ? t(`findAssistants.workAreas.${assistant.workArea}`, {
        defaultValue: assistant.workArea,
      })
    : '';
  const availabilityLabel = assistant.availabilityKey
    ? t(`findAssistants.availabilityLabels.${assistant.availabilityKey}`, {
        defaultValue: assistant.availabilityLabel,
      })
    : assistant.availabilityLabel;

  const formattedRating =
    assistant.rating == null
      ? '—'
      : formatNumber(assistant.rating, {
          language: i18n.language,
          minimumFractionDigits: 1,
          maximumFractionDigits: 1,
        });
  const formattedJobs = formatNumber(assistant.completedJobs, {
    language: i18n.language,
  });
  const formattedFee = Number.isFinite(assistant.startingFee)
    ? formatCurrency(assistant.startingFee, {
        language: i18n.language,
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      })
    : '—';

  return (
    <article className="meshwari-card-lift flex h-full flex-col justify-between rounded-2xl border border-[var(--color-divider)] bg-[var(--color-surface)] p-5 shadow-[0_6px_24px_rgba(0,60,57,0.03)]">
      <div>
        {/* Identity header */}
        <div className="flex items-start gap-3.5">
          <div
            aria-hidden="true"
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl font-display text-base font-bold tracking-[-0.02em] ${avatarClasses}`}
          >
            {assistant.initials}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <h3 className="truncate font-display text-base font-bold tracking-[-0.02em] text-[var(--color-text-primary)]">
                {assistant.name}
              </h3>
              {assistant.verified && (
                <BadgeCheck
                  aria-label={t('findAssistants.card.verifiedAria')}
                  title={t('findAssistants.card.verifiedTitle')}
                  className="h-4 w-4 shrink-0 text-[var(--color-primary-text)]"
                />
              )}
            </div>
            <p className="mt-0.5 truncate text-xs text-[var(--color-text-muted)]">{specialty}</p>
          </div>
        </div>

        {/* Rating & completed jobs */}
        <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
          <span className="inline-flex items-center gap-1 font-semibold text-[var(--color-warning)]">
            <Star className="h-3.5 w-3.5 fill-[#F5B400] text-[#F5B400]" aria-hidden="true" />
            {formattedRating}
          </span>
          <span aria-hidden="true" className="text-[var(--color-border)]">
            &middot;
          </span>
          <span className="text-[var(--color-text-secondary)]">
            {t('findAssistants.card.completedJobs', { count: formattedJobs })}
          </span>
        </div>

        {/* Location & availability */}
        <div className="mt-3 space-y-1.5 text-xs">
          <div className="flex items-center gap-1.5 text-[var(--color-text-secondary)]">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[var(--color-text-subtle)]" aria-hidden="true" />
            <span className="truncate">{workArea}</span>
          </div>

          <div
            className={`flex items-center gap-1.5 ${
              assistant.availableToday
                ? 'font-medium text-[var(--color-primary-text)]'
                : 'text-[var(--color-text-muted)]'
            }`}
          >
            <Clock
              className={`h-3.5 w-3.5 shrink-0 ${
                assistant.availableToday ? 'text-[var(--color-primary-text)]' : 'text-[var(--color-text-subtle)]'
              }`}
              aria-hidden="true"
            />
            <span className="truncate">{availabilityLabel}</span>
          </div>
        </div>

        {/* Show a compact set of services and skills to keep cards short. */}
        <div className="mt-3.5 flex flex-wrap gap-1.5">
          {visibleTags.map((tag) => (
            <span
              key={tag.id || tag.label}
              className={`inline-flex items-center rounded-lg px-2.5 py-1 text-[11px] font-semibold ${
                TAG_TONES[tag.tone] || TAG_TONES.blue
              }`}
            >
              {tag.id
                ? t(`findAssistants.tags.${tag.id}`, { defaultValue: tag.label })
                : tag.label}
            </span>
          ))}
          {hiddenTagCount > 0 && (
            <span
                aria-label={t('findAssistants.card.moreServicesAria', {
                  count: formattedHiddenTagCount,
                })}
                title={t('findAssistants.card.moreServicesAria', {
                  count: formattedHiddenTagCount,
                })}
                className="inline-flex items-center rounded-lg bg-[var(--color-background-secondary)] px-2.5 py-1 text-[11px] font-semibold text-[var(--color-text-secondary)]"
            >
                +{formattedHiddenTagCount}
            </span>
          )}
        </div>
      </div>

      {/* Footer: Starting fee + View profile CTA */}
      <div className="mt-5 flex items-end justify-between gap-3 border-t border-[var(--color-divider)] pt-4">
        <div className="min-w-0">
          <span className="block text-[11px] text-[var(--color-text-subtle)]">
            {t('findAssistants.card.startingFrom')}
          </span>
          <p className="mt-0.5 font-display text-lg font-bold tracking-[-0.02em] text-[var(--color-text-primary)]">
            {formattedFee}
            <span className="ms-0.5 font-sans text-xs font-normal text-[var(--color-text-muted)]">
              {t('findAssistants.card.perTask')}
            </span>
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => onViewProfile(assistant)}
          className="shrink-0 px-4 text-xs sm:text-sm"
        >
          {t('findAssistants.card.viewProfile')}
        </Button>
      </div>
    </article>
  );
}

export default AssistantCard;
