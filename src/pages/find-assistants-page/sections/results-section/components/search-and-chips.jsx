import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Button from '../../../../../components/ui/button';
import StatusDot from '../../../../../components/ui/status-dot';
import { formatNumber } from '../../../../../i18n/formatters';
import { QUICK_FILTERS } from '../../../data/assistants-data';

/**
 * Search bar + quick filter pills row.
 * Includes a responsive mobile/tablet "Filters" trigger button with active filter badge.
 */
export function SearchAndChips({
  searchInput,
  activeQuickFilter,
  activeFilterCount,
  onSearchChange,
  onSearchSubmit,
  onSelectQuickFilter,
  onOpenMobileFilters,
}) {
  const { t, i18n } = useTranslation(['services', 'common']);

  return (
    <div className="space-y-4">
      {/* Search bar */}
      <form
        onSubmit={onSearchSubmit}
        role="search"
        aria-label={t('findAssistants.search.ariaLabel')}
        className="flex flex-col gap-2.5 rounded-2xl border border-[var(--color-divider)] bg-[var(--color-surface)] p-2 shadow-[var(--shadow-sm)] sm:flex-row sm:items-center"
      >
        <div className="relative flex flex-1 items-center">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute start-3.5 h-5 w-5 text-[var(--color-text-subtle)]"
          />
          <input
            type="search"
            value={searchInput}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder={t('findAssistants.search.placeholder')}
            aria-label={t('findAssistants.search.inputAria')}
            className="min-h-[44px] w-full rounded-xl bg-transparent py-2.5 ps-11 pe-9 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-subtle)] focus:outline-none"
          />
          {searchInput && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label={t('findAssistants.search.clearAria')}
              className="absolute end-2 inline-flex h-7 w-7 items-center justify-center rounded-full text-[var(--color-text-subtle)] hover:bg-[var(--color-background-secondary)] hover:text-[var(--color-text-primary)] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <Button
          type="submit"
          variant="primary"
          size="sm"
          className="w-full shrink-0 rounded-xl px-5 sm:w-auto"
        >
          {t('findAssistants.search.submitButton')}
        </Button>
      </form>

      {/* Quick filter pills + mobile filter button */}
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={onOpenMobileFilters}
          className="inline-flex min-h-[38px] items-center gap-2 rounded-full border border-[var(--color-primary-border)]/30 bg-[var(--color-surface)] px-4 py-1.5 text-sm font-semibold text-[var(--color-primary-text)] transition-colors hover:bg-[var(--color-primary-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] lg:hidden cursor-pointer"
        >
          <SlidersHorizontal className="h-4 w-4" />
          <span>{t('findAssistants.search.mobileFiltersButton')}</span>
          {activeFilterCount > 0 && (
            <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[var(--color-primary)] px-1.5 text-xs font-bold text-white">
              {formatNumber(activeFilterCount, { language: i18n.language })}
            </span>
          )}
        </button>

        <div
          role="group"
          aria-label={t('findAssistants.quickFilters.ariaLabel')}
          className="find-assistants-no-scrollbar flex flex-1 items-center gap-2 overflow-x-auto py-0.5 sm:flex-wrap sm:overflow-visible"
        >
          {QUICK_FILTERS.map((chip) => {
            const isActive = activeQuickFilter === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => onSelectQuickFilter(chip.id)}
                className={`inline-flex min-h-[38px] shrink-0 items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer ${
                  isActive
                    ? 'border-[var(--color-primary-border)]/35 bg-[var(--color-primary-soft-hover)] font-semibold text-[var(--color-primary-text)]'
                    : 'border-[var(--color-border)]/90 bg-[var(--color-surface)] text-[var(--color-text-primary)] hover:border-[var(--color-primary-border)]/40 hover:bg-[var(--color-background)] hover:text-[var(--color-primary-text)]'
                }`}
              >
                {chip.hasStatusDot && <StatusDot size="sm" />}
                <span>
                  {t(`findAssistants.quickFilters.${chip.id}`, {
                    defaultValue: chip.label,
                  })}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default SearchAndChips;
