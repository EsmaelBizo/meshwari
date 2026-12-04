import { useTranslation } from 'react-i18next';
import SettlementMobileCard from './components/settlement-mobile-card';
import SettlementRow from './components/settlement-row';

export function SettlementHistorySection({
  settlements,
  selectedSettlementId,
  onSelectSettlement,
}) {
  const { t } = useTranslation(['dashboard', 'common']);

  return (
    <section
      aria-labelledby="settlement-history-heading"
      className="rounded-[20px] border border-[var(--color-divider)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-xs)] sm:p-6"
    >
      {/* Header */}
      <div>
        <h2
          id="settlement-history-heading"
          className="font-display text-base font-bold text-[var(--color-text-primary)] sm:text-lg"
        >
          {t('earningsSettlements.history.heading')}
        </h2>
        <p className="mt-1 text-xs text-[var(--color-text-muted)] sm:text-[13px]">
          {t('earningsSettlements.history.subtitle')}
        </p>
      </div>

      {/* Desktop & Tablet Table View (md and above) */}
      <div className="mt-5 hidden overflow-x-auto rounded-xl border border-[var(--color-divider)]/80 md:block">
        <table className="w-full border-collapse text-start">
          <thead>
            <tr className="border-b border-[var(--color-divider)] bg-[var(--color-background-secondary)]/70 text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--color-text-muted)]">
              <th scope="col" className="py-3.5 ps-5 pe-4 text-start">
                {t('earningsSettlements.history.columns.settlement')}
              </th>
              <th scope="col" className="px-4 py-3.5 text-start">
                {t('earningsSettlements.history.columns.date')}
              </th>
              <th scope="col" className="px-4 py-3.5 text-start">
                {t('earningsSettlements.history.columns.amount')}
              </th>
              <th scope="col" className="py-3.5 ps-4 pe-5 text-start">
                {t('earningsSettlements.history.columns.status')}
              </th>
            </tr>
          </thead>
          <tbody>
            {settlements.map((settlement) => (
              <SettlementRow
                key={settlement.id}
                settlement={settlement}
                isSelected={selectedSettlementId === settlement.id}
                onSelect={onSelectSettlement}
              />
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Card Stack View (< md) */}
      <div className="mt-4 flex flex-col gap-3 md:hidden">
        {settlements.map((settlement) => (
          <SettlementMobileCard
            key={settlement.id}
            settlement={settlement}
            isSelected={selectedSettlementId === settlement.id}
            onSelect={onSelectSettlement}
          />
        ))}
      </div>
    </section>
  );
}

export default SettlementHistorySection;
