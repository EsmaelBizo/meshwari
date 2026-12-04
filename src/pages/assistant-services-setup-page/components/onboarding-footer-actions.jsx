import { useTranslation } from 'react-i18next';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import Button from '../../../components/ui/button';

/**
 * Onboarding footer navigation bar reusing the shared Meshwari Button component.
 * Stacks full-width on mobile with Continue prioritized on top, and splits start/end on tablet+.
 */
export function OnboardingFooterActions({
  selectedCount,
  onBack,
  onContinue,
}) {
  const { t } = useTranslation(['onboarding', 'common']);

  return (
    <div className="mt-10 sm:mt-12 border-t border-[var(--color-divider)] pt-6 sm:pt-7">
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Button
          type="button"
          variant="outline"
          size="md"
          onClick={onBack}
          className="!rounded-full w-full sm:w-auto min-h-[48px] sm:min-w-[120px] !border-[var(--color-border)] !bg-[var(--color-primary-soft-hover)] !text-[var(--color-primary-text)] hover:bg-[var(--color-primary-soft)] hover:!border-[var(--color-primary-border)]/40"
        >
          <ArrowLeft className="h-4 w-4 msw-rtl-flip" aria-hidden="true" />
          <span>{t('servicesSetup.footer.backButton')}</span>
        </Button>

        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-4">
          <span className="text-center sm:text-end text-xs text-[var(--color-text-muted)]">
            {selectedCount === 0
              ? t('servicesSetup.footer.selectAtLeastOne')
              : selectedCount === 1
                ? t('servicesSetup.footer.servicesReadyOne')
                : t('servicesSetup.footer.servicesReadyMany', { count: selectedCount })}
          </span>

          <Button
            type="button"
            variant="primary"
            size="md"
            onClick={onContinue}
            className="!rounded-full w-full sm:w-auto min-h-[48px] sm:min-w-[144px]"
          >
            <span>{t('servicesSetup.footer.continueButton')}</span>
            <ArrowRight className="h-4 w-4 msw-rtl-flip" aria-hidden="true" />
          </Button>
        </div>
      </div>
    </div>
  );
}

export default OnboardingFooterActions;
