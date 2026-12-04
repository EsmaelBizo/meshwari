import { useTranslation } from 'react-i18next';
import { RotateCcw } from 'lucide-react';
import { formatDate, formatNumber } from '../../../../i18n/formatters';
import SettlementStatusBadge from '../../components/settlement-status-badge';
import { formatCurrency } from '../../data/earnings-settlements-data';

export function EarningsBreakdownSection({
  defaultBreakdown,
  selectedSettlement,
  onClearSelection,
  onOpenSettings,
}) {
  const { t, i18n } = useTranslation(['dashboard', 'common']);
  const language = i18n.resolvedLanguage || i18n.language;
  const isSingleSettlement = Boolean(selectedSettlement);

  const breakdown = isSingleSettlement
    ? {
        taskPayments: selectedSettlement.taskPayments,
        approvedExpenses: selectedSettlement.approvedExpenses,
        adjustments: selectedSettlement.adjustments,
        total: selectedSettlement.amount,
      }
    : defaultBreakdown;

  const formattedSelectedDate =
    isSingleSettlement && selectedSettlement.isoDate
      ? formatDate(selectedSettlement.isoDate, {
          language,
          month: 'short',
          day: 'numeric',
        })
      : selectedSettlement?.date || '';

  return (
    <aside
      aria-labelledby="earnings-breakdown-heading"
      className="flex flex-col justify-between rounded-[20px] border border-[var(--color-divider)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-xs)] sm:p-6 lg:sticky lg:top-6"
    >
      <div>
        {/* Card Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2
              id="earnings-breakdown-heading"
              className="font-display text-base font-bold text-[var(--color-text-primary)] sm:text-lg"
            >
              {t('earningsSettlements.breakdown.heading')}
            </h2>
            <p className="mt-1 text-xs text-[var(--color-text-muted)] sm:text-[13px]">
              {isSingleSettlement
                ? t('earningsSettlements.breakdown.subtitleSingle', {
                    id: selectedSettlement.id,
                    date: formattedSelectedDate,
                  })
                : t('earningsSettlements.breakdown.subtitleAll')}
            </p>
          </div>

          <span
            aria-hidden="true"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-soft)]"
          />
        </div>

        {/* Active Context Pill when inspecting a specific settlement */}
        {isSingleSettlement && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--color-divider)] bg-[var(--color-background-secondary)] px-3 py-2">
            <div className="flex items-center gap-2">
              <span
                dir="ltr"
                className="text-xs font-bold text-[var(--color-text-primary)] msw-ltr-isolate"
              >
                {selectedSettlement.id}
              </span>
              <SettlementStatusBadge status={selectedSettlement.status} />
            </div>

            <button
              type="button"
              onClick={onClearSelection}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-[var(--color-primary-text)] transition-colors hover:bg-[var(--color-surface)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)]"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>{t('earningsSettlements.breakdown.allSettlements')}</span>
            </button>
          </div>
        )}

        {/* Line Items */}
        <dl className="mt-5 space-y-3 text-xs sm:text-[13px]">
          <div className="flex items-center justify-between gap-4">
            <dt className="text-[var(--color-text-muted)]">
              {t('earningsSettlements.breakdown.taskPayments')}
            </dt>
            <dd dir="ltr" className="font-semibold text-[var(--color-text-primary)] tabular-nums msw-ltr-isolate">
              {formatCurrency(breakdown.taskPayments, { language })}
            </dd>
          </div>

          <div className="flex items-center justify-between gap-4">
            <dt className="text-[var(--color-text-muted)]">
              {t('earningsSettlements.breakdown.approvedExpenses')}
            </dt>
            <dd dir="ltr" className="font-semibold text-[var(--color-text-primary)] tabular-nums msw-ltr-isolate">
              {formatCurrency(breakdown.approvedExpenses, { language })}
            </dd>
          </div>

          <div className="flex items-center justify-between gap-4">
            <dt className="text-[var(--color-text-muted)]">
              {t('earningsSettlements.breakdown.adjustments')}
            </dt>
            <dd dir="ltr" className="font-semibold text-[var(--color-text-primary)] tabular-nums msw-ltr-isolate">
              {formatCurrency(breakdown.adjustments, { language })}
            </dd>
          </div>
        </dl>

        {/* Total Row */}
        <div className="mt-5 flex items-baseline justify-between gap-4 border-t border-[var(--color-divider)] pt-4">
          <p className="text-sm font-bold text-[var(--color-text-primary)]">
            {isSingleSettlement
              ? t('earningsSettlements.breakdown.settlementTotal')
              : t('earningsSettlements.breakdown.totalEarnings')}
          </p>
          <p
            dir="ltr"
            className="font-display text-2xl font-bold tracking-[-0.02em] text-[var(--color-text-primary)] tabular-nums sm:text-[26px] msw-ltr-isolate"
          >
            {formatCurrency(breakdown.total, { language })}
          </p>
        </div>

        {/* Linked Tasks List when a specific settlement is selected */}
        {isSingleSettlement && selectedSettlement.tasks?.length > 0 && (
          <div className="mt-4 rounded-xl border border-[var(--color-divider)] bg-[var(--color-background)] p-3.5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--color-text-muted)]">
              {t('earningsSettlements.breakdown.includedTasks', {
                count: formatNumber(selectedSettlement.tasks.length, { language }),
              })}
            </p>
            <ul className="mt-2.5 space-y-2">
              {selectedSettlement.tasks.map((task) => (
                <li
                  key={task.id}
                  className="flex items-start justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-[var(--color-text-primary)]">
                      {t(`earningsSettlements.mock.tasks.${task.id}`, {
                        defaultValue: task.title,
                      })}
                    </p>
                    <p dir="ltr" className="text-start text-[11px] text-[var(--color-text-subtle)] msw-ltr-isolate">
                      {task.id}
                    </p>
                  </div>
                  <span
                    dir="ltr"
                    className="shrink-0 font-semibold text-[var(--color-text-primary)] tabular-nums msw-ltr-isolate"
                  >
                    {formatCurrency(task.fee + task.expense, { language })}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Illustrative Figures Notice */}
        <div className="mt-5 rounded-xl bg-[var(--color-primary-soft)] px-4 py-3.5">
          <p className="text-xs font-semibold text-[var(--color-text-primary)]">
            {t('earningsSettlements.breakdown.illustrativeTitle')}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-[var(--color-text-secondary)]">
            {t('earningsSettlements.breakdown.illustrativeDescription')}
          </p>
        </div>
      </div>

      {/* Action Footer */}
      <div className="mt-5">
        <button
          type="button"
          onClick={onOpenSettings}
          className="inline-flex min-h-[38px] cursor-pointer items-center justify-center rounded-xl border border-[var(--color-divider)] bg-[var(--color-surface)] px-4 py-2 text-xs font-semibold text-[var(--color-text-primary)] transition-colors hover:border-[var(--color-border-strong)] hover:bg-[var(--color-hover-bg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)]"
        >
          {t('earningsSettlements.breakdown.viewSettings')}
        </button>
      </div>
    </aside>
  );
}

export default EarningsBreakdownSection;
