import { Info } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Badge from '../../../../../components/ui/badge';
import Card from '../../../../../components/ui/card';
import { formatCurrency } from '../../../../../i18n/formatters';

export function AmountDueCard({ booking, className = '' }) {
  const { t, i18n } = useTranslation(['dashboard', 'common']);
  const formattedTotal = formatCurrency(booking.totalAmount, {
    language: i18n.resolvedLanguage,
    currency: booking.currency || 'USD',
  });

  const statusLabel = booking.statusKey
    ? t(booking.statusKey)
    : booking.status || t('common:status.completed');

  return (
    <Card
      as="section"
      padding="lg"
      aria-labelledby="amount-due-heading"
      className={className}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 id="amount-due-heading" className="msw-card-title">
            {t('dashboard:bookingPayment.amountDue.title')}
          </h2>
          <p className="mt-0.5 text-xs sm:text-[13px] text-[var(--color-text-muted)]">
            {t('dashboard:bookingPayment.amountDue.forTask')}{' '}
            <span
              dir="ltr"
              className="msw-ltr-isolate font-semibold text-[var(--color-text-primary)]"
            >
              {booking.bookingReference}
            </span>
          </p>
        </div>

        <Badge intent="primary" size="md" dot>
          {statusLabel}
        </Badge>
      </div>

      {/* Hero amount */}
      <div className="mt-4">
        <p className="font-display text-[34px] sm:text-[38px] font-bold leading-none tracking-[-0.03em] text-[var(--color-primary-text)] msw-num">
          {formattedTotal}
        </p>
        <p className="mt-2 text-xs text-[var(--color-text-muted)]">
          {t('dashboard:bookingPayment.amountDue.finalAmount')}
          {booking.isDemoValue
            ? ` · ${t('dashboard:bookingPayment.amountDue.demoValue')}`
            : ''}
        </p>
      </div>

      {/* Itemized breakdown */}
      <dl className="mt-5 space-y-3.5 border-t border-[var(--color-divider)] pt-5">
        {booking.lineItems.map((item) => (
          <div key={item.id} className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <dt className="text-sm font-medium text-[var(--color-text-primary)]">
                {item.labelKey ? t(`dashboard:${item.labelKey}`) : item.label}
              </dt>
              <dd className="text-xs text-[var(--color-text-subtle)]">
                {item.descriptionKey
                  ? t(`dashboard:${item.descriptionKey}`)
                  : item.description}
              </dd>
            </div>
            <dd className="shrink-0 text-sm font-semibold tabular-nums text-[var(--color-text-primary)] msw-num">
              {formatCurrency(item.amount, {
                language: i18n.resolvedLanguage,
                currency: booking.currency || 'USD',
              })}
            </dd>
          </div>
        ))}
      </dl>

      {/* Total row */}
      <div className="mt-5 flex items-baseline justify-between border-t border-[var(--color-divider)] pt-4">
        <span className="text-sm font-bold text-[var(--color-text-primary)]">
          {t('dashboard:bookingPayment.amountDue.totalToPay')}
        </span>
        <span className="font-display text-xl font-bold tabular-nums text-[var(--color-primary-text)] msw-num">
          {formattedTotal}
        </span>
      </div>

      {/* Line-item explanation callout */}
      <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-[var(--color-primary-soft)] p-3.5 text-xs leading-relaxed text-[var(--color-text-secondary)]">
        <Info
          className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary-text)]"
          aria-hidden="true"
        />
        <p>{t('dashboard:bookingPayment.amountDue.lineItemNotice')}</p>
      </div>
    </Card>
  );
}

export default AmountDueCard;
