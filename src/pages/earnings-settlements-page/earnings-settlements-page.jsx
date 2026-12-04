import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Reveal from '../../components/shared/reveal';
import {
  useMySettlements,
  useMyWallet,
  useRequestSettlement,
  useWalletTransactions,
} from '../../hooks/wallet/use-wallet';
import { centsToUnits, formatDate } from '../../i18n/formatters';
import PayoutSettingsModal from './components/payout-settings-modal';
import { PAYOUT_ACCOUNT } from './data/earnings-settlements-data';
import EarningsBreakdownSection from './sections/earnings-breakdown-section/earnings-breakdown-section';
import EarningsHeaderSection from './sections/earnings-header-section/earnings-header-section';
import EarningsSummarySection from './sections/earnings-summary-section/earnings-summary-section';
import SettlementHistorySection from './sections/settlement-history-section/settlement-history-section';
import { exportSettlementsToCsv } from './utils/export-statement-csv';

/**
 * Assistant Earnings & Settlements interface connected to:
 * - GET /wallet
 * - GET /wallet/transactions
 * - GET /wallet/settlements
 * - POST /wallet/settlements
 */
export function EarningsSettlementsPage() {
  const { t, i18n } = useTranslation(['dashboard', 'common']);
  const lang = i18n.resolvedLanguage || i18n.language;

  const walletQuery = useMyWallet();
  const transactionsQuery = useWalletTransactions({ page: 1, limit: 20 });
  const settlementsQuery = useMySettlements({ page: 1, limit: 20 });
  const requestSettlementMutation = useRequestSettlement();

  const [selectedSettlementId, setSelectedSettlementId] = useState(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [exportedCount, setExportedCount] = useState(null);

  const settlements = useMemo(() => {
    const items = settlementsQuery.data?.items || [];
    return items.map((item) => {
      const amountUnits = centsToUnits(item.amount ?? 0);
      return {
        id: String(item.id),
        reference: `STL-${item.id}`,
        isoDate: item.createdAt || '',
        date: item.createdAt ? formatDate(item.createdAt, { language: lang }) : '—',
        amount: amountUnits,
        completedTasksCount: Number(item.completedTasksCount ?? item.tasksCount ?? 0),
        taskPayments: centsToUnits(item.taskPayments ?? item.amount ?? 0),
        approvedExpenses: centsToUnits(item.approvedExpenses ?? 0),
        adjustments: centsToUnits(item.adjustments ?? 0),
        status: String(item.status || 'PENDING').toLowerCase(),
        method: item.method || t('bookingPayment.methods.shamCash.title'),
        raw: item,
      };
    });
  }, [settlementsQuery.data, lang, t]);

  const summary = useMemo(() => {
    const balanceCents = Number(walletQuery.data?.balance ?? 0);
    const pendingCents = settlements
      .filter((s) => s.status === 'pending')
      .reduce((acc, s) => acc + Math.round(s.amount * 100), 0);
    const paidCents = settlements
      .filter((s) => s.status === 'paid')
      .reduce((acc, s) => acc + Math.round(s.amount * 100), 0);

    return {
      recordedEarnings: centsToUnits(balanceCents),
      pendingSettlement: centsToUnits(pendingCents),
      paidOut: centsToUnits(paidCents),
      balanceCents,
    };
  }, [settlements, walletQuery.data]);

  const breakdown = useMemo(() => {
    const txItems = transactionsQuery.data?.items || [];
    const grossCents = txItems
      .filter((tx) => tx.type === 'EARNING')
      .reduce((sum, tx) => sum + Number(tx.amount ?? 0), 0);
    const commissionCents = txItems
      .filter((tx) => tx.type === 'COMMISSION')
      .reduce((sum, tx) => sum + Math.abs(Number(tx.amount ?? 0)), 0);

    const taskPayments = centsToUnits(grossCents);
    const adjustments = -centsToUnits(commissionCents);
    const total = centsToUnits(Math.max(0, grossCents - commissionCents));

    return {
      taskPayments,
      approvedExpenses: 0,
      adjustments,
      total,
      grossEarnings: taskPayments,
      platformFee: centsToUnits(commissionCents),
      netEarnings: total,
    };
  }, [transactionsQuery.data]);

  const selectedSettlement = useMemo(() => {
    if (!selectedSettlementId) return null;
    return (
      settlements.find((item) => item.id === selectedSettlementId) || null
    );
  }, [selectedSettlementId, settlements]);

  const handleSelectSettlement = (settlementId) => {
    setSelectedSettlementId((prev) =>
      prev === settlementId ? null : settlementId
    );
  };

  const handleExportStatement = () => {
    const count = exportSettlementsToCsv(settlements, t);
    setExportedCount(count);
  };

  const exportNotice =
    exportedCount !== null
      ? t('earningsSettlements.header.exportNotice', { count: exportedCount })
      : '';

  return (
    <div className="min-h-screen bg-[var(--color-background)] text-[var(--color-text-primary)]">
      <div className="mx-auto max-w-[1200px] px-4 py-6 sm:px-6 sm:py-7 lg:px-8 lg:py-8">
        <EarningsHeaderSection
          onExport={handleExportStatement}
          canExport={settlements.length > 0}
          exportNotice={exportNotice}
          onDismissExportNotice={() => setExportedCount(null)}
        />

        <div className="mt-6">
          <EarningsSummarySection
            summary={summary}
            payoutAccount={PAYOUT_ACCOUNT}
            onRequestSettlement={
              summary.balanceCents > 0
                ? () => requestSettlementMutation.mutate(summary.balanceCents)
                : undefined
            }
            isRequestingSettlement={requestSettlementMutation.isPending}
          />
        </div>

        <Reveal
          delay={1}
          className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-12"
        >
          <div className="lg:col-span-8">
            <SettlementHistorySection
              settlements={settlements}
              selectedSettlementId={selectedSettlementId}
              onSelectSettlement={handleSelectSettlement}
            />
          </div>

          <div className="lg:col-span-4">
            <EarningsBreakdownSection
              defaultBreakdown={breakdown}
              selectedSettlement={selectedSettlement}
              onClearSelection={() => setSelectedSettlementId(null)}
              onOpenSettings={() => setIsSettingsOpen(true)}
            />
          </div>
        </Reveal>
      </div>

      <PayoutSettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        payoutAccount={PAYOUT_ACCOUNT}
      />
    </div>
  );
}

export default EarningsSettlementsPage;
