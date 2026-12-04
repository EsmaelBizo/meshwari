import { useTranslation } from 'react-i18next';
import { Map, Package, Pill, RefreshCw, ShoppingBag } from 'lucide-react';
import { Button } from '../../../components/ui/button';
import { formatCurrency } from '../../../i18n/formatters';

const ICON_MAP = {
  shopping: ShoppingBag,
  package: Package,
  pharmacy: Pill,
};

const FILTER_OPTIONS = ['all', 'shopping', 'package', 'pharmacy'];

/**
 * Selectable list of available errand offers with category filtering and empty state.
 */
export function AvailableOffersList({
  offers,
  selectedOfferId,
  onSelectOffer,
  filterCategory,
  onChangeFilter,
  onResetDemoOffers,
}) {
  const { t, i18n } = useTranslation(['dashboard', 'common']);
  const language = i18n.resolvedLanguage || i18n.language;

  return (
    <section
      aria-labelledby="available-offers-heading"
      className="rounded-[20px] border border-[var(--meshwari-border-subtle)] bg-[var(--color-surface)] p-5 sm:p-6 shadow-[var(--shadow-sm)]"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2
            id="available-offers-heading"
            className="font-display text-xl font-bold tracking-tight text-[var(--color-text-primary)]"
          >
            {t('assistantDashboard.offers.heading')}
          </h2>
          <p className="mt-1 text-sm text-[var(--color-text-muted)]">
            {t('assistantDashboard.offers.matchCount', { count: offers.length })}
          </p>
        </div>

        {/* Filter pills */}
        <div
          role="group"
          aria-label={t('assistantDashboard.offers.filterGroupAria')}
          className="flex flex-wrap items-center gap-1.5"
        >
          {FILTER_OPTIONS.map((filterId) => {
            const active = filterCategory === filterId;
            return (
              <button
                key={filterId}
                type="button"
                onClick={() => onChangeFilter(filterId)}
                className={`cursor-pointer rounded-full px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] ${
                  active
                    ? 'bg-[var(--color-primary)] text-white'
                    : 'bg-[var(--color-background-secondary)] text-[var(--color-text-secondary)] hover:bg-[var(--color-primary-soft-hover)]'
                }`}
              >
                {t(`assistantDashboard.offers.filters.${filterId}`)}
              </button>
            );
          })}
        </div>
      </div>

      {offers.length === 0 ? (
        <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--color-border)] bg-[var(--color-background)] px-6 py-12 text-center">
          <p className="font-display text-base font-bold text-[var(--color-text-primary)]">
            {t('assistantDashboard.offers.emptyTitle')}
          </p>
          <p className="mt-1 max-w-sm text-sm text-[var(--color-text-muted)]">
            {t('assistantDashboard.offers.emptyDescription')}
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={onResetDemoOffers}
            className="mt-4"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            {t('assistantDashboard.offers.resetDemo')}
          </Button>
        </div>
      ) : (
        <div
          className="mt-5 space-y-3.5"
          role="listbox"
          aria-label={t('assistantDashboard.offers.listAria')}
        >
          {offers.map((offer) => {
            const isSelected = offer.id === selectedOfferId;
            const Icon = ICON_MAP[offer.iconType] || Package;

            const title = t(`assistantDashboard.offers.items.${offer.id}.title`, {
              defaultValue: offer.title,
            });
            const category = t(`assistantDashboard.offers.items.${offer.id}.category`, {
              defaultValue: offer.category,
            });
            const schedule = t(`assistantDashboard.offers.items.${offer.id}.schedule`, {
              defaultValue: offer.schedule,
            });
            const duration = t(`assistantDashboard.offers.items.${offer.id}.duration`, {
              defaultValue: offer.duration,
            });
            const distance = t(`assistantDashboard.offers.items.${offer.id}.distance`, {
              defaultValue: offer.distance,
            });
            const flexibility = t(`assistantDashboard.offers.items.${offer.id}.flexibility`, {
              defaultValue: offer.flexibility,
            });

            return (
              <button
                key={offer.id}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => onSelectOffer(offer.id)}
                className={`w-full cursor-pointer rounded-[17px] border p-4 sm:p-5 text-start transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] focus-visible:ring-offset-2 ${
                  isSelected
                    ? 'border-[var(--color-primary-border)] bg-[var(--color-primary-soft)] shadow-[0_6px_20px_rgba(0,109,103,0.08)]'
                    : 'border-[var(--meshwari-border-subtle)] bg-[var(--color-surface)] hover:border-[var(--color-primary-border)]/40 hover:bg-[var(--color-background)]'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary-text)]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      offer.categoryTone === 'teal'
                        ? 'bg-[var(--color-primary-soft)] text-[var(--color-primary-text)]'
                        : 'bg-[var(--color-surface-muted)] text-[var(--color-text-secondary)]'
                    }`}
                  >
                    {category}
                  </span>
                </div>

                <div className="mt-3.5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                  <div className="min-w-0">
                    <h3 className="font-display text-base font-bold text-[var(--color-text-primary)] sm:text-[17px]">
                      {title}
                    </h3>
                    <p className="mt-1 text-xs text-[var(--color-text-muted)] sm:text-sm">
                      {schedule} &bull; {duration}
                    </p>
                  </div>

                  <p
                    dir="ltr"
                    className="font-display text-xl font-bold tabular-nums text-[var(--color-text-primary)] sm:text-2xl msw-ltr-isolate"
                  >
                    {formatCurrency(offer.payout, { language })}
                  </p>
                </div>

                <div className="mt-3.5 flex items-center gap-2 border-t border-[var(--meshwari-border-subtle)]/70 pt-3 text-xs text-[var(--color-text-muted)]">
                  <Map className="h-3.5 w-3.5 shrink-0 text-[var(--color-primary-text)]" aria-hidden="true" />
                  <span>
                    {distance} &bull; {flexibility}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
