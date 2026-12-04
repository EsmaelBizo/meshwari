import { Star } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { formatNumber } from '../../../../../i18n/formatters';

/**
 * Interactive 5-star to 1-star rating distribution bars.
 * Clicking a bar filters the customer reviews list by that star rating.
 */
export function RatingBreakdown({
  distribution = [],
  selectedStar = null,
  onSelectStar,
}) {
  const { t, i18n } = useTranslation(['services', 'common']);

  return (
    <div
      className="flex flex-1 flex-col gap-2"
      role="group"
      aria-label={t('assistantProfile.ratings.filterByStarsAria')}
    >
      {distribution.map((row) => {
        const isActive = selectedStar === row.stars;
        const formattedStars = formatNumber(row.stars, { language: i18n.language });
        const formattedPercentage = formatNumber(row.percentage, {
          language: i18n.language,
        });

        return (
          <button
            key={row.stars}
            type="button"
            onClick={() => onSelectStar?.(row.stars)}
            aria-pressed={isActive}
            aria-label={t('assistantProfile.ratings.filterStarRowAria', {
              stars: formattedStars,
              percentage: formattedPercentage,
            })}
            className={`group flex w-full items-center gap-3 rounded-lg px-2 py-1 text-start transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer ${
              isActive
                ? 'bg-[var(--color-primary-soft)] ring-1 ring-inset ring-[var(--color-focus-ring)]/25'
                : 'hover:bg-[var(--color-background-secondary)]'
            }`}
          >
            <span className="inline-flex w-8 shrink-0 items-center justify-end gap-0.5 text-xs font-medium text-[var(--color-text-secondary)]">
              <span>{formattedStars}</span>
              <Star
                className="h-3 w-3 fill-[var(--color-text-muted)] text-[var(--color-text-muted)]"
                aria-hidden="true"
              />
            </span>

            <span className="relative h-2 flex-1 overflow-hidden rounded-full bg-[var(--color-surface-muted)]">
              <span
                className="meshwari-progress-fill block h-full rounded-full bg-[var(--color-accent)] transition-colors group-hover:bg-[var(--color-accent-hover)]"
                style={{ width: `${row.percentage}%` }}
              />
            </span>

            <span className="w-9 shrink-0 text-end text-xs font-medium tabular-nums text-[var(--color-text-secondary)]">
              {formattedPercentage}%
            </span>
          </button>
        );
      })}
    </div>
  );
}

export default RatingBreakdown;
