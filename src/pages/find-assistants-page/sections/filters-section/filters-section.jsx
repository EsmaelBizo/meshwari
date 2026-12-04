import { useEffect } from 'react';
import { X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import FiltersPanel from './components/filters-panel';

/**
 * Responsive filter container:
 * - Desktop (lg+): persistent sticky sidebar card matching the Figma design.
 * - Mobile & Tablet (< lg): accessible slide-over drawer triggered from the results toolbar.
 */
export function FiltersSection({
  filters,
  serviceCounts,
  resultCount,
  activeFilterCount,
  isMobileDrawerOpen,
  onCloseMobileDrawer,
  onToggleService,
  onUpdateFilter,
  onReset,
  onApplyDesktop,
}) {
  const { t } = useTranslation(['services', 'common']);

  useEffect(() => {
    if (!isMobileDrawerOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onCloseMobileDrawer();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMobileDrawerOpen, onCloseMobileDrawer]);

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside
        aria-label={t('findAssistants.filters.ariaLabel')}
        className="hidden lg:block lg:w-[290px] xl:w-[300px] shrink-0"
      >
        <div className="sticky top-[112px] rounded-2xl border border-[var(--color-divider)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-sm)]">
          <FiltersPanel
            idPrefix="desktop"
            filters={filters}
            serviceCounts={serviceCounts}
            resultCount={resultCount}
            activeFilterCount={activeFilterCount}
            onToggleService={onToggleService}
            onUpdateFilter={onUpdateFilter}
            onReset={onReset}
            onApply={onApplyDesktop}
          />
        </div>
      </aside>

      {/* Mobile / Tablet slide-over filter drawer */}
      {isMobileDrawerOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label={t('findAssistants.filters.ariaLabel')}
        >
          <div
            className="fixed inset-0 bg-[var(--color-modal-backdrop)] backdrop-blur-[2px]"
            onClick={onCloseMobileDrawer}
            aria-hidden="true"
          />

          <div className="relative z-10 flex h-full w-full max-w-[360px] flex-col bg-[var(--color-surface)] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--color-divider)] px-5 py-4">
              <span className="font-display text-base font-bold text-[var(--color-text-primary)]">
                {t('findAssistants.filters.ariaLabel')}
              </span>
              <button
                type="button"
                onClick={onCloseMobileDrawer}
                aria-label={t('findAssistants.filters.closeFilters')}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-[var(--color-text-secondary)] hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-primary-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-5">
              <FiltersPanel
                idPrefix="mobile"
                filters={filters}
                serviceCounts={serviceCounts}
                resultCount={resultCount}
                activeFilterCount={activeFilterCount}
                onToggleService={onToggleService}
                onUpdateFilter={onUpdateFilter}
                onReset={onReset}
                onApply={onCloseMobileDrawer}
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default FiltersSection;
