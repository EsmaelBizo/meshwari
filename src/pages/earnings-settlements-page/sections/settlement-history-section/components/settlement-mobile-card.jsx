import { useTranslation } from 'react-i18next';
import { ChevronRight } from 'lucide-react';
import { formatDate } from '../../../../../i18n/formatters';
import SettlementStatusBadge from '../../../components/settlement-status-badge';
import { formatCurrency } from '../../../data/earnings-settlements-data';

/**
 * Purpose-built mobile card layout (< md) for Settlement History so small screens
 * never require horizontal table scrolling.
 */
export function SettlementMobileCard({ settlement, isSelected, onSelect }) {
  const { t, i18n } = useTranslation(['dashboard', 'common']);
  const language = i18n.resolvedLanguage || i18n.language;

  const formattedDate = settlement.isoDate
    ? formatDate(settlement.isoDate, {
        language,
        month: 'short',
        day: 'numeric',
      })
    : settlement.date || '—';

  return (
    <button
      type="button"
      aria-pressed={isSelected}
      onClick={() => onSelect(settlement.id)}
      className={`w-full rounded-xl border p-4 text-start transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer ${
        isSelected
          ? 'border-[var(--color-primary-border)] bg-[var(--color-primary-soft)] shadow-[0_6px_18px_rgba(0,109,103,0.08)]'
          : 'border-[var(--color-divider)] bg-[var(--color-surface)] hover:border-[var(--color-primary-border)]/40 hover:bg-[var(--color-background)]'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p dir="ltr" className="inline-block text-sm font-bold text-[var(--color-text-primary)] msw-ltr-isolate">
            {settlement.id}
          </p>
          <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
            {formattedDate} ·{' '}
            {t('earningsSettlements.history.completedTasks', {
              count: settlement.completedTasksCount,
            })}
          </p>
        </div>

        <p dir="ltr" className="font-display text-lg font-extrabold text-[var(--color-text-primary)] tabular-nums msw-ltr-isolate">
          {formatCurrency(settlement.amount, { language })}
        </p>
      </div>

      <div className="mt-3 flex items-center justify-between gap-2 border-t border-[var(--color-divider)]/80 pt-3">
        <SettlementStatusBadge status={settlement.status} />

        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-primary-text)]">
          <span>
            {isSelected
              ? t('earningsSettlements.history.selected')
              : t('earningsSettlements.history.viewBreakdown')}
          </span>
          <ChevronRight className="h-3.5 w-3.5 msw-rtl-flip" aria-hidden="true" />
        </span>
      </div>
    </button>
  );
}

export default SettlementMobileCard;
