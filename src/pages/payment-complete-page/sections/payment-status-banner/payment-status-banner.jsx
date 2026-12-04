import { Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Badge from '../../../../components/ui/badge';

/**
 * Full-width payment confirmation status banner.
 */
export function PaymentStatusBanner({ receiptNumber, paymentDate, statusLabel }) {
  const { t } = useTranslation(['dashboard', 'common']);

  return (
    <section
      aria-label={t('dashboard:paymentComplete.banner.ariaLabel')}
      className="rounded-2xl border border-[var(--color-success-border)] bg-[var(--color-success-bg)] px-4 py-4 sm:px-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3.5">
          <span
            aria-hidden="true"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--color-success-border)] bg-[var(--color-surface)] text-[var(--color-success)]"
          >
            <Check className="h-5 w-5 stroke-[2.5]" />
          </span>
          <div className="min-w-0">
            <h2 className="msw-subheading text-[15px] sm:text-base font-semibold text-[var(--color-text-primary)]">
              {t('dashboard:paymentComplete.banner.title')}
            </h2>
            <p className="mt-0.5 text-xs sm:text-[13px] text-[var(--color-text-secondary)] break-words">
              {t('dashboard:paymentComplete.banner.receiptMeta', {
                receiptNumber,
                paymentDate,
              })}
            </p>
          </div>
        </div>

        <Badge intent="success" size="md">
          {statusLabel || t('common:status.paid')}
        </Badge>
      </div>
    </section>
  );
}

export default PaymentStatusBanner;
