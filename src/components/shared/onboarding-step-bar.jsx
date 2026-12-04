import { useTranslation } from 'react-i18next';

/**
 * Unified 6-step segmented progress bar for the Assistant Onboarding wizard.
 * Completed steps: Deep Teal Deeper (--meshwari-teal-deeper)
 * Current step: Fresh Lime (--meshwari-lime)
 * Upcoming steps: Border neutral (--meshwari-border)
 */
export function OnboardingStepBar({
  currentStep = 1,
  totalSteps = 6,
  stepLabel,
  stepTitle,
  stepTitles,
  steps,
  contained = true,
  className = '',
}) {
  const { t } = useTranslation('common');
  const defaultSteps = [1, 2, 3, 4, 5, 6].map((num) => t(`onboardingBar.steps.${num}`));
  const titles = stepTitles || steps || defaultSteps;
  const resolvedLabel =
    stepLabel ||
    stepTitle ||
    titles[currentStep - 1] ||
    t('onboardingBar.stepFallback', { number: currentStep });
  const segments = Array.from({ length: totalSteps }, (_, index) => index + 1);

  return (
    <section
      aria-label={t('onboardingBar.ariaLabel')}
      className={`${contained ? 'msw-container pt-4 sm:pt-5' : 'w-full'} ${className}`}
    >
      <div
        role="progressbar"
        aria-valuenow={currentStep}
        aria-valuemin={1}
        aria-valuemax={totalSteps}
        aria-valuetext={t('onboardingBar.stepValueText', {
          current: currentStep,
          total: totalSteps,
          label: resolvedLabel,
        })}
        className="grid gap-2 sm:gap-2.5"
        style={{ gridTemplateColumns: `repeat(${totalSteps}, minmax(0, 1fr))` }}
      >
        {segments.map((stepNumber) => {
          const isCompleted = stepNumber < currentStep;
          const isCurrent = stepNumber === currentStep;
          const label =
            typeof titles[stepNumber - 1] === 'string'
              ? titles[stepNumber - 1]
              : titles[stepNumber - 1]?.label;
          const title = label
            ? t('onboardingBar.stepTooltip', { number: stepNumber, label })
            : t('onboardingBar.stepFallback', { number: stepNumber });

          let barColorClass = 'bg-[var(--meshwari-border)]';
          if (isCompleted) barColorClass = 'bg-[var(--meshwari-teal-deeper)]';
          else if (isCurrent) barColorClass = 'bg-[var(--meshwari-lime)]';

          return (
            <div
              key={stepNumber}
              title={title}
              className={`h-1.5 w-full rounded-full transition-colors duration-300 ${barColorClass}`}
            />
          );
        })}
      </div>

      <div className="mt-2 flex items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-[var(--color-primary-text)] msw-num">
          {t('onboardingBar.stepCounter', { current: currentStep, total: totalSteps })}
        </span>
        <span className="truncate font-medium text-[var(--meshwari-ink-muted)]">
          {resolvedLabel}
        </span>
      </div>
    </section>
  );
}

export default OnboardingStepBar;
