import { ArrowUp } from 'lucide-react';
import { useTranslation } from 'react-i18next';

/**
 * Footer bar inside the main notifications card displaying visible count
 * and an accessible "Back to top" button.
 */
export function NotificationsFooter({
  visibleCount,
  totalCount,
  hasActiveFilters,
  onBackToTop,
}) {
  const { t } = useTranslation('dashboard');

  const countText = hasActiveFilters
    ? t('customerNotifications.footer.showingFiltered', {
        visible: visibleCount,
        total: totalCount,
      })
    : t('customerNotifications.footer.showingAll', {
        count: visibleCount,
      });

  return (
    <div className="flex flex-col gap-2.5 border-t border-[var(--color-divider)] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
      <p aria-live="polite" className="text-xs font-medium text-[var(--color-text-muted)] msw-num">
        {countText}
      </p>

      <button
        type="button"
        onClick={onBackToTop}
        className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-lg px-2 py-1 text-xs font-semibold text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-primary-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
      >
        <span>{t('customerNotifications.footer.backToTop')}</span>
        <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}

export default NotificationsFooter;
