import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Eye,
  Loader2,
  Receipt,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Wallet,
  XCircle,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { getPersonDisplayName } from '../../../../components/auth/auth-navigation';
import Badge from '../../../../components/ui/badge';
import Button from '../../../../components/ui/button';
import Card from '../../../../components/ui/card';
import EmptyState from '../../../../components/ui/empty-state';
import Modal from '../../../../components/ui/modal';
import { useProtectedImage } from '../../../../hooks/use-protected-image';
import {
  useApprovePayment,
  usePaymentsList,
  useRejectPayment,
} from '../../../../hooks/payments/use-payments';
import { formatCents, formatDate } from '../../../../i18n/formatters';
import { getLocalizedApiErrorMessage } from '../../../../services/api/error-handler';
import { PAYMENT_ENDPOINTS } from '../../../../services/api/payments.api';
import AdminKpiCard from '../../components/admin-kpi-card';
import AdminPagination from '../../components/admin-pagination';
import AdminStatusBadge from '../../components/admin-status-badge';
import {
  useAdminFinanceSummary,
  useAdminFinanceTransactions,
  useAdminQuality,
  useAdminSettlementsList,
  useAdminSettlementsSummary,
  usePaySettlement,
} from '../../hooks/use-admin-dashboard';
import { useAdminHeader } from '../../layouts/admin-layout/admin-header-store';
import { mapAdminTransactionRow } from '../../utils/admin-mappers';
import { downloadCsvFile } from '../../utils/export-csv';

function PaymentProofPreview({ paymentId }) {
  const { t } = useTranslation('admin');
  const { url, isLoading, error } = useProtectedImage(
    paymentId ? PAYMENT_ENDPOINTS.PROOF(paymentId) : '',
    Boolean(paymentId)
  );

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center rounded-2xl border border-[var(--color-divider)] bg-[var(--color-background-secondary)]">
        <Loader2 className="h-6 w-6 animate-spin text-[var(--color-text-muted)]" aria-hidden="true" />
      </div>
    );
  }

  if (error || !url) {
    return (
      <div className="flex h-48 items-center justify-center rounded-2xl border border-[var(--color-divider)] bg-[var(--color-background-secondary)] px-4 text-center text-xs text-[var(--color-error)]">
        {t('finance.paymentsQueue.proofError')}
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--color-divider)] bg-[var(--color-background-secondary)]">
      <img
        src={url}
        alt={t('finance.paymentsQueue.proofModalTitle', { id: paymentId })}
        className="mx-auto max-h-96 w-full object-contain"
      />
    </div>
  );
}

