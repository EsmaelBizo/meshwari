import { useState } from 'react';
import { ArrowUpDown, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { formatNumber } from '../../../../i18n/formatters';
import { PAGE_SIZE, SORT_OPTIONS } from '../../data/assistants-data';
import AssistantCard from './components/assistant-card';
import MascotLoader from '../../../../components/shared/mascot-loader/mascot-loader';
import AssistantCardSkeleton from './components/assistant-card-skeleton';
import AssistantEmptyState from './components/assistant-empty-state';
import AssistantPagination from './components/assistant-pagination';
import AssistantProfileModal from './components/assistant-profile-modal';
import SearchAndChips from './components/search-and-chips';

/**
 * Main results column containing search, quick filter chips, results toolbar,
 * active filter pills, responsive 1/2/3-column assistant grid, pagination, and modal.
 */
export function ResultsSection({
  searchInput,
  activeQuickFilter,
  activeFilterChips,
  activeFilterCount,
  sortBy,
  assistants,
  totalFilteredCount,
  currentPage,
  totalPages,
  isLoading = false,
  onSearchChange,
  onSearchSubmit,
  onSelectQuickFilter,
  onSortChange,
  onOpenMobileFilters,
  onResetAll,
  onPageChange,
  onSelectAssistant,
  onViewFullProfile,
}) {
  const { t, i18n } = useTranslation(['services', 'common']);
  const [selectedProfile, setSelectedProfile] = useState(null);

  const startIndex = totalFilteredCount === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const endIndex = Math.min(currentPage * PAGE_SIZE, totalFilteredCount);

  const formattedStart = formatNumber(startIndex, { language: i18n.language });
  const formattedEnd = formatNumber(endIndex, { language: i18n.language });
  const formattedTotal = formatNumber(totalFilteredCount, { language: i18n.language });

  return (
    <section aria-label={t('findAssistants.results.sectionAria')} className="min-w-0 flex-1">
      <SearchAndChips
        searchInput={searchInput}
        activeQuickFilter={activeQuickFilter}
        activeFilterCount={activeFilterCount}
        onSearchChange={onSearchChange}
        onSearchSubmit={onSearchSubmit}
        onSelectQuickFilter={onSelectQuickFilter}
        onOpenMobileFilters={onOpenMobileFilters}
      />

      {/* Results count + Sort toolbar */}
      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-[var(--color-text-muted)]" aria-live="polite">
          {isLoading
            ? t('findAssistants.results.loading')
            : totalFilteredCount === 0
              ? t('findAssistants.results.zeroMatches')
              : totalFilteredCount === 1
                ? t('findAssistants.results.showingRangeSingular', {
                    start: formattedStart,
                    end: formattedEnd,
                    total: formattedTotal,
                  })
                : t('findAssistants.results.showingRange', {
                    start: formattedStart,
                    end: formattedEnd,
                    total: formattedTotal,
                  })}
        </p>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <ArrowUpDown className="h-3.5 w-3.5 text-[var(--color-text-subtle)]" aria-hidden="true" />
          <label htmlFor="assistants-sort" className="text-xs font-medium text-[var(--color-text-muted)]">
            {t('findAssistants.sort.label')}
          </label>
          <select
            id="assistants-sort"
            value={sortBy}
            onChange={(event) => onSortChange(event.target.value)}
            className="min-h-[36px] rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--color-text-primary)] hover:border-[var(--color-primary-border)]/60 focus:border-[var(--color-primary-border)] focus:outline-none focus:ring-2 focus:ring-[var(--color-focus-ring)]/20 cursor-pointer"
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {t(`findAssistants.sort.${option.value}`, {
                  defaultValue: option.label,
                })}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Active filter pills */}
      {activeFilterChips.length > 0 && (
        <div
          aria-label={t('findAssistants.chips.ariaLabel')}
          className="mt-3 flex flex-wrap items-center gap-2"
        >
          {activeFilterChips.map((chip) => (
            <button
              key={chip.id}
              type="button"
              onClick={chip.onRemove}
              aria-label={t('findAssistants.chips.removeAria', { label: chip.label })}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-primary-border)]/20 bg-[var(--color-primary-soft)] px-3 py-1 text-xs font-medium text-[var(--color-primary-text)] transition-colors hover:bg-[var(--color-primary-soft-hover)] cursor-pointer"
            >
              <span>{chip.label}</span>
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ))}
          <button
            type="button"
            onClick={onResetAll}
            className="px-2 py-1 text-xs font-semibold text-[var(--color-text-muted)] hover:text-[var(--color-primary-text)] hover:underline cursor-pointer"
          >
            {t('findAssistants.chips.clearAll')}
          </button>
        </div>
      )}

      {/* Cards grid / Skeleton / Empty state */}
      <div className="mt-5">
        {isLoading ? (
          <div className="space-y-6">
            <MascotLoader
              isLoading={isLoading}
              size="medium"
              message={t('common:actions.loading')}
              className="py-4"
            />
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: PAGE_SIZE }).map((_, index) => (
                <AssistantCardSkeleton key={index} />
              ))}
            </div>
          </div>
        ) : assistants.length === 0 ? (
          <AssistantEmptyState onReset={onResetAll} />
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {assistants.map((assistant) => (
              <AssistantCard
                key={assistant.id}
                assistant={assistant}
                onViewProfile={setSelectedProfile}
              />
            ))}
          </div>
        )}
      </div>

      {/* Pagination */}
      {!isLoading && (
        <AssistantPagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={onPageChange}
        />
      )}

      {/* Profile Preview Modal */}
      <AssistantProfileModal
        assistant={selectedProfile}
        onClose={() => setSelectedProfile(null)}
        onSelectAssistant={onSelectAssistant}
        onViewFullProfile={onViewFullProfile}
      />
    </section>
  );
}

export default ResultsSection;
