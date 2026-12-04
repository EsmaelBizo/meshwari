import { useTranslation } from 'react-i18next';
import { CalendarClock, MapPin } from 'lucide-react';
import StatusDot from '../../../components/ui/status-dot';

/**
 * Left-column hero introduction and subtle live selection summary.
 * Uses Meshwari display typography, official color tokens, and shared StatusDot.
 */
export function AvailabilityIntro({
  workArea,
  maxTravelDistance,
  selectedBlocksCount,
  activeDaysCount,
  hoursPerWeek,
}) {
  const { t } = useTranslation(['onboarding', 'common']);

  const distanceLabel = t(`availability.travelDistances.${maxTravelDistance || '5'}`);
  const hoursLabel = t(`availability.weeklyHours.${hoursPerWeek || 'up-to-5'}`);

  const hasSelections = workArea.trim().length > 0 || selectedBlocksCount > 0;

  const blocksText =
    selectedBlocksCount === 1
      ? t('availability.summary.blocksCountOne')
      : t('availability.summary.blocksCountMany', { count: selectedBlocksCount });

  const daysText =
    activeDaysCount === 1
      ? t('availability.summary.daysCountOne')
      : t('availability.summary.daysCountMany', { count: activeDaysCount });

  return (
    <div className="meshwari-rise-in flex flex-col justify-start lg:pt-6">
      <h1 className="msw-display-title text-[34px] font-bold leading-[var(--leading-display)] tracking-[var(--tracking-display)] sm:text-[44px] lg:text-[54px]">
        <span className="block text-[var(--color-primary-text)]">
          {t('availability.hero.titleLine1')}
        </span>
        <span className="msw-display-highlight text-[var(--meshwari-lime)]">
          {t('availability.hero.titleLine2')}
        </span>
      </h1>

      <p className="mt-4 max-w-[460px] text-[15px] leading-relaxed text-[var(--meshwari-ink-soft)] sm:mt-6 sm:text-[17px]">
        {t('availability.hero.subtitle')}
      </p>

      {/* Live summary panel — reinforces choices calmly without clutter */}
      <aside
        aria-label={t('availability.summary.ariaLabel')}
        className="mt-6 hidden rounded-2xl border border-[var(--meshwari-mint)] bg-[var(--color-surface-glass)] p-5 shadow-[var(--shadow-sm)] lg:block lg:max-w-[440px]"
      >
        <div className="flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.06em] text-[var(--color-primary-text)]">
          <StatusDot size="sm" />
          <span>
            {hasSelections
              ? t('availability.summary.livePreferences')
              : t('availability.summary.howMatchingWorks')}
          </span>
        </div>

        <dl className="mt-3.5 space-y-2.5 text-sm text-[var(--meshwari-ink-soft)]">
          <div className="flex items-start gap-2.5">
            <MapPin
              className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary-text)]"
              aria-hidden="true"
            />
            <div>
              <dt className="sr-only">{t('availability.summary.workAreaDt')}</dt>
              <dd>
                <span className="font-medium text-[var(--meshwari-pine)]">
                  {workArea.trim() || t('availability.summary.areaNotSet')}
                </span>{' '}
                · {distanceLabel}
              </dd>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <CalendarClock
              className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary-text)]"
              aria-hidden="true"
            />
            <div>
              <dt className="sr-only">{t('availability.summary.weeklyDt')}</dt>
              <dd>
                {selectedBlocksCount > 0 ? (
                  <>
                    <span className="font-medium text-[var(--meshwari-pine)]">
                      {blocksText}
                    </span>{' '}
                    {t('availability.summary.acrossSummary', {
                      days: daysText,
                      hours: hoursLabel,
                    })}
                  </>
                ) : (
                  t('availability.summary.noBlocksSummary', { hours: hoursLabel })
                )}
              </dd>
            </div>
          </div>
        </dl>
      </aside>
    </div>
  );
}

export default AvailabilityIntro;