export function FinanceQualityPage() {
  const { t, i18n } = useTranslation(['admin', 'common']);
  const language = i18n.resolvedLanguage || i18n.language;
  const { setHeaderConfig } = useAdminHeader();

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [isRuleModalOpen, setIsRuleModalOpen] = useState(false);
  const [reconcileNotice, setReconcileNotice] = useState(false);
  const [actionBanner, setActionBanner] = useState(null);

  const [proofPayment, setProofPayment] = useState(null);
  const [rejectTargetPayment, setRejectTargetPayment] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [rejectReasonError, setRejectReasonError] = useState('');

  const financeSummaryQuery = useAdminFinanceSummary(30);
  const settlementsSummaryQuery = useAdminSettlementsSummary();
  const financeTxnsQuery = useAdminFinanceTransactions({
    page: currentPage,
    limit: 20,
    type: typeFilter !== 'all' ? typeFilter.toUpperCase() : undefined,
  });
  const qualityQuery = useAdminQuality({ page: 1, limit: 10 });
  const pendingPaymentsQuery = usePaymentsList({ status: 'PENDING', page: 1, limit: 10 });
  const approvePaymentMutation = useApprovePayment();
  const rejectPaymentMutation = useRejectPayment();
  const pendingSettlementsQuery = useAdminSettlementsList({ status: 'PENDING', page: 1, limit: 10 });
  const paySettlementMutation = usePaySettlement();

  const financeSummary = financeSummaryQuery.data || {};
  const settlementsSummary = settlementsSummaryQuery.data;
  const qualityData = qualityQuery.data || {};

  const paidSettlementCents = Array.isArray(settlementsSummary)
    ? settlementsSummary
        .filter((row) => String(row?.status || '').toUpperCase() === 'PAID')
        .reduce((sum, row) => sum + Number(row?._sum?.amount ?? 0), 0)
    : Number(settlementsSummary?.totalPaid ?? settlementsSummary?.paidAmount ?? 0);

  const platformFeesCents = Number(
    financeSummary.platformFeesCents ??
      financeSummary.platformFees ??
      financeSummary.totalCommission ??
      0
  );
  const payoutsCents = Number(
    financeSummary.assistantPayoutsCents ??
      financeSummary.assistantEarnings ??
      financeSummary.totalEarnings ??
      paidSettlementCents
  );
  const grossDistributionCents = Number(
    financeSummary.grossVolumeCents ??
      financeSummary.totalGross ??
      financeSummary.gmv ??
      payoutsCents + platformFeesCents
  );
  const payoutsPct =
    grossDistributionCents > 0
      ? Math.min(100, Math.round((payoutsCents / grossDistributionCents) * 100))
      : 0;
  const feesPct =
    grossDistributionCents > 0
      ? Math.min(100, Math.round((platformFeesCents / grossDistributionCents) * 100))
      : 0;

  const pendingPayments = useMemo(
    () => (Array.isArray(pendingPaymentsQuery.data?.items) ? pendingPaymentsQuery.data.items : []),
    [pendingPaymentsQuery.data]
  );
  const pendingSettlements = useMemo(
    () =>
      Array.isArray(pendingSettlementsQuery.data?.items)
        ? pendingSettlementsQuery.data.items
        : [],
    [pendingSettlementsQuery.data]
  );
  const pendingSettlementsCount =
    pendingSettlementsQuery.data?.total ?? pendingSettlements.length;

  const mappedTxns = useMemo(
    () =>
      (financeTxnsQuery.data?.items || []).map((tx) =>
        mapAdminTransactionRow(tx, language, {
          assistant: t('admin:roles.ASSISTANT'),
        })
      ),
    [financeTxnsQuery.data, language, t]
  );

  const filteredTxns = useMemo(() => {
    const q = search.trim().toLowerCase();
    return mappedTxns.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.txnRef.toLowerCase().includes(q) ||
        item.booking.toLowerCase().includes(q) ||
        item.customer.toLowerCase().includes(q) ||
        item.assistant.toLowerCase().includes(q)
      );
    });
  }, [mappedTxns, search, statusFilter]);

  const txnsServerTotal = financeTxnsQuery.data?.total ?? filteredTxns.length;
  const txnsTotalPages = financeTxnsQuery.data?.totalPages || 1;

  const handleExport = useCallback(() => {
    downloadCsvFile(
      'meshwari-finance-transactions.csv',
      [
        'Txn Ref',
        'Booking',
        'Date',
        'Type',
        'Customer',
        'Assistant',
        'Gross',
        'Fee',
        'Net Payout',
        'Status',
      ],
      filteredTxns.map((tx) => [
        tx.txnRef,
        tx.booking,
        tx.dateTime,
        tx.type,
        tx.customer,
        tx.assistant,
        tx.gross.toFixed(2),
        tx.fee.toFixed(2),
        tx.netPayout.toFixed(2),
        tx.status,
      ])
    );
  }, [filteredTxns]);

  useEffect(() => {
    setHeaderConfig({
      breadcrumb: t('admin:finance.breadcrumb'),
      actions: (
        <Button variant="primary" size="xs" onClick={handleExport}>
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t('admin:common.exportCsv')}</span>
        </Button>
      ),
    });
    return () => setHeaderConfig({ breadcrumb: '', actions: null });
  }, [handleExport, setHeaderConfig, t]);

  const handleRefreshAll = async () => {
    setReconcileNotice(true);
    await Promise.all([
      financeSummaryQuery.refetch(),
      settlementsSummaryQuery.refetch(),
      financeTxnsQuery.refetch(),
      pendingPaymentsQuery.refetch(),
      pendingSettlementsQuery.refetch(),
    ]);
  };

  const handleApprovePayment = async (payment) => {
    setActionBanner(null);
    try {
      await approvePaymentMutation.mutateAsync(payment.id);
      setProofPayment(null);
      setActionBanner({
        type: 'success',
        text: t('admin:finance.paymentsQueue.approveSuccess', { id: payment.id }),
      });
    } catch (error) {
      setActionBanner({
        type: 'error',
        text: getLocalizedApiErrorMessage(error, t),
      });
    }
  };

  const handleRejectPaymentSubmit = async () => {
    if (!rejectTargetPayment) return;
    const trimmed = rejectReason.trim();
    if (!trimmed) {
      setRejectReasonError(t('admin:finance.paymentsQueue.rejectReasonRequired'));
      return;
    }
    setRejectReasonError('');
    setActionBanner(null);
    try {
      await rejectPaymentMutation.mutateAsync({
        id: rejectTargetPayment.id,
        reason: trimmed,
      });
      setActionBanner({
        type: 'success',
        text: t('admin:finance.paymentsQueue.rejectSuccess', { id: rejectTargetPayment.id }),
      });
      setRejectTargetPayment(null);
      setRejectReason('');
    } catch (error) {
      setRejectReasonError(getLocalizedApiErrorMessage(error, t));
    }
  };

  const handlePaySettlement = async (settlement) => {
    setActionBanner(null);
    try {
      await paySettlementMutation.mutateAsync(settlement.id);
      setActionBanner({
        type: 'success',
        text: t('admin:finance.settlementsQueue.paySuccess', { id: settlement.id }),
      });
    } catch (error) {
      setActionBanner({
        type: 'error',
        text: getLocalizedApiErrorMessage(error, t),
      });
    }
  };

  const totalQualityReviews = Number(qualityData.totalReviews ?? 0);
  const fiveStarCount = Number(qualityData.distribution?.[5] ?? 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl sm:text-[28px] font-bold tracking-[var(--tracking-heading)] text-[var(--color-text-primary)]">
            {t('admin:finance.title')}
          </h1>
          <p className="mt-1 text-sm text-[var(--color-text-muted)]">
            {t('admin:finance.subtitle')}
          </p>
        </div>
      </div>

      {actionBanner && (
        <div
          role="status"
          className={`msw-banner-enter flex items-start gap-2 rounded-2xl border px-4 py-3 text-xs font-medium ${
            actionBanner.type === 'success'
              ? 'border-[var(--color-success-border)] bg-[var(--color-success-bg)] text-[var(--color-success)]'
              : 'border-[var(--color-error-border)] bg-[var(--color-error-bg)] text-[var(--color-error)]'
          }`}
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{actionBanner.text}</span>
        </div>
      )}

      {/* 3 Top KPI Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <AdminKpiCard
          layout="operations"
          label={t('admin:finance.kpis.platformFees')}
          value={formatCents(platformFeesCents, { language })}
          delta={t('admin:finance.kpis.platformFeesDelta', { count: txnsServerTotal })}
          footer={t('admin:finance.kpis.platformFeesFoot')}
          icon={Wallet}
          tone="teal"
          animateIndex={0}
        />
        <AdminKpiCard
          layout="operations"
          label={t('admin:finance.kpis.settlements')}
          value={formatCents(paidSettlementCents, { language })}
          delta={t('admin:finance.kpis.settlementsDelta', { count: pendingSettlementsCount })}
          deltaTone="info"
          footer={t('admin:finance.kpis.settlementsFoot')}
          icon={CheckCircle2}
          tone="info"
          animateIndex={1}
        />
        <AdminKpiCard
          layout="operations"
          label={t('admin:finance.kpis.quality')}
          value={`${Number(qualityData.averageRating ?? 0).toFixed(2)} / 5.0`}
          delta={t('admin:finance.kpis.qualityDelta', { count: totalQualityReviews })}
          footer={t('admin:finance.kpis.qualityFoot', { count: fiveStarCount })}
          icon={Sparkles}
          tone="lime"
          animateIndex={2}
        />
      </div>

      {/* Pending Sham Cash Payments Verification Queue */}
      <Card variant="default" padding="none" className="overflow-hidden">
        <div className="flex flex-col gap-2 border-b border-[var(--color-divider)] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-[var(--color-text-subtle)]">
              {t('admin:finance.paymentsQueue.eyebrow')}
            </p>
            <h2 className="mt-0.5 font-display text-base sm:text-lg font-bold text-[var(--color-text-primary)]">
              {t('admin:finance.paymentsQueue.title')}
            </h2>
            <p className="text-xs text-[var(--color-text-muted)]">
              {t('admin:finance.paymentsQueue.subtitle')}
            </p>
          </div>
          <Badge intent="warning" size="sm" dot>
            {t('admin:finance.paymentsQueue.count', { count: pendingPayments.length })}
          </Badge>
        </div>

        {pendingPaymentsQuery.isPending && !pendingPaymentsQuery.data ? (
          <div className="p-6 text-center text-sm text-[var(--color-text-muted)]">
            {t('common:actions.loading')}
          </div>
        ) : pendingPayments.length === 0 ? (
          <div className="p-6">
            <EmptyState icon={Receipt} title={t('admin:finance.paymentsQueue.empty')} />
          </div>
        ) : (
          <div className="overflow-x-auto msw-table-enter">
            <table className="w-full min-w-[760px] text-start text-xs">
              <thead>
                <tr className="border-b border-[var(--color-divider)] bg-[var(--color-background-secondary)] text-[11px] font-bold uppercase tracking-wider text-[var(--color-text-muted)]">
                  <th className="px-4 py-3 text-start">{t('admin:finance.paymentsQueue.columns.paymentId')}</th>
                  <th className="px-4 py-3 text-start">{t('admin:finance.paymentsQueue.columns.booking')}</th>
                  <th className="px-4 py-3 text-start">{t('admin:finance.paymentsQueue.columns.client')}</th>
                  <th className="px-4 py-3 text-start">{t('admin:finance.paymentsQueue.columns.reference')}</th>
                  <th className="px-4 py-3 text-start">{t('admin:finance.paymentsQueue.columns.amount')}</th>
                  <th className="px-4 py-3 text-start">{t('admin:finance.paymentsQueue.columns.actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-divider)]">
                {pendingPayments.map((payment) => {
                  const clientName =
                    getPersonDisplayName(payment.client || payment.task?.client, '') ||
                    payment.clientName ||
                    '—';
                  const amountCents = payment.amount ?? payment.task?.totalPrice ?? 0;
                  return (
                    <tr key={payment.id} className="transition-colors hover:bg-[var(--color-hover-bg)]">
                      <td className="px-4 py-3.5 font-mono font-semibold text-[var(--color-text-primary)]">
                        #{payment.id}
                      </td>
                      <td className="px-4 py-3.5 font-mono font-semibold text-[var(--color-primary-text)]">
                        {payment.taskId ? `MW-${payment.taskId}` : '—'}
                      </td>
                      <td className="px-4 py-3.5 font-medium text-[var(--color-text-primary)]">
                        {clientName}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-[var(--color-text-secondary)]" dir="ltr">
                        {payment.transferReference || '—'}
                      </td>
                      <td className="px-4 py-3.5 font-mono font-semibold text-[var(--color-text-primary)]">
                        {formatCents(amountCents, { language })}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Button
                            variant="outline"
                            size="xs"
                            onClick={() => setProofPayment(payment)}
                          >
                            <Eye className="h-3 w-3" aria-hidden="true" />
                            <span>{t('admin:finance.paymentsQueue.viewProof')}</span>
                          </Button>
                          <Button
                            variant="primary"
                            size="xs"
                            disabled={approvePaymentMutation.isPending}
                            onClick={() => handleApprovePayment(payment)}
                          >
                            <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                            <span>{t('admin:finance.paymentsQueue.approve')}</span>
                          </Button>
                          <Button
                            variant="outline"
                            size="xs"
                            disabled={rejectPaymentMutation.isPending}
                            onClick={() => {
                              setRejectTargetPayment(payment);
                              setRejectReason('');
                              setRejectReasonError('');
                            }}
                          >
                            <XCircle className="h-3 w-3 text-[var(--color-error)]" aria-hidden="true" />
                            <span>{t('admin:finance.paymentsQueue.reject')}</span>
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Pending Assistant Settlements Queue */}
      <Card variant="default" padding="none" className="overflow-hidden">
        <div className="flex flex-col gap-2 border-b border-[var(--color-divider)] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-[var(--color-text-subtle)]">
              {t('admin:finance.settlementsQueue.eyebrow')}
            </p>
            <h2 className="mt-0.5 font-display text-base sm:text-lg font-bold text-[var(--color-text-primary)]">
              {t('admin:finance.settlementsQueue.title')}
            </h2>
            <p className="text-xs text-[var(--color-text-muted)]">
              {t('admin:finance.settlementsQueue.subtitle')}
            </p>
          </div>
          <Badge intent="info" size="sm" dot>
            {t('admin:finance.settlementsQueue.count', { count: pendingSettlementsCount })}
          </Badge>
        </div>

        {pendingSettlementsQuery.isPending && !pendingSettlementsQuery.data ? (
          <div className="p-6 text-center text-sm text-[var(--color-text-muted)]">
            {t('common:actions.loading')}
          </div>
        ) : pendingSettlements.length === 0 ? (
          <div className="p-6">
            <EmptyState icon={Wallet} title={t('admin:finance.settlementsQueue.empty')} />
          </div>
        ) : (
          <div className="overflow-x-auto msw-table-enter">
            <table className="w-full min-w-[720px] text-start text-xs">
              <thead>
                <tr className="border-b border-[var(--color-divider)] bg-[var(--color-background-secondary)] text-[11px] font-bold uppercase tracking-wider text-[var(--color-text-muted)]">
                  <th className="px-4 py-3 text-start">{t('admin:finance.settlementsQueue.columns.id')}</th>
                  <th className="px-4 py-3 text-start">{t('admin:finance.settlementsQueue.columns.assistant')}</th>
                  <th className="px-4 py-3 text-start">{t('admin:finance.settlementsQueue.columns.amount')}</th>
                  <th className="px-4 py-3 text-start">{t('admin:finance.settlementsQueue.columns.requestedAt')}</th>
                  <th className="px-4 py-3 text-start">{t('admin:finance.settlementsQueue.columns.status')}</th>
                  <th className="px-4 py-3 text-start">{t('admin:finance.settlementsQueue.columns.actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-divider)]">
                {pendingSettlements.map((settlement) => {
                  const assistantName =
                    getPersonDisplayName(
                      settlement.wallet?.user || settlement.user || settlement.assistant,
                      ''
                    ) ||
                    settlement.assistantName ||
                    '—';
                  return (
                    <tr key={settlement.id} className="transition-colors hover:bg-[var(--color-hover-bg)]">
                      <td className="px-4 py-3.5 font-mono font-semibold text-[var(--color-text-primary)]">
                        #{settlement.id}
                      </td>
                      <td className="px-4 py-3.5 font-medium text-[var(--color-text-primary)]">
                        {assistantName}
                      </td>
                      <td className="px-4 py-3.5 font-mono font-semibold text-[var(--color-text-primary)]">
                        {formatCents(settlement.amount ?? 0, { language })}
                      </td>
                      <td className="px-4 py-3.5 text-[var(--color-text-muted)]">
                        {settlement.createdAt ? formatDate(settlement.createdAt, { language }) : '—'}
                      </td>
                      <td className="px-4 py-3.5">
                        <AdminStatusBadge statusKey={String(settlement.status || 'pending').toLowerCase()} />
                      </td>
                      <td className="px-4 py-3.5">
                        <Button
                          variant="primary"
                          size="xs"
                          disabled={paySettlementMutation.isPending}
                          onClick={() => handlePaySettlement(settlement)}
                        >
                          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                          <span>{t('admin:finance.settlementsQueue.markPaid')}</span>
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Funds Distribution */}
      <Card variant="default" padding="lg">
        <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-[var(--color-text-subtle)]">
          {t('admin:finance.distribution.eyebrow')}
        </p>
        <p className="mt-1 font-display text-2xl font-bold text-[var(--color-text-primary)] msw-num">
          {formatCents(grossDistributionCents, { language })}
        </p>
        <p className="text-xs text-[var(--color-text-muted)]">
          {t('admin:finance.distribution.caption')}
        </p>

        <div className="mt-5 space-y-4">
          <div>
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-[var(--color-text-primary)]">
                {t('admin:finance.distribution.payoutsLabel', { pct: payoutsPct })}
              </span>
              <span className="font-mono text-[var(--color-text-primary)]">
                {formatCents(payoutsCents, { language })}
              </span>
            </div>
            <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[var(--color-surface-muted)]">
              <div
                className="msw-bar-grow h-full rounded-full bg-[var(--color-primary)]"
                style={{ width: `${payoutsPct}%` }}
              />
            </div>
            <div className="mt-1 flex items-center justify-between text-[11px] text-[var(--color-text-muted)]">
              <span>{t('admin:finance.distribution.payoutsFootLeft')}</span>
              <span>
                {t('admin:finance.distribution.payoutsFootRight', {
                  count: pendingSettlementsCount,
                })}
              </span>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-[var(--color-text-primary)]">
                {t('admin:finance.distribution.feeLabel', { pct: feesPct })}
              </span>
              <span className="font-mono text-[var(--color-text-primary)]">
                {formatCents(platformFeesCents, { language })}
              </span>
            </div>
            <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[var(--color-surface-muted)]">
              <div
                className="msw-bar-grow h-full rounded-full bg-amber-500"
                style={{ width: `${feesPct}%`, animationDelay: '90ms' }}
              />
            </div>
            <div className="mt-1 flex items-center justify-between text-[11px] text-[var(--color-text-muted)]">
              <span>{t('admin:finance.distribution.feeFootLeft')}</span>
              <span>{t('admin:finance.distribution.feeFootRight')}</span>
            </div>
          </div>
        </div>
      </Card>

      {/* Standard Commission Rule */}
      <Card
        variant="default"
        padding="lg"
        className="border-[var(--color-success-border)] bg-[var(--color-primary-soft)]/50"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2 text-xs font-bold text-[var(--color-text-primary)]">
            {t('admin:finance.commission.title')}
            <ShieldCheck className="h-4 w-4 text-[var(--color-primary-text)]" aria-hidden="true" />
          </span>
          <Badge intent="success" size="sm" dot>
            {t('admin:finance.commission.active')}
          </Badge>
        </div>

        <p className="mt-3 font-display text-3xl font-extrabold text-[var(--color-primary-text)] msw-num">
          {feesPct > 0 ? `${feesPct}%` : '—'}
        </p>
        <p className="mt-1 max-w-xl text-xs leading-relaxed text-[var(--color-text-secondary)]">
          {t('admin:finance.commission.description')}
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-divider)] pt-3">
          <span className="text-[10px] font-bold uppercase tracking-[0.08em] text-[var(--color-text-muted)]">
            {t('admin:finance.commission.contractLabel')}
          </span>
          <Button variant="outline" size="xs" onClick={() => setIsRuleModalOpen(true)}>
            {t('admin:finance.commission.configure')}
          </Button>
        </div>
      </Card>

      {/* Financial Transactions & Settlements */}
      <div className="space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-[var(--color-text-subtle)]">
              {t('admin:finance.ledger.eyebrow')}
            </p>
            <h2 className="font-display text-lg font-bold text-[var(--color-text-primary)]">
              {t('admin:finance.ledger.title')}
            </h2>
            <p className="text-xs text-[var(--color-text-muted)]">
              {t('admin:finance.ledger.subtitle')}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="xs" onClick={handleExport}>
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('admin:common.exportCsv')}</span>
            </Button>
            <Button
              variant="primary"
              size="xs"
              disabled={financeTxnsQuery.isFetching}
              onClick={handleRefreshAll}
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${financeTxnsQuery.isFetching ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>{t('admin:finance.ledger.reconcile')}</span>
            </Button>
          </div>
        </div>

        {reconcileNotice && (
          <div className="msw-banner-enter rounded-xl border border-[var(--color-info-border)] bg-[var(--color-info-bg)] px-3.5 py-2.5 text-xs text-[var(--color-info)]">
            {t('admin:finance.ledger.reconcileNotice')}
          </div>
        )}

        <Card variant="default" padding="none" className="overflow-hidden">
          <div className="space-y-4 border-b border-[var(--color-divider)] p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-[var(--color-text-subtle)]">
                  {t('admin:finance.ledger.journalEyebrow')}
                </p>
                <h3 className="mt-0.5 font-display text-base font-bold text-[var(--color-text-primary)]">
                  {t('admin:finance.ledger.journalTitle')}
                </h3>
              </div>
              <Badge intent="neutral" size="sm">
                {t('admin:finance.ledger.totalCount', { count: txnsServerTotal })}
              </Badge>
            </div>

            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative flex-1 sm:max-w-sm">
                <Search
                  className="pointer-events-none absolute start-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--color-text-subtle)]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={t('admin:finance.ledger.searchPlaceholder')}
                  className="msw-input h-9 w-full ps-9 pe-3 text-xs"
                />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={typeFilter}
                  onChange={(e) => {
                    setTypeFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  aria-label={t('admin:finance.ledger.allTypes')}
                  className="msw-input h-9 px-3 text-xs cursor-pointer"
                >
                  <option value="all">{t('admin:finance.ledger.allTypes')}</option>
                  <option value="EARNING">{t('admin:statuses.EARNING')}</option>
                  <option value="COMMISSION">{t('admin:statuses.COMMISSION')}</option>
                </select>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  aria-label={t('admin:finance.ledger.allStatuses')}
                  className="msw-input h-9 px-3 text-xs cursor-pointer"
                >
                  <option value="all">{t('admin:finance.ledger.allStatuses')}</option>
                  <option value="completed">{t('admin:statuses.completed')}</option>
                  <option value="settled">{t('admin:statuses.settled')}</option>
                  <option value="pending">{t('admin:statuses.pending')}</option>
                </select>
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setTypeFilter('all');
                    setStatusFilter('all');
                    setCurrentPage(1);
                  }}
                  className="text-xs font-semibold text-[var(--color-primary-text)] hover:underline cursor-pointer"
                >
                  {t('admin:common.clearFilters')}
                </button>
              </div>
            </div>
          </div>

          {filteredTxns.length === 0 ? (
            <div className="p-6">
              <EmptyState icon={Wallet} title={t('admin:finance.ledger.empty')} />
            </div>
          ) : (
            <div className="overflow-x-auto msw-table-enter">
              <table className="w-full min-w-[920px] text-start text-xs">
                <thead>
                  <tr className="border-b border-[var(--color-divider)] bg-[var(--color-background-secondary)] text-[11px] font-bold uppercase tracking-wider text-[var(--color-text-muted)]">
                    <th className="px-4 py-3 text-start">{t('admin:finance.ledger.columns.txnRef')}</th>
                    <th className="px-4 py-3 text-start">{t('admin:finance.ledger.columns.booking')}</th>
                    <th className="px-4 py-3 text-start">{t('admin:finance.ledger.columns.dateTime')}</th>
                    <th className="px-4 py-3 text-start">{t('admin:finance.ledger.columns.type')}</th>
                    <th className="px-4 py-3 text-start">{t('admin:finance.ledger.columns.parties')}</th>
                    <th className="px-4 py-3 text-start">{t('admin:finance.ledger.columns.gross')}</th>
                    <th className="px-4 py-3 text-start">{t('admin:finance.ledger.columns.fee')}</th>
                    <th className="px-4 py-3 text-start">{t('admin:finance.ledger.columns.net')}</th>
                    <th className="px-4 py-3 text-start">{t('admin:finance.ledger.columns.status')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-divider)]">
                  {filteredTxns.map((tx) => (
                    <tr key={tx.txnRef} className="transition-colors hover:bg-[var(--color-hover-bg)]">
                      <td className="px-4 py-3.5 font-mono font-semibold text-[var(--color-text-primary)]">
                        {tx.txnRef}
                      </td>
                      <td className="px-4 py-3.5 font-mono font-semibold text-[var(--color-primary-text)]">
                        {tx.booking}
                      </td>
                      <td className="px-4 py-3.5 text-[var(--color-text-muted)]">{tx.dateTime}</td>
                      <td className="px-4 py-3.5">
                        <AdminStatusBadge statusKey={tx.type} showDot={false} />
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2">
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--color-primary-soft)] text-[10px] font-bold text-[var(--color-primary-text)]">
                            {tx.customerInitials}
                          </span>
                          <div>
                            <p className="font-semibold text-[var(--color-text-primary)]">
                              {tx.customer}
                            </p>
                            <p className="text-[11px] text-[var(--color-text-muted)]">
                              → {tx.assistant}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td
                        className={`px-4 py-3.5 font-mono font-semibold ${
                          tx.gross < 0 ? 'text-[var(--color-error)]' : 'text-[var(--color-text-primary)]'
                        }`}
                      >
                        {tx.gross < 0 ? `-$${Math.abs(tx.gross).toFixed(2)}` : `$${tx.gross.toFixed(2)}`}
                      </td>
                      <td className="px-4 py-3.5 font-mono font-semibold text-[var(--color-success)]">
                        {tx.fee > 0 ? `+$${tx.fee.toFixed(2)}` : '$0.00'}
                      </td>
                      <td
                        className={`px-4 py-3.5 font-mono font-semibold ${
                          tx.netPayout < 0
                            ? 'text-[var(--color-error)]'
                            : 'text-[var(--color-text-primary)]'
                        }`}
                      >
                        {tx.netPayout < 0
                          ? `-$${Math.abs(tx.netPayout).toFixed(2)}`
                          : `$${tx.netPayout.toFixed(2)}`}
                      </td>
                      <td className="px-4 py-3.5">
                        <AdminStatusBadge statusKey={tx.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="flex flex-col gap-3 border-t border-[var(--color-divider)] px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <p className="text-xs text-[var(--color-text-muted)]">
              {t('admin:finance.ledger.showing', {
                shown: filteredTxns.length,
                total: txnsServerTotal,
              })}
            </p>
            <AdminPagination
              currentPage={currentPage}
              totalPages={txnsTotalPages}
              onPageChange={setCurrentPage}
            />
          </div>
        </Card>
      </div>

      {/* Overall Quality & Ratings */}
      <Card variant="default" padding="lg">
        <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-[var(--color-text-subtle)]">
          {t('admin:finance.quality.eyebrow')}
        </p>
        <h2 className="mt-0.5 font-display text-lg font-bold text-[var(--color-text-primary)]">
          {t('admin:finance.quality.title')}
        </h2>
        <p className="text-xs text-[var(--color-text-muted)]">
          {t('admin:finance.quality.subtitle')}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-4">
          <span className="font-display text-4xl font-extrabold text-[var(--color-text-primary)] msw-num">
            {Number(qualityData.averageRating ?? 0).toFixed(2)}
          </span>
          <div>
            <div className="text-amber-500 text-sm">
              {'★'.repeat(Math.round(Number(qualityData.averageRating ?? 0)))}
            </div>
            <p className="text-xs font-bold text-[var(--color-text-primary)]">
              {t('admin:finance.quality.ratingLabel')}
            </p>
            <p className="text-[11px] text-[var(--color-text-muted)]">
              {t('admin:finance.quality.reviewsCount', { count: totalQualityReviews })}
            </p>
          </div>
        </div>

        <div className="mt-5 space-y-2.5">
          {[5, 4, 3, '1_2'].map((key, idx) => {
            const distribution = qualityData.distribution || {};
            const total = totalQualityReviews;
            const count =
              key === '1_2'
                ? Number(distribution[1] ?? 0) + Number(distribution[2] ?? 0)
                : Number(distribution[key] ?? 0);
            const percent = total > 0 ? Math.round((count / total) * 100) : 0;
            return (
              <div key={key} className="flex items-center gap-3 text-xs">
                <span className="w-16 shrink-0 text-[var(--color-text-muted)]">
                  {t(`admin:finance.quality.stars.${key}`)}
                </span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-[var(--color-surface-muted)]">
                  <div
                    className="msw-bar-grow h-full rounded-full bg-amber-400"
                    style={{ width: `${percent}%`, animationDelay: `${idx * 45}ms` }}
                  />
                </div>
                <span className="w-10 text-end font-semibold text-[var(--color-text-primary)] msw-num">
                  {percent}%
                </span>
              </div>
            );
          })}
        </div>

        <div className="mt-5 space-y-2.5 border-t border-[var(--color-divider)] pt-4">
          {(qualityData.items || []).length === 0 ? (
            <p className="text-xs text-[var(--color-text-muted)]">{t('admin:finance.ledger.empty')}</p>
          ) : (
            qualityData.items.map((rev) => {
              const author = rev.client?.fullName || '—';
              const initials = author
                .split(/\s+/)
                .filter(Boolean)
                .slice(0, 2)
                .map((part) => part[0])
                .join('')
                .toUpperCase();
              return (
                <div
                  key={rev.id}
                  className="flex items-start gap-3 rounded-xl bg-[var(--color-background-secondary)] p-3.5"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--color-primary-soft)] text-xs font-bold text-[var(--color-primary-text)]">
                    {initials || '—'}
                  </span>
                  <div className="min-w-0 flex-1 text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-[var(--color-text-primary)]">{author}</span>
                      <span className="text-amber-500">{'★'.repeat(Number(rev.rating) || 0)}</span>
                    </div>
                    {rev.comment && (
                      <p className="mt-1 italic text-[var(--color-text-secondary)]">“{rev.comment}”</p>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </Card>

      {/* Commission Rule Modal */}
      <Modal
        isOpen={isRuleModalOpen}
        onClose={() => setIsRuleModalOpen(false)}
        title={t('admin:finance.commission.modalTitle')}
        size="sm"
        footer={
          <Button variant="primary" size="sm" onClick={() => setIsRuleModalOpen(false)}>
            {t('admin:common.close')}
          </Button>
        }
      >
        <p className="text-xs leading-relaxed text-[var(--color-text-secondary)]">
          {t('admin:finance.commission.modalBody')}
        </p>
      </Modal>

      {/* Payment Proof Modal */}
      <Modal
        isOpen={Boolean(proofPayment)}
        onClose={() => setProofPayment(null)}
        title={
          proofPayment
            ? t('admin:finance.paymentsQueue.proofModalTitle', { id: proofPayment.id })
            : ''
        }
        subtitle={
          proofPayment
            ? t('admin:finance.paymentsQueue.proofModalSubtitle', {
                reference: proofPayment.transferReference || '—',
              })
            : ''
        }
        size="md"
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setProofPayment(null)}>
              {t('admin:common.close')}
            </Button>
            {proofPayment && (
              <>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => {
                    const target = proofPayment;
                    setProofPayment(null);
                    setRejectTargetPayment(target);
                    setRejectReason('');
                    setRejectReasonError('');
                  }}
                >
                  {t('admin:finance.paymentsQueue.reject')}
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  disabled={approvePaymentMutation.isPending}
                  onClick={() => handleApprovePayment(proofPayment)}
                >
                  {approvePaymentMutation.isPending && (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  )}
                  <span>{t('admin:finance.paymentsQueue.approve')}</span>
                </Button>
              </>
            )}
          </>
        }
      >
        {proofPayment && <PaymentProofPreview paymentId={proofPayment.id} />}
      </Modal>

      {/* Reject Payment Modal */}
      <Modal
        isOpen={Boolean(rejectTargetPayment)}
        onClose={() => !rejectPaymentMutation.isPending && setRejectTargetPayment(null)}
        title={
          rejectTargetPayment
            ? t('admin:finance.paymentsQueue.rejectModalTitle', { id: rejectTargetPayment.id })
            : ''
        }
        size="sm"
        footer={
          <>
            <Button
              variant="outline"
              size="sm"
              disabled={rejectPaymentMutation.isPending}
              onClick={() => setRejectTargetPayment(null)}
            >
              {t('admin:common.close')}
            </Button>
            <Button
              variant="danger"
              size="sm"
              disabled={rejectPaymentMutation.isPending}
              onClick={handleRejectPaymentSubmit}
            >
              {rejectPaymentMutation.isPending && (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              )}
              <span>{t('admin:finance.paymentsQueue.reject')}</span>
            </Button>
          </>
        }
      >
        <label className="block text-xs">
          <span className="font-semibold text-[var(--color-text-primary)]">
            {t('admin:finance.paymentsQueue.rejectReasonLabel')}
          </span>
          <textarea
            value={rejectReason}
            onChange={(e) => {
              setRejectReason(e.target.value);
              if (rejectReasonError) setRejectReasonError('');
            }}
            rows={3}
            disabled={rejectPaymentMutation.isPending}
            placeholder={t('admin:finance.paymentsQueue.rejectReasonPlaceholder')}
            className="msw-input mt-1.5 w-full px-3 py-2 text-xs"
          />
          {rejectReasonError && (
            <p className="mt-1 text-[11px] text-[var(--color-error)]">{rejectReasonError}</p>
          )}
        </label>
      </Modal>
    </div>
  );
}

export default FinanceQualityPage;
