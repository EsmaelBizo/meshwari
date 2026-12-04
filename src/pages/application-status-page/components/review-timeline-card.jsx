import { useTranslation } from 'react-i18next';
import { Check, CheckCircle2, ChevronDown } from 'lucide-react';

/**
 * Application review timeline card showing the three verification stages.
 * Connects step indicators with a subtle vertical rail for clear progression
 * and includes an expandable summary of submitted items under Step 1.
 */
export function ReviewTimelineCard({
  steps,
  submittedChecklistIds = [],
  isDetailsExpanded,
  onToggleDetails,
}) {
  const { t } = useTranslation(['onboarding', 'common']);

  return (
    <section
      aria-label={t('applicationStatus.timeline.ariaLabel')}
      className="flex h-full flex-col justify-center rounded-[28px] border border-[var(--meshwari-border)]/70 bg-[var(--color-surface)] p-6 shadow-[0_1px_3px_rgba(24,46,44,0.05),0_10px_28px_rgba(0,60,57,0.04)] sm:p-8 lg:p-9"
    >
      <ol className="relative space-y-7 sm:space-y-8">
        {steps.map((step, index) => {
          const isLast = index === steps.length - 1;
          const isCompleted = step.state === 'completed';
          const isCurrent = step.state === 'current';

          return (
            <li
              key={step.id}
              aria-current={isCurrent ? 'step' : undefined}
              className="relative flex items-start gap-4"
            >
              {/* Connecting vertical line between steps */}
              {!isLast && (
                <span
                  aria-hidden="true"
                  className={`absolute start-[13px] top-8 bottom-[-28px] w-0.5 sm:bottom-[-32px] ${
                    isCompleted
                      ? 'bg-[var(--meshwari-lime)]/60'
                      : 'bg-[var(--meshwari-mint)]'
                  }`}
                />
              )}

              {/* Step indicator badge */}
              <div className="relative z-10 mt-0.5 shrink-0">
                {isCompleted ? (
                  <span
                    aria-hidden="true"
                    className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--meshwari-lime)] text-[var(--color-primary-text)]"
                  >
                    <Check className="h-4 w-4 stroke-[2.5]" />
                  </span>
                ) : isCurrent ? (
                  <span
                    aria-hidden="true"
                    className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-[var(--meshwari-teal-deeper)] bg-[var(--meshwari-mist)] text-xs font-bold text-[var(--color-primary-text)]"
                  >
                    {step.stepNumber}
                  </span>
                ) : (
                  <span
                    aria-hidden="true"
                    className="flex h-7 w-7 items-center justify-center rounded-full border border-[var(--meshwari-border)] bg-[var(--meshwari-surface)] text-xs font-semibold text-[var(--meshwari-ink-muted)]"
                  >
                    {step.stepNumber}
                  </span>
                )}
              </div>

              {/* Step text content */}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3
                    className={`font-display text-base font-semibold leading-snug sm:text-[17px] ${
                      isCompleted || isCurrent
                        ? 'text-[var(--color-primary-text)]'
                        : 'text-[var(--meshwari-ink-soft)]'
                    }`}
                  >
                    {t(`applicationStatus.timeline.steps.${step.id}.title`)}
                  </h3>

                  {isCurrent && (
                    <span className="inline-flex items-center rounded-full bg-[var(--meshwari-mist)] px-2.5 py-0.5 text-xs font-semibold text-[var(--color-primary-text)]">
                      {t('applicationStatus.timeline.activeBadge')}
                    </span>
                  )}
                </div>

                <p className="mt-1 text-sm leading-relaxed text-[var(--meshwari-ink-muted)]">
                  {t(`applicationStatus.timeline.steps.${step.id}.description`)}
                </p>

                {step.hasDetails && submittedChecklistIds.length > 0 && (
                  <div className="mt-2.5">
                    <button
                      type="button"
                      onClick={onToggleDetails}
                      aria-expanded={isDetailsExpanded}
                      aria-controls="submitted-items-summary"
                      className="inline-flex items-center gap-1.5 rounded-lg py-1 text-xs font-semibold text-[var(--color-primary-text)] transition-colors hover:text-[var(--color-primary-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] focus-visible:ring-offset-2 cursor-pointer"
                    >
                      <span>
                        {isDetailsExpanded
                          ? t('applicationStatus.timeline.hideSubmittedItems')
                          : t('applicationStatus.timeline.viewSubmittedItems')}
                      </span>
                      <ChevronDown
                        className={`h-3.5 w-3.5 transition-transform duration-200 ${
                          isDetailsExpanded ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>

                    {isDetailsExpanded && (
                      <ul
                        id="submitted-items-summary"
                        className="mt-2 space-y-1.5 rounded-2xl border border-[var(--meshwari-mint)] bg-[var(--meshwari-surface)] p-3.5"
                      >
                        {submittedChecklistIds.map((itemId) => (
                          <li
                            key={itemId}
                            className="flex items-start gap-2 text-xs leading-relaxed text-[var(--meshwari-ink-soft)] sm:text-[13px]"
                          >
                            <CheckCircle2
                              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--color-primary-text)]"
                              aria-hidden="true"
                            />
                            <span>{t(`applicationStatus.timeline.checklist.${itemId}`)}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

export default ReviewTimelineCard;
