import { BadgeCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Button from '../../../../../components/ui/button';
import Card from '../../../../../components/ui/card';

export function BookingDetailsCard({ booking, onViewTaskDetails, className = '' }) {
  const { t } = useTranslation('dashboard');

  const serviceCategory = booking.assistant.serviceCategoryKey
    ? t(booking.assistant.serviceCategoryKey)
    : booking.assistant.serviceCategory;

  const verifiedLabel = booking.assistant.verifiedLabelKey
    ? t(booking.assistant.verifiedLabelKey)
    : booking.assistant.verifiedLabel;

  const completedOn = booking.completedOnKey
    ? t(booking.completedOnKey.replace(/^dashboard:/, ''))
    : booking.completedOn;

  return (
    <Card
      as="section"
      padding="lg"
      aria-labelledby="booking-details-heading"
      className={className}
    >
      <h2 id="booking-details-heading" className="msw-card-title">
        {t('bookingPayment.bookingDetails.title')}
      </h2>
      <p className="mt-0.5 text-xs sm:text-[13px] text-[var(--color-text-muted)]">
        {t('bookingPayment.bookingDetails.subtitle')}
      </p>

      {/* Assistant info */}
      <div className="mt-4 flex items-center gap-3.5">
        <span
          aria-hidden="true"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--color-primary-soft)] font-display text-sm font-bold text-[var(--color-primary-text)]"
        >
          {booking.assistant.initials}
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-[var(--color-text-primary)]">
            {booking.assistant.name}
          </p>
          <p className="mt-0.5 flex flex-wrap items-center gap-1 text-xs text-[var(--color-text-muted)]">
            <span>{serviceCategory}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 font-medium text-[var(--color-primary-text)]">
              <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
              {verifiedLabel}
            </span>
          </p>
        </div>
      </div>

      {/* Metadata rows */}
      <dl className="mt-5 space-y-2.5 border-t border-[var(--color-divider)] pt-4 text-sm">
        <div className="flex items-center justify-between gap-4">
          <dt className="text-[var(--color-text-muted)]">
            {t('bookingPayment.bookingDetails.bookingReference')}
          </dt>
          <dd
            dir="ltr"
            className="msw-ltr-isolate font-semibold text-[var(--color-text-primary)]"
          >
            {booking.bookingReference}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-4">
          <dt className="text-[var(--color-text-muted)]">
            {t('bookingPayment.bookingDetails.completedOn')}
          </dt>
          <dd className="font-semibold text-[var(--color-text-primary)]">{completedOn}</dd>
        </div>
      </dl>

      <div className="mt-5">
        <Button variant="outline" size="md" fullWidth onClick={onViewTaskDetails}>
          {t('bookingPayment.bookingDetails.viewTaskDetails')}
        </Button>
      </div>
    </Card>
  );
}

export default BookingDetailsCard;
