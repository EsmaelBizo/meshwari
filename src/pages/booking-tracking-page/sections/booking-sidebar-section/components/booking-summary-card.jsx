import { useTranslation } from 'react-i18next';
import { Check, Copy, Receipt } from 'lucide-react';
import { formatCurrency, formatDate } from '../../../../../i18n/formatters';

/**
 * Displays confirmed booking metadata, transparent separation between
 * agreed service fee and estimated purchase budget, and a copyable reference.
 */
export function BookingSummaryCard({
  booking,
  copiedReference,
  onCopyReference,
}) {
  const { t, i18n } = useTranslation(['dashboard', 'common']);
  const language = i18n.resolvedLanguage || i18n.language;
  const { reference, serviceCategory, schedule, pricing } = booking;

  const formattedScheduledDate = schedule?.date
    ? formatDate(schedule.date, { language })
    : '—';
  const localizedService = t('bookingTracking.details.serviceCategory', {
    defaultValue: serviceCategory,
  });

  const summaryRows = [
    {
      id: 'service',
      label: t('bookingTracking.sidebar.summary.service'),
      value: localizedService,
    },
    {
      id: 'date',
      label: t('bookingTracking.sidebar.summary.scheduledDate'),
      value: formattedScheduledDate,
    },
    {
      id: 'time',
      label: t('bookingTracking.sidebar.summary.time'),
      value: schedule.preferredTime,
      ltr: true,
    },
  ];

  return (
    <section
      aria-labelledby="booking-summary-heading"
      className="rounded-2xl border border-[var(--color-divider)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-xs)] sm:p-6"
    >
      <div>
        <h2
          id="booking-summary-heading"
          className="font-display text-lg font-semibold text-[var(--color-text-primary)]"
        >
          {t('bookingTracking.sidebar.summary.heading')}
        </h2>
        <p className="mt-0.5 text-sm text-[var(--color-text-muted)]">
          {t('bookingTracking.sidebar.summary.subtitle')}
        </p>
      </div>

      {/* Confirmed metadata rows */}
      <dl className="mt-5 divide-y divide-[var(--color-divider)] text-sm">
        <div className="flex items-center justify-between gap-3 py-2.5 first:pt-0">
          <dt className="text-[var(--color-text-muted)]">
            {t('bookingTracking.sidebar.summary.bookingReference')}
          </dt>
          <dd className="flex items-center gap-1.5 font-semibold text-[var(--color-text-primary)]">
            <span dir="ltr" className="msw-ltr-isolate">
              {reference}
            </span>
            <button
              type="button"
              onClick={onCopyReference}
              aria-label={
                copiedReference
                  ? t('bookingTracking.sidebar.summary.copiedReferenceAria')
                  : t('bookingTracking.sidebar.summary.copyReferenceAria', {
                      reference,
                    })
              }
              title={
                copiedReference
                  ? t('bookingTracking.sidebar.summary.copiedTitle')
                  : t('bookingTracking.sidebar.summary.copyTitle')
              }
              className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-primary-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
            >
              {copiedReference ? (
                <Check className="h-3.5 w-3.5 text-[var(--color-primary-text)]" aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>
          </dd>
        </div>

        {summaryRows.map((row) => (
          <div
            key={row.id}
            className="flex items-center justify-between gap-3 py-2.5"
          >
            <dt className="text-[var(--color-text-muted)]">{row.label}</dt>
            <dd
              dir={row.ltr ? 'ltr' : undefined}
              className={`text-end font-semibold text-[var(--color-text-primary)] ${
                row.ltr ? 'msw-ltr-isolate' : ''
              }`}
            >
              {row.value}
            </dd>
          </div>
        ))}
      </dl>

      {/* Financial estimate rows */}
      <dl className="mt-3 space-y-2.5 border-t border-[var(--color-divider)] pt-4 text-sm">
        <div className="flex items-center justify-between gap-3">
          <dt className="text-[var(--color-text-muted)]">
            {t('bookingTracking.sidebar.summary.agreedServiceFee')}
          </dt>
          <dd dir="ltr" className="font-semibold tabular-nums text-[var(--color-text-primary)] msw-ltr-isolate">
            {formatCurrency(pricing.agreedServiceFee, { language })}
          </dd>
        </div>

        <div className="flex items-center justify-between gap-3">
          <dt className="text-[var(--color-text-muted)]">
            {t('bookingTracking.sidebar.summary.purchaseBudget')}
          </dt>
          <dd dir="ltr" className="font-semibold tabular-nums text-[var(--color-text-primary)] msw-ltr-isolate">
            {formatCurrency(pricing.purchaseBudgetEstimate, { language })}
          </dd>
        </div>
      </dl>

      {/* Keep amounts separate callout */}
      <div className="mt-5 flex items-start gap-3 rounded-xl border border-[var(--color-info-border)] bg-[var(--color-info-bg)] p-3.5">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--color-info-bg)] text-[var(--color-info)]">
          <Receipt className="h-4 w-4" aria-hidden="true" />
        </span>
        <div>
          <p className="text-xs font-bold text-[var(--color-text-primary)]">
            {t('bookingTracking.sidebar.summary.separationTitle', {
              defaultValue: pricing.separationTitle,
            })}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-[var(--color-text-secondary)]">
            {t('bookingTracking.sidebar.summary.separationNote', {
              defaultValue: pricing.separationNote,
            })}
          </p>
        </div>
      </div>
    </section>
  );
}

export default BookingSummaryCard;
