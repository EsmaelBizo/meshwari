import { ArrowRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Button from '../../../components/ui/button';
import { formatCurrency } from '../../../i18n/formatters';

/**
 * Sticky bottom CTA bar shown on mobile and tablet (< lg) so customers can
 * see the starting rate and trigger a request without scrolling to the bottom.
 */
export function MobileRequestBar({ assistant, onRequestClick }) {
  const { t, i18n } = useTranslation(['services', 'common']);

  const rateAmount = assistant.startingRate?.amount;
  const formattedRate = Number.isFinite(rateAmount)
    ? formatCurrency(rateAmount, {
        language: i18n.language,
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      })
    : '—';
  const rateUnit = assistant.liveProfile
    ? assistant.startingRate?.unit || ''
    : t('assistantProfile.mockData.rateUnit', {
        defaultValue: assistant.startingRate?.unit,
      });

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--color-divider)] bg-[var(--color-surface-glass-scrolled)] px-4 py-3 shadow-[0_-10px_28px_rgba(0,60,57,0.08)] backdrop-blur-md lg:hidden">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-medium text-[var(--color-text-muted)]">
            {t('assistantProfile.mobileBar.startingFee')}
          </p>
          <p className="font-display text-lg font-bold leading-tight text-[var(--color-text-primary)]">
            {formattedRate}
            <span className="text-xs font-medium text-[var(--color-text-muted)]">
              {' '}
              {t('assistantProfile.sidebar.perUnit', { unit: rateUnit })}
            </span>
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          onClick={onRequestClick}
          className="shrink-0 px-4 sm:px-6"
        >
          <span>
            {t('assistantProfile.mobileBar.requestAssistant', {
              firstName: assistant.firstName,
            })}
          </span>
          <ArrowRight className="msw-rtl-flip h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}

export default MobileRequestBar;
