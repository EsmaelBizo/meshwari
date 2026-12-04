import { MessageSquareOff, RotateCcw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { formatNumber } from '../../../../i18n/formatters';
import StarRating from '../../components/star-rating';
import { useAssistantReviews } from '../../hooks/use-assistant-reviews';
import RatingBreakdown from './components/rating-breakdown';
import ReviewCard from './components/review-card';

/**
 * Ratings & reviews section:
 * aggregate score, interactive star breakdown bars, service & sort filters,
 * expandable customer reviews list, and graceful empty state.
 */
export function RatingsReviewsSection({ assistant }) {
  const { t, i18n } = useTranslation(['services', 'common']);
  const {
    selectedStar,
    selectedServiceId,
    sortBy,
    showAll,
    hasActiveFilters,
    visibleReviews,
    totalFilteredCount,
    canToggleExpand,
    setSelectedServiceId,
    setSortBy,
    toggleStarFilter,
    resetFilters,
    toggleShowAll,
  } = useAssistantReviews(assistant.reviews || []);

  const formattedRating = formatNumber(assistant.rating, {
    language: i18n.language,
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
  const formattedTotalReviews = formatNumber(assistant.totalReviews, {
    language: i18n.language,
  });
  const formattedReviewsLength = formatNumber((assistant.reviews || []).length, {
    language: i18n.language,
  });
  const formattedVisibleCount = formatNumber(visibleReviews.length, {
    language: i18n.language,
  });
  const formattedFilteredCount = formatNumber(totalFilteredCount, {
    language: i18n.language,
  });

  return (
    <section
      id="ratings-and-reviews"
      aria-labelledby="ratings-reviews-heading"
      className="scroll-mt-28"
    >
      {/* Section header */}
      <div className="mb-3.5 flex items-center justify-between gap-4">
        <h2
          id="ratings-reviews-heading"
          className="font-display text-lg font-bold tracking-[-0.02em] text-[var(--color-text-primary)] sm:text-xl"
        >
          {t('assistantProfile.ratings.heading')}
        </h2>

        {canToggleExpand && (
          <button
            type="button"
            onClick={toggleShowAll}
            className="text-sm font-semibold text-[var(--color-primary-text)] transition-colors hover:text-[var(--color-primary-text)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] rounded cursor-pointer"
          >
            {showAll
              ? t('assistantProfile.ratings.showFewer')
              : t('assistantProfile.ratings.seeAll', {
                  count: formattedReviewsLength,
                })}
          </button>
        )}
      </div>

      {/* Main ratings card */}
      <div className="rounded-2xl border border-[var(--color-divider)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-xs)] sm:p-7">
        {/* Sub-header + review count badge */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-[var(--color-text-secondary)]">
            {t('assistantProfile.ratings.subtitle')}
          </p>
          <span className="inline-flex items-center rounded-full bg-[var(--color-primary-soft)] px-3.5 py-1 text-xs font-semibold text-[var(--color-primary-text)]">
            {t('assistantProfile.ratings.reviewsCount', {
              count: formattedTotalReviews,
            })}
          </span>
        </div>

        {/* Score + interactive breakdown bars */}
        <div className="mt-6 flex flex-col gap-6 border-b border-[var(--color-divider)] pb-6 sm:flex-row sm:items-center sm:gap-8">
          <div className="flex items-center gap-4 sm:w-36 sm:shrink-0 sm:flex-col sm:items-start sm:gap-2">
            <span className="font-display text-4xl font-bold leading-none tracking-[-0.03em] text-[var(--color-text-primary)] sm:text-[44px]">
              {formattedRating}
            </span>
            <div>
              <StarRating rating={assistant.rating} size="sm" />
              <p className="mt-1.5 text-xs leading-snug text-[var(--color-text-muted)]">
                {t('assistantProfile.ratings.basedOnReviews')}
              </p>
            </div>
          </div>

          <RatingBreakdown
            distribution={assistant.ratingDistribution}
            selectedStar={selectedStar}
            onSelectStar={toggleStarFilter}
          />
        </div>

        {/* Compact filter & sort bar */}
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedServiceId('all')}
              aria-pressed={selectedServiceId === 'all'}
              className={`min-h-[34px] rounded-xl px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer ${
                selectedServiceId === 'all'
                  ? 'bg-[var(--color-primary)] text-white'
                  : 'bg-[var(--color-background-secondary)] text-[var(--color-text-secondary)] hover:bg-[var(--color-primary-soft-hover)] hover:text-[var(--color-text-primary)]'
              }`}
            >
              {t('assistantProfile.ratings.allServices')}
            </button>
            {(assistant.services || []).map((service) => (
              <button
                key={service.id}
                type="button"
                onClick={() => setSelectedServiceId(service.id)}
                aria-pressed={selectedServiceId === service.id}
                className={`min-h-[34px] rounded-xl px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer ${
                  selectedServiceId === service.id
                    ? 'bg-[var(--color-primary)] text-white'
                    : 'bg-[var(--color-background-secondary)] text-[var(--color-text-secondary)] hover:bg-[var(--color-primary-soft-hover)] hover:text-[var(--color-text-primary)]'
                }`}
              >
                {t(`assistantProfile.mockData.services.${service.id}.title`, {
                  defaultValue: service.title,
                })}
              </button>
            ))}

            {selectedStar !== null && (
              <button
                type="button"
                onClick={() => toggleStarFilter(selectedStar)}
                className="inline-flex min-h-[34px] items-center gap-1 rounded-xl border border-[var(--color-primary-border)]/30 bg-[var(--color-primary-soft)] px-3 py-1 text-xs font-semibold text-[var(--color-primary-text)] hover:bg-[var(--color-primary-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
              >
                <span>
                  {t('assistantProfile.ratings.starsOnly', {
                    stars: formatNumber(selectedStar, { language: i18n.language }),
                  })}
                </span>
                <span aria-hidden="true">&times;</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <label
              htmlFor="reviews-sort-select"
              className="text-xs font-medium text-[var(--color-text-muted)]"
            >
              {t('assistantProfile.ratings.sortLabel')}
            </label>
            <select
              id="reviews-sort-select"
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value)}
              className="min-h-[34px] rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-1 text-xs font-medium text-[var(--color-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
            >
              <option value="recent">{t('assistantProfile.ratings.sortRecent')}</option>
              <option value="highest">{t('assistantProfile.ratings.sortHighest')}</option>
              <option value="lowest">{t('assistantProfile.ratings.sortLowest')}</option>
            </select>
          </div>
        </div>

        {/* Review items or empty state */}
        {visibleReviews.length > 0 ? (
          <div className="mt-4 divide-y divide-[var(--color-divider)]">
            {visibleReviews.map((review) => (
              <ReviewCard key={review.id} review={review} />
            ))}
          </div>
        ) : (
          <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--color-border)] bg-[var(--color-background)] px-5 py-10 text-center">
            <span
              aria-hidden="true"
              className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--color-primary-soft)] text-[var(--color-primary-text)]"
            >
              <MessageSquareOff className="h-5 w-5" />
            </span>
            <p className="mt-3 font-display text-sm font-semibold text-[var(--color-text-primary)]">
              {t('assistantProfile.ratings.emptyTitle')}
            </p>
            <p className="mt-1 max-w-xs text-xs leading-relaxed text-[var(--color-text-muted)]">
              {selectedStar !== null
                ? t('assistantProfile.ratings.emptyForStar', {
                    firstName: assistant.firstName,
                    stars: formatNumber(selectedStar, { language: i18n.language }),
                  })
                : t('assistantProfile.ratings.emptyDefault')}
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-1.5 text-xs font-semibold text-[var(--color-primary-text)] transition-colors hover:border-[var(--color-primary-border)] hover:bg-[var(--color-primary-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('assistantProfile.ratings.resetFilters')}</span>
            </button>
          </div>
        )}

        {/* Footer count / expand toggle for mobile convenience */}
        {visibleReviews.length > 0 && (hasActiveFilters || canToggleExpand) && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-divider)] pt-4 text-xs text-[var(--color-text-muted)]">
            <span>
              {totalFilteredCount === 1
                ? t('assistantProfile.ratings.showingCountSingular', {
                    visible: formattedVisibleCount,
                    total: formattedFilteredCount,
                  })
                : t('assistantProfile.ratings.showingCount', {
                    visible: formattedVisibleCount,
                    total: formattedFilteredCount,
                  })}
            </span>
            {canToggleExpand && (
              <button
                type="button"
                onClick={toggleShowAll}
                className="font-semibold text-[var(--color-primary-text)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] rounded cursor-pointer"
              >
                {showAll
                  ? t('assistantProfile.ratings.showFewerReviews')
                  : t('assistantProfile.ratings.viewAllSampleReviews')}
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

export default RatingsReviewsSection;
