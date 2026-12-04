import { ChevronDown } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Button from '../../../../../components/ui/button';
import { formatCurrency, formatNumber } from '../../../../../i18n/formatters';
import {
  PRICE_BOUNDS,
  RATING_OPTIONS,
  SERVICE_OPTIONS,
  WORK_AREAS,
} from '../../../data/assistants-data';

/**
 * Reusable filter controls rendered inside both the desktop sidebar
 * and the mobile/tablet slide-over filter drawer.
 */
export function FiltersPanel({
  filters,
  serviceCounts,
  resultCount,
  activeFilterCount,
  onToggleService,
  onUpdateFilter,
  onReset,
  onApply,
  idPrefix = 'desktop',
}) {
  const { t, i18n } = useTranslation(['services', 'common']);

  const sliderPercent = Math.round(
    ((filters.maxFee - PRICE_BOUNDS.min) / (PRICE_BOUNDS.max - PRICE_BOUNDS.min)) * 100
  );

  const formattedMin = formatCurrency(PRICE_BOUNDS.min, {
    language: i18n.language,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
  const formattedMax = formatCurrency(filters.maxFee, {
    language: i18n.language,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });

  return (
    <div className="flex flex-col gap-6">
      {/* Header row */}
      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg font-bold tracking-[-0.02em] text-[var(--color-text-primary)]">
          {t('findAssistants.filters.heading')}
        </h2>
        <button
          type="button"
          onClick={onReset}
          disabled={activeFilterCount === 0}
          className="text-sm font-semibold text-[var(--color-primary-text)] transition-opacity hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] focus-visible:ring-offset-2 rounded disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
        >
          {t('findAssistants.filters.resetAll')}
        </button>
      </div>

      {/* Service checkboxes */}
      <fieldset className="space-y-3">
        <legend className="text-sm font-semibold text-[var(--color-text-primary)]">
          {t('findAssistants.filters.service')}
        </legend>
        <div className="space-y-2.5 pt-1">
          {SERVICE_OPTIONS.map((service) => {
            const checked = filters.services.includes(service.id);
            const inputId = `${idPrefix}-service-${service.id}`;
            return (
              <label
                key={service.id}
                htmlFor={inputId}
                className="flex min-h-[32px] cursor-pointer items-center justify-between gap-3 text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
              >
                <span className="flex items-center gap-2.5">
                  <input
                    id={inputId}
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggleService(service.id)}
                    className="h-4 w-4 rounded border-[var(--color-border)] accent-[var(--color-primary)] focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)]"
                  />
                  <span>
                    {t(`findAssistants.services.${service.id}`, {
                      defaultValue: service.label,
                    })}
                  </span>
                </span>
                <span className="text-xs font-medium text-[var(--color-text-subtle)]">
                  {formatNumber(serviceCounts[service.id] ?? 0, {
                    language: i18n.language,
                  })}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      {/* Work area select */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor={`${idPrefix}-work-area`}
            className="text-sm font-semibold text-[var(--color-text-primary)]"
          >
            {t('findAssistants.filters.workArea')}
          </label>
          <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--color-text-subtle)]">
            {t('findAssistants.filters.location')}
          </span>
        </div>
        <div className="relative">
          <select
            id={`${idPrefix}-work-area`}
            value={filters.workArea}
            onChange={(event) => onUpdateFilter({ workArea: event.target.value })}
            className="w-full min-h-[44px] appearance-none rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] py-2.5 ps-3.5 pe-10 text-sm text-[var(--color-text-primary)] transition-colors hover:border-[var(--color-primary-border)]/60 focus:border-[var(--color-primary-border)] focus:outline-none focus:ring-2 focus:ring-[var(--color-focus-ring)]/20 cursor-pointer"
          >
            {WORK_AREAS.map((area) => (
              <option key={area} value={area}>
                {t(`findAssistants.workAreas.${area}`, { defaultValue: area })}
              </option>
            ))}
          </select>
          <ChevronDown
            aria-hidden="true"
            className="pointer-events-none absolute end-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]"
          />
        </div>
      </div>

      {/* Availability */}
      <fieldset className="space-y-2.5">
        <legend className="text-sm font-semibold text-[var(--color-text-primary)]">
          {t('findAssistants.filters.availability')}
        </legend>
        <label
          htmlFor={`${idPrefix}-available-today`}
          className="flex min-h-[32px] cursor-pointer items-center justify-between gap-3 pt-1 text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
        >
          <span className="flex items-center gap-2.5">
            <input
              id={`${idPrefix}-available-today`}
              type="checkbox"
              checked={filters.availableTodayOnly}
              onChange={(event) =>
                onUpdateFilter({ availableTodayOnly: event.target.checked })
              }
              className="h-4 w-4 rounded border-[var(--color-border)] accent-[var(--color-primary)] focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)]"
            />
            <span>{t('findAssistants.filters.availableToday')}</span>
          </span>
          <span className="text-xs font-medium text-[var(--color-text-subtle)]">
            {t('findAssistants.filters.today')}
          </span>
        </label>
      </fieldset>

      {/* Minimum rating */}
      <fieldset className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <legend className="text-sm font-semibold text-[var(--color-text-primary)]">
            {t('findAssistants.filters.minRating')}
          </legend>
          <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--color-text-subtle)]">
            {t('findAssistants.filters.quality')}
          </span>
        </div>
        <div className="space-y-2 pt-1">
          {RATING_OPTIONS.map((option) => {
            const radioId = `${idPrefix}-rating-${option.value}`;
            const formattedRating = formatNumber(option.value, {
              language: i18n.language,
              minimumFractionDigits: 1,
              maximumFractionDigits: 1,
            });
            return (
              <label
                key={option.value}
                htmlFor={radioId}
                className="flex min-h-[32px] cursor-pointer items-center gap-2.5 text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
              >
                <input
                  id={radioId}
                  type="radio"
                  name={`${idPrefix}-min-rating`}
                  value={option.value}
                  checked={filters.minRating === option.value}
                  onChange={() => onUpdateFilter({ minRating: option.value })}
                  className="h-4 w-4 border-[var(--color-border)] accent-[var(--color-primary)] focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)]"
                />
                <span>
                  {option.value === 0
                    ? t('findAssistants.ratings.any')
                    : t(`findAssistants.ratings.${option.id}`, {
                        rating: formattedRating,
                      })}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      {/* Estimated task fee */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor={`${idPrefix}-price-range`}
            className="text-sm font-semibold text-[var(--color-text-primary)]"
          >
            {t('findAssistants.filters.estimatedTaskFee')}
          </label>
          <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--color-text-subtle)]">
            {t('findAssistants.filters.price')}
          </span>
        </div>

        <div className="flex items-center justify-between text-xs text-[var(--color-text-muted)]">
          <span>{t('findAssistants.filters.priceRange')}</span>
          <span className="rounded-lg bg-[var(--color-primary-soft)] px-2.5 py-1 font-semibold text-[var(--color-primary-text)]">
            {t('findAssistants.filters.priceRangeValue', {
              min: formattedMin,
              max: formattedMax,
            })}
          </span>
        </div>

        <div className="pt-1">
          <input
            id={`${idPrefix}-price-range`}
            type="range"
            min={PRICE_BOUNDS.min}
            max={PRICE_BOUNDS.max}
            step={PRICE_BOUNDS.step}
            value={filters.maxFee}
            aria-label={t('findAssistants.filters.priceSliderAria')}
            onChange={(event) => onUpdateFilter({ maxFee: Number(event.target.value) })}
            className="find-assistants-range"
            style={{ '--range-percent': `${sliderPercent}%` }}
          />
          <div className="mt-2 flex items-center justify-between text-[11px] text-[var(--color-text-subtle)]">
            {PRICE_BOUNDS.ticks.map((tick) => (
              <span key={tick}>
                {formatCurrency(tick, {
                  language: i18n.language,
                  minimumFractionDigits: 0,
                  maximumFractionDigits: 0,
                })}
              </span>
            ))}
          </div>
        </div>

        <p className="text-xs leading-relaxed text-[var(--color-text-subtle)]">
          {t('findAssistants.filters.feeNote')}
        </p>
      </div>

      {/* Action buttons */}
      <div className="grid grid-cols-2 gap-3 pt-1">
        <Button
          variant="outline"
          size="sm"
          onClick={onReset}
          className="w-full px-3 text-sm"
        >
          {t('findAssistants.filters.reset')}
        </Button>
        <Button
          variant="primary"
          size="sm"
          onClick={onApply}
          className="w-full px-3 text-sm"
        >
          {idPrefix === 'mobile'
            ? t('findAssistants.filters.showCount', {
                count: formatNumber(resultCount, { language: i18n.language }),
              })
            : t('findAssistants.filters.applyFilters')}
        </Button>
      </div>
    </div>
  );
}

export default FiltersPanel;
