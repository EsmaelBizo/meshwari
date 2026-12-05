import { useTranslation } from 'react-i18next';
import { MapPin } from 'lucide-react';
import { StatusDot } from '../../../components/ui/status-dot';
import { formatNumber } from '../../../i18n/formatters';

/**
 * Assistant availability toggle and service-area status card.
 * Reuses the shared StatusDot component from src/components/ui/status-dot.jsx.
 */
export function AvailabilityStatusCard({
  isAvailable,
  onToggleAvailability,
  assistantProfile,
}) {
  const { t, i18n } = useTranslation(['dashboard', 'common']);
  const language = i18n.resolvedLanguage || i18n.language;

  const serviceArea = assistantProfile?.workArea || assistantProfile?.city || '';
  const ratingValue = Number(assistantProfile?.ratingAvg);

  return (
    <section
      aria-labelledby="availability-heading"
      className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-sm)]"
    >
      <div className="bg-[var(--color-primary)] px-5 py-5 text-white sm:px-6">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-white/85">
          <StatusDot size="md" />
          <span>
            {isAvailable
              ? t('assistantDashboard.availability.online')
              : t('assistantDashboard.availability.offline')}
          </span>
        </div>
        <h2
          id="availability-heading"
          className="mt-2 font-display text-lg font-bold tracking-tight text-white"
        >
          {t('assistantDashboard.availability.heading')}
        </h2>
      </div>

      <div className="p-5 sm:p-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-[var(--color-text-primary)]">
              {t('assistantDashboard.availability.acceptingTitle')}
            </p>
            <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
              {t('assistantDashboard.availability.acceptingDescription')}
            </p>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={isAvailable}
            aria-label={t('assistantDashboard.availability.toggleAria')}
            onClick={() => onToggleAvailability(!isAvailable)}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] focus-visible:ring-offset-2 ${
              isAvailable ? 'bg-[var(--color-primary)]' : 'bg-[var(--color-surface-muted)]'
            }`}
          >
            <span
              className={`absolute top-0.5 inline-block h-5 w-5 rounded-full bg-[var(--color-surface)] shadow-sm transition-all ${
                isAvailable ? 'start-[22px]' : 'start-[2px]'
              }`}
            />
          </button>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[var(--meshwari-border-subtle)] pt-4">
          {serviceArea && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--color-text-primary)]">
              <MapPin className="h-3.5 w-3.5 text-[var(--color-primary-text)]" aria-hidden="true" />
              {serviceArea}
            </span>
          )}
          {Number.isFinite(ratingValue) && ratingValue > 0 && (
            <span className="inline-flex items-center rounded-full bg-[var(--color-background-secondary)] px-3 py-1.5 text-xs font-medium text-[var(--color-text-secondary)]">
              {t('assistantDashboard.availability.ratingBadge', {
                rating: formatNumber(ratingValue, {
                  language,
                  minimumFractionDigits: 1,
                  maximumFractionDigits: 1,
                }),
              })}
            </span>
          )}
        </div>
      </div>
    </section>
  );
}
