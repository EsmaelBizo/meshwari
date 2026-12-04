import { useTranslation } from 'react-i18next';
import { Clock, MapPin, ShieldCheck, Sparkles, User } from 'lucide-react';
import { Button } from '../../../components/ui/button';
import { formatCurrency } from '../../../i18n/formatters';

/**
 * Right-column detail inspector for the currently selected offer.
 * Displays pickup/dropoff locations, instructions, payout breakdown, and
 * Decline / Accept actions wired to local state.
 */
export function OfferDetailPanel({ offer, onAccept, onDecline }) {
  const { t, i18n } = useTranslation(['dashboard', 'common']);
  const language = i18n.resolvedLanguage || i18n.language;

  if (!offer) {
    return (
      <section
        aria-label={t('assistantDashboard.offerDetail.ariaLabel')}
        className="rounded-[20px] border border-[var(--meshwari-border-subtle)] bg-[var(--color-surface)] p-6 text-center shadow-[var(--shadow-sm)]"
      >
        <p className="font-display text-base font-bold text-[var(--color-text-primary)]">
          {t('assistantDashboard.offerDetail.emptyTitle')}
        </p>
        <p className="mt-1 text-sm text-[var(--color-text-muted)]">
          {t('assistantDashboard.offerDetail.emptyDescription')}
        </p>
      </section>
    );
  }

  const title = t(`assistantDashboard.offers.items.${offer.id}.title`, {
    defaultValue: offer.title,
  });
  const category = t(`assistantDashboard.offers.items.${offer.id}.category`, {
    defaultValue: offer.category,
  });
  const customerName = t(`assistantDashboard.offers.items.${offer.id}.customerName`, {
    defaultValue: offer.customerName,
  });
  const schedule = t(`assistantDashboard.offers.items.${offer.id}.schedule`, {
    defaultValue: offer.schedule,
  });
  const duration = t(`assistantDashboard.offers.items.${offer.id}.duration`, {
    defaultValue: offer.duration,
  });
  const pickupLocation = t(`assistantDashboard.offers.items.${offer.id}.pickupLocation`, {
    defaultValue: offer.pickupLocation,
  });
  const dropoffLocation = t(`assistantDashboard.offers.items.${offer.id}.dropoffLocation`, {
    defaultValue: offer.dropoffLocation,
  });
  const itemsSummary = t(`assistantDashboard.offers.items.${offer.id}.itemsSummary`, {
    defaultValue: offer.itemsSummary,
  });
  const notes = t(`assistantDashboard.offers.items.${offer.id}.notes`, {
    defaultValue: offer.notes,
  });

  return (
    <section
      aria-labelledby="offer-detail-heading"
      className="rounded-[20px] border border-[var(--meshwari-border-subtle)] bg-[var(--color-surface)] p-5 sm:p-6 shadow-[var(--shadow-sm)]"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-accent-soft)] px-3 py-1 text-xs font-semibold text-[var(--color-text-primary)]">
            <Sparkles className="h-3.5 w-3.5 text-[var(--color-primary-text)]" aria-hidden="true" />
            {category}
          </span>
          <h2
            id="offer-detail-heading"
            className="mt-3 font-display text-xl font-bold tracking-tight text-[var(--color-text-primary)]"
          >
            {title}
          </h2>
        </div>

        <div
          aria-hidden="true"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[13px] bg-[var(--color-accent-soft)] text-[var(--color-primary-text)]"
        >
          <ShieldCheck className="h-5 w-5" />
        </div>
      </div>

      <dl className="mt-5 space-y-3.5 text-sm">
        <div className="flex items-start gap-3">
          <User className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary-text)]" aria-hidden="true" />
          <div>
            <dt className="text-xs font-medium text-[var(--color-text-subtle)]">
              {t('assistantDashboard.offerDetail.customer')}
            </dt>
            <dd className="font-medium text-[var(--color-text-primary)]">{customerName}</dd>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary-text)]" aria-hidden="true" />
          <div>
            <dt className="text-xs font-medium text-[var(--color-text-subtle)]">
              {t('assistantDashboard.offerDetail.schedule')}
            </dt>
            <dd className="font-medium text-[var(--color-text-primary)]">
              {schedule} ({duration})
            </dd>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary-text)]" aria-hidden="true" />
          <div className="space-y-1">
            <dt className="text-xs font-medium text-[var(--color-text-subtle)]">
              {t('assistantDashboard.offerDetail.route')}
            </dt>
            <dd className="text-[var(--color-text-primary)]">
              <span className="font-semibold">{t('assistantDashboard.offerDetail.pickup')}</span>{' '}
              {pickupLocation}
            </dd>
            <dd className="text-[var(--color-text-primary)]">
              <span className="font-semibold">{t('assistantDashboard.offerDetail.dropoff')}</span>{' '}
              {dropoffLocation}
            </dd>
          </div>
        </div>
      </dl>

      <div className="mt-4 rounded-xl bg-[var(--color-background)] p-3.5 text-xs leading-relaxed text-[var(--color-text-secondary)]">
        <p className="font-semibold text-[var(--color-text-primary)]">
          {t('assistantDashboard.offerDetail.errandNotes')}
        </p>
        <p className="mt-1">{itemsSummary}</p>
        <p className="mt-1">{notes}</p>
      </div>

      {/* Payout highlight box */}
      <div className="mt-5 flex items-center justify-between gap-4 rounded-[14px] border border-[var(--color-border)] bg-[var(--color-primary-soft)] px-4 py-3.5">
        <div>
          <p className="text-xs font-medium text-[var(--color-text-secondary)]">
            {t('assistantDashboard.offerDetail.guaranteedBasePay')}
          </p>
          <p className="text-xs text-[var(--color-text-muted)]">
            {t('assistantDashboard.offerDetail.estimatedTip', {
              amount: formatCurrency(offer.estimatedTip, { language }),
            })}
          </p>
        </div>
        <p
          dir="ltr"
          className="font-display text-2xl font-bold tabular-nums text-[var(--color-primary-text)] msw-ltr-isolate"
        >
          {formatCurrency(offer.payout, { language })}
        </p>
      </div>

      {/* Action buttons */}
      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Button
          variant="outline"
          size="md"
          onClick={() => onDecline(offer.id)}
          className="w-full"
        >
          {t('assistantDashboard.offerDetail.decline')}
        </Button>
        <Button
          variant="primary"
          size="md"
          onClick={() => onAccept(offer.id)}
          className="w-full"
        >
          {t('assistantDashboard.offerDetail.acceptOffer')}
        </Button>
      </div>
    </section>
  );
}
