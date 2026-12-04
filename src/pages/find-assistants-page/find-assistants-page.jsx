import { useRef, useState } from 'react';
import { X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Reveal from '../../components/shared/reveal';
import { formatNumber } from '../../i18n/formatters';
import { MOCK_ASSISTANTS } from './data/assistants-data';
import { useAssistantFilters } from './hooks/use-assistant-filters';
import CustomerHeaderSection from './sections/customer-header-section/customer-header-section';
import FiltersSection from './sections/filters-section/filters-section';
import ResultsSection from './sections/results-section/results-section';
import './find-assistants-page.css';

/**
 * FindAssistantsPage — Customer assistant discovery & filtering interface.
 */
export function FindAssistantsPage({
  showHeader = true,
  assistants = MOCK_ASSISTANTS,
  isLoading = false,
  onSelectAssistant,
  onViewFullProfile,
}) {
  const { t, i18n } = useTranslation(['services', 'common']);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  const [notice, setNotice] = useState('');
  const resultsTopRef = useRef(null);

  const {
    filters,
    searchInput,
    activeQuickFilter,
    serviceCounts,
    filteredAssistants,
    paginatedAssistants,
    currentPage,
    totalPages,
    activeFilterChips,
    activeFilterCount,
    setCurrentPage,
    updateFilter,
    toggleService,
    selectQuickFilter,
    handleSearchInputChange,
    handleSearchSubmit,
    resetAllFilters,
  } = useAssistantFilters(assistants);

  const showTransientNotice = (message) => {
    setNotice(message);
  };

  const handlePageChange = (nextPage) => {
    setCurrentPage(nextPage);
    if (resultsTopRef.current) {
      resultsTopRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleApplyDesktop = () => {
    if (resultsTopRef.current) {
      resultsTopRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    const formattedCount = formatNumber(filteredAssistants.length, {
      language: i18n.language,
    });
    showTransientNotice(
      filteredAssistants.length === 1
        ? t('findAssistants.filtersAppliedSingular', { count: formattedCount })
        : t('findAssistants.filtersApplied', { count: formattedCount })
    );
  };

  return (
    <div className="min-h-screen bg-[var(--color-background)] text-[var(--color-text-primary)]">
      {showHeader && <CustomerHeaderSection onDemoNavigate={showTransientNotice} />}

      <main
        id="find-assistants-main"
        className="mx-auto max-w-[1200px] px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-7"
      >
        {/* Page Heading */}
        <Reveal className="mb-7 lg:mb-9">
          <h1 className="msw-page-title text-2xl font-bold leading-[var(--leading-page-title)] tracking-[var(--tracking-display)] text-[var(--color-text-primary)] sm:text-3xl lg:text-[34px]">
            {t('findAssistants.pageTitle')}
          </h1>
          <p className="mt-2 text-sm text-[var(--color-text-muted)] sm:text-[15px]">
            {t('findAssistants.pageSubtitle')}
          </p>
        </Reveal>

        {/* Optional lightweight status banner for demo navigation / filter confirmation */}
        {notice && (
          <div
            role="status"
            className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-[var(--color-primary-border)]/20 bg-[var(--color-primary-soft)] px-4 py-3 text-xs font-medium text-[var(--color-text-primary)] sm:text-sm"
          >
            <span>{notice}</span>
            <button
              type="button"
              onClick={() => setNotice('')}
              aria-label={t('findAssistants.dismissNotice')}
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-glass)] hover:text-[var(--color-primary-text)] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Two-column responsive layout: Sticky Sidebar (lg+) + Results Column */}
        <div
          ref={resultsTopRef}
          className="flex flex-col gap-5 lg:flex-row lg:items-start lg:gap-6"
        >
          <FiltersSection
            filters={filters}
            serviceCounts={serviceCounts}
            resultCount={filteredAssistants.length}
            activeFilterCount={activeFilterCount}
            isMobileDrawerOpen={isMobileDrawerOpen}
            onCloseMobileDrawer={() => setIsMobileDrawerOpen(false)}
            onToggleService={toggleService}
            onUpdateFilter={updateFilter}
            onReset={resetAllFilters}
            onApplyDesktop={handleApplyDesktop}
          />

          <ResultsSection
            searchInput={searchInput}
            activeQuickFilter={activeQuickFilter}
            activeFilterChips={activeFilterChips}
            activeFilterCount={activeFilterCount}
            sortBy={filters.sortBy}
            assistants={paginatedAssistants}
            totalFilteredCount={filteredAssistants.length}
            currentPage={currentPage}
            totalPages={totalPages}
            isLoading={isLoading}
            onSearchChange={handleSearchInputChange}
            onSearchSubmit={handleSearchSubmit}
            onSelectQuickFilter={selectQuickFilter}
            onSortChange={(sortBy) => updateFilter({ sortBy })}
            onOpenMobileFilters={() => setIsMobileDrawerOpen(true)}
            onResetAll={resetAllFilters}
            onPageChange={handlePageChange}
            onSelectAssistant={onSelectAssistant}
            onViewFullProfile={onViewFullProfile}
          />
        </div>
      </main>
    </div>
  );
}

export default FindAssistantsPage;
