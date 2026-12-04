import { useTranslation } from 'react-i18next';
import { CheckCircle2, Clock, ReceiptText } from 'lucide-react';
import { formatDate } from '../../../../i18n/formatters';
import { formatCurrency } from '../../data/earnings-settlements-data';

export function EarningsSummarySection({ summary, payoutAccount }) {
  const { t, i18n } = useTranslation(['dashboard', 'common']);
  const language = i18n.resolvedLanguage || i18n.language;

  const nextPayoutDate = payoutAccount.nextPayoutIsoDate
    ? formatDate(payoutAccount.nextPayoutIsoDate, {
        language,
        month: 'short',
        day: 'numeric',
      })
    : payoutAccount.nextPayoutDate;

  return (
    <section
      aria-label={t('earningsSettlements.summary.ariaLabel')}
      className="meshwari-rise-in-delayed grid grid-cols-1 gap-5 md:grid-cols-3"
    >
      {/* Recorded Earnings */}
      <article className="meshwari-card-lift flex min-h-[192px] flex-col justify-between rounded-xl bg-[var(--color-earnings-card-teal)] p-5 shadow-[var(--shadow-sm)] sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <p className="text-xs font-medium uppercase tracking-[0.06em] text-[var(--color-earnings-card-label)] sm:text-[13px]">
            {t('earningsSettlements.summary.recordedEarnings')}
          </p>
          <span
            aria-hidden="true"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-white text-[#182e2c] shadow-[var(--shadow-xs)]"
          >
            <ReceiptText className="h-[18px] w-[18px]" />
          </span>
        </div>

        <p
          dir="ltr"
          className="mt-3 inline-block self-start font-display text-3xl font-bold tracking-[-0.02em] text-[var(--color-earnings-card-value)] tabular-nums lg:text-[34px] msw-ltr-isolate"
        >
          {formatCurrency(summary.recordedEarnings, { language })}
        </p>

        <p className="mt-4 max-w-[230px] text-xs leading-relaxed text-[var(--color-earnings-card-muted)] sm:text-[13px]">
          {t('earningsSettlements.summary.recordedDescription')}
        </p>
      </article>

      {/* Due / Pending Settlement */}
      <article className="meshwari-card-lift flex min-h-[192px] flex-col justify-between rounded-xl bg-[var(--color-earnings-card-lime)] p-5 text-[var(--color-earnings-card-lime-ink)] shadow-[var(--shadow-sm)] sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <p className="text-xs font-medium uppercase tracking-[0.06em] text-[var(--color-earnings-card-lime-ink)] sm:text-[13px]">
            {t('earningsSettlements.summary.duePending')}
          </p>
          <span
            aria-hidden="true"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-white text-[#182e2c] shadow-[var(--shadow-xs)]"
          >
            <Clock className="h-[18px] w-[18px]" />
          </span>
        </div>

        <p
          dir="ltr"
          className="mt-3 inline-block self-start font-display text-3xl font-bold tracking-[-0.02em] text-[var(--color-earnings-card-lime-ink)] tabular-nums lg:text-[34px] msw-ltr-isolate"
        >
          {formatCurrency(summary.pendingSettlement, { language })}
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs leading-relaxed text-[var(--color-earnings-card-lime-ink)]/90 sm:text-[13px]">
            {t('earningsSettlements.summary.awaitingNextBatch')}
          </p>
          <span className="inline-flex items-center rounded-md bg-white px-2.5 py-1 text-xs font-semibold text-[#182e2c] shadow-[var(--shadow-xs)]">
            {nextPayoutDate}
          </span>
        </div>
      </article>

      {/* Actually Paid Out */}
      <article className="meshwari-card-lift flex min-h-[192px] flex-col justify-between rounded-xl bg-[var(--color-earnings-card-teal)] p-5 shadow-[var(--shadow-sm)] sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <p className="text-xs font-medium uppercase tracking-[0.06em] text-[var(--color-earnings-card-label)] sm:text-[13px]">
            {t('earningsSettlements.summary.paidOut')}
          </p>
          <span
            aria-hidden="true"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-white text-[#182e2c] shadow-[var(--shadow-xs)]"
          >
            <CheckCircle2 className="h-[18px] w-[18px]" />
          </span>
        </div>

        <p
          dir="ltr"
          className="mt-3 inline-block self-start font-display text-3xl font-bold tracking-[-0.02em] text-[var(--color-earnings-card-value)] tabular-nums lg:text-[34px] msw-ltr-isolate"
        >
          {formatCurrency(summary.paidOut, { language })}
        </p>

        <p className="mt-4 text-xs leading-relaxed text-[var(--color-earnings-card-muted)] sm:text-[13px]">
          {t('earningsSettlements.summary.settledToBank', {
            account: payoutAccount.maskedAccount,
          })}
        </p>
      </article>
    </section>
  );
}

export default EarningsSummarySection;
