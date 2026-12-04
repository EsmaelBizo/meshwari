import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { formatNumber } from '../../../../../i18n/formatters';

/**
 * Accessible pagination bar matching the Figma design (< 1 2 3 >).
 */
export function AssistantPagination({ currentPage, totalPages, onPageChange }) {
  const { t, i18n } = useTranslation(['services', 'common']);

  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, index) => index + 1);

  return (
    <nav
      aria-label={t('findAssistants.pagination.ariaLabel')}
      className="mt-8 flex items-center justify-center gap-2"
    >
      <button
        type="button"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage <= 1}
        aria-label={t('findAssistants.pagination.previous')}
        className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--color-divider)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] transition-colors hover:border-[var(--color-primary-border)]/50 hover:text-[var(--color-primary-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
      >
        <ChevronLeft className="msw-rtl-flip h-4 w-4" />
      </button>

      {pages.map((page) => {
        const isCurrent = page === currentPage;
        const formattedPage = formatNumber(page, { language: i18n.language });
        return (
          <button
            key={page}
            type="button"
            onClick={() => onPageChange(page)}
            aria-label={t('findAssistants.pagination.pageAria', {
              page: formattedPage,
            })}
            aria-current={isCurrent ? 'page' : undefined}
            className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer ${
              isCurrent
                ? 'border-[var(--color-primary-border)] bg-[var(--color-primary)] text-white shadow-[var(--shadow-brand)]'
                : 'border-[var(--color-divider)] bg-[var(--color-surface)] text-[var(--color-text-primary)] hover:border-[var(--color-primary-border)]/50 hover:bg-[var(--color-primary-soft)]/50 hover:text-[var(--color-primary-text)]'
            }`}
          >
            {formattedPage}
          </button>
        );
      })}

      <button
        type="button"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage >= totalPages}
        aria-label={t('findAssistants.pagination.next')}
        className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--color-divider)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] transition-colors hover:border-[var(--color-primary-border)]/50 hover:text-[var(--color-primary-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
      >
        <ChevronRight className="msw-rtl-flip h-4 w-4" />
      </button>
    </nav>
  );
}

export default AssistantPagination;
