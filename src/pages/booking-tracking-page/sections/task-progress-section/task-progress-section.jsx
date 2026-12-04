import { useTranslation } from 'react-i18next';
import { Activity, Check, Info } from 'lucide-react';
import StatusDot from '../../../../components/ui/status-dot';
import { formatNumber } from '../../../../i18n/formatters';
import { TASK_PROGRESS_STEPS } from '../../data/booking-tracking-data';

/**
 * Displays the 4-step booking progress tracker, current live status row,
 * and "What happens next?" guidance callout.
 * Automatically adapts from a vertical timeline on mobile (<md) to a
 * 4-column horizontal stepper on tablet and desktop (md+).
 */
export function TaskProgressSection({ booking }) {
  const { t, i18n } = useTranslation(['dashboard', 'common']);
  const language = i18n.resolvedLanguage || i18n.language;
  const {
    currentStep,
    totalSteps,
    latestUpdateId,
    statusHeadline,
    statusSubtext,
    statusTimestamp,
    nextStepTitle,
    nextStepDescription,
  } = booking;

  const localizedHeadline = latestUpdateId
    ? t(`bookingTracking.updates.entries.${latestUpdateId}.title`, {
        defaultValue: statusHeadline,
      })
    : t('bookingTracking.progress.statusHeadline', {
        defaultValue: statusHeadline,
      });

  const localizedSubtext = latestUpdateId
    ? t(`bookingTracking.updates.entries.${latestUpdateId}.description`, {
        defaultValue: statusSubtext,
      })
    : t('bookingTracking.progress.statusSubtext', {
        defaultValue: statusSubtext,
      });

  const localizedTimestamp = latestUpdateId
    ? t(`bookingTracking.updates.entries.${latestUpdateId}.timestamp`, {
        defaultValue: statusTimestamp,
      })
    : t('bookingTracking.progress.statusTimestamp', {
        defaultValue: statusTimestamp,
      });

  return (
    <section
      aria-labelledby="task-progress-heading"
      className="rounded-2xl border border-[var(--color-divider)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-xs)] sm:p-6"
    >
      {/* Header row */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2
            id="task-progress-heading"
            className="font-display text-lg font-semibold text-[var(--color-text-primary)]"
          >
            {t('bookingTracking.progress.heading')}
          </h2>
          <p className="mt-0.5 text-sm text-[var(--color-text-muted)]">
            {t('bookingTracking.progress.subtitle')}
          </p>
        </div>

        <span className="inline-flex items-center gap-2 rounded-full bg-[var(--color-primary-soft)] px-3.5 py-1.5 text-xs font-semibold text-[var(--color-primary-text)]">
          <StatusDot size="sm" />
          {t('bookingTracking.progress.stepCounter', {
            current: formatNumber(currentStep, { language }),
            total: formatNumber(totalSteps, { language }),
          })}
        </span>
      </div>

      {/* 4-Step Progress Stepper: Vertical on mobile, Horizontal on md+ */}
      <ol
        aria-label={t('bookingTracking.progress.stepsAria')}
        className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-4 md:gap-0"
      >
        {TASK_PROGRESS_STEPS.map((step, index) => {
          const isCompleted = step.id < currentStep;
          const isCurrent = step.id === currentStep;
          const isLast = index === TASK_PROGRESS_STEPS.length - 1;

          return (
            <li
              key={step.key}
              aria-current={isCurrent ? 'step' : undefined}
              className="relative flex items-start gap-3.5 md:block md:pe-4"
            >
              {/* Mobile vertical connector */}
              {!isLast && (
                <span
                  aria-hidden="true"
                  className={`absolute start-[15px] top-9 h-[calc(100%-12px)] w-[2px] md:hidden ${
                    isCompleted ? 'bg-[var(--color-primary)]' : 'bg-[var(--color-primary-soft-hover)]'
                  }`}
                />
              )}

              {/* Step circle + Desktop horizontal connector */}
              <div className="relative flex items-center md:w-full">
                <span
                  className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors ${
                    isCompleted
                      ? 'bg-[var(--color-primary)] text-white'
                      : isCurrent
                        ? 'border-2 border-[var(--color-accent)] bg-[var(--color-accent-soft)] text-[var(--color-primary-text)] shadow-[0_0_0_4px_rgba(164,198,57,0.16)]'
                        : 'border border-[var(--color-border)] bg-[var(--color-background)] text-[var(--color-text-subtle)]'
                  }`}
                >
                  {isCompleted ? (
                    <Check className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
                  ) : (
                    formatNumber(step.id, { language })
                  )}
                </span>

                {/* Desktop horizontal connector */}
                {!isLast && (
                  <span
                    aria-hidden="true"
                    className={`hidden h-[2px] flex-1 md:block ${
                      isCompleted ? 'bg-[var(--color-primary)]' : 'bg-[var(--color-primary-soft-hover)]'
                    }`}
                  />
                )}
              </div>

              {/* Step copy */}
              <div className="min-w-0 pt-0.5 md:mt-3 md:pt-0">
                <p
                  className={`text-sm font-semibold leading-snug ${
                    isCurrent
                      ? 'text-[var(--color-primary-text)]'
                      : isCompleted
                        ? 'text-[var(--color-text-primary)]'
                        : 'text-[var(--color-text-secondary)]'
                  }`}
                >
                  {t(`bookingTracking.progress.steps.${step.key}.label`, {
                    defaultValue: step.label,
                  })}
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-[var(--color-text-subtle)]">
                  {t(`bookingTracking.progress.steps.${step.key}.description`, {
                    defaultValue: step.description,
                  })}
                </p>
              </div>
            </li>
          );
        })}
      </ol>

      {/* Current live status strip */}
      <div
        aria-live="polite"
        className="mt-6 flex flex-col gap-3 border-t border-[var(--color-divider)] pt-5 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="flex items-start gap-3.5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary-text)]">
            <Activity className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-semibold text-[var(--color-text-primary)]">
              {localizedHeadline}
            </p>
            <p className="mt-0.5 text-sm text-[var(--color-text-muted)]">
              {localizedSubtext}
            </p>
          </div>
        </div>

        <time className="shrink-0 ps-[54px] text-xs font-medium text-[var(--color-text-subtle)] sm:ps-0">
          {localizedTimestamp}
        </time>
      </div>

      {/* "What happens next?" info callout */}
      <div className="mt-5 flex items-start gap-3.5 rounded-xl border border-[var(--color-info-border)] bg-[var(--color-info-bg)] p-4">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--color-info-bg)] text-[var(--color-info)]">
          <Info className="h-4 w-4" aria-hidden="true" />
        </span>
        <div>
          <p className="text-sm font-semibold text-[var(--color-text-primary)]">
            {t('bookingTracking.progress.nextStepTitle', {
              defaultValue: nextStepTitle,
            })}
          </p>
          <p className="mt-0.5 text-sm leading-relaxed text-[var(--color-text-secondary)]">
            {t('bookingTracking.progress.nextStepDescription', {
              defaultValue: nextStepDescription,
            })}
          </p>
        </div>
      </div>
    </section>
  );
}

export default TaskProgressSection;
