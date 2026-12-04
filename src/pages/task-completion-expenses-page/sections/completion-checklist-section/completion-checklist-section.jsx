import { useTranslation } from 'react-i18next';
import { Check } from 'lucide-react';
import { formatNumber } from '../../../../i18n/formatters';

/**
 * Section 1: Interactive task completion checklist with live progress counter and bar.
 */
export function CompletionChecklistSection({
  steps,
  completedCount,
  onToggleStep,
  disabled = false,
}) {
  const { t, i18n } = useTranslation(['dashboard', 'common']);
  const language = i18n.resolvedLanguage || i18n.language;
  const totalCount = steps.length;
  const progressPercent =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const isAllComplete = totalCount > 0 && completedCount === totalCount;

  return (
    <section aria-labelledby="checklist-heading">
      <div className="flex items-center justify-between gap-3">
        <h2
          id="checklist-heading"
          className="font-display text-base sm:text-[17px] font-bold text-[var(--meshwari-pine)]"
        >
          {t('taskCompletion.checklist.heading')}
        </h2>

        <span
          aria-live="polite"
          className={`inline-flex shrink-0 items-center rounded-full px-3 py-1 text-xs font-bold tabular-nums transition-colors ${
            isAllComplete
              ? 'bg-[var(--meshwari-teal)] text-white'
              : 'bg-[var(--meshwari-mint)] text-[var(--color-primary-text)]'
          }`}
        >
          {formatNumber(completedCount, { language })} / {formatNumber(totalCount, { language })}
        </span>
      </div>

      {/* Subtle completion progress bar */}
      <div
        role="progressbar"
        aria-label={t('taskCompletion.checklist.progressAria')}
        aria-valuenow={completedCount}
        aria-valuemin={0}
        aria-valuemax={totalCount}
        className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[var(--meshwari-mint)]"
      >
        <div
          className="h-full rounded-full bg-[var(--meshwari-teal)] transition-all duration-300 ease-out"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      <ul className="mt-4 space-y-2.5">
        {steps.map((step) => {
          const inputId = `checklist-${step.id}`;
          return (
            <li key={step.id}>
              <label
                htmlFor={inputId}
                className={`group flex items-start sm:items-center gap-3.5 rounded-xl border px-4 py-3.5 transition-all ${
                  disabled
                    ? 'cursor-not-allowed opacity-75'
                    : 'cursor-pointer hover:border-[var(--meshwari-teal)]/40 hover:bg-[var(--meshwari-mist)]'
                } ${
                  step.completed
                    ? 'border-[var(--meshwari-mint)] bg-[var(--meshwari-mist)]/90'
                    : 'border-[var(--meshwari-border)]/70 bg-[var(--meshwari-surface)]'
                }`}
              >
                <input
                  id={inputId}
                  type="checkbox"
                  checked={step.completed}
                  disabled={disabled}
                  onChange={() => onToggleStep(step.id)}
                  className="peer sr-only"
                />
                <span
                  aria-hidden="true"
                  className={`mt-0.5 sm:mt-0 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--color-focus-ring)] peer-focus-visible:ring-offset-2 ${
                    step.completed
                      ? 'border-[var(--meshwari-teal)] bg-[var(--meshwari-teal)] text-white'
                      : 'border-[var(--meshwari-border)] bg-[var(--color-surface)] text-transparent group-hover:border-[var(--meshwari-teal)]'
                  }`}
                >
                  <Check className="h-3.5 w-3.5 stroke-[3]" />
                </span>

                <span
                  className={`text-sm leading-snug transition-colors ${
                    step.completed
                      ? 'font-medium text-[var(--meshwari-pine)]'
                      : 'text-[var(--meshwari-ink-soft)]'
                  }`}
                >
                  {t(`taskCompletion.checklist.steps.${step.id}`, {
                    defaultValue: step.label,
                  })}
                </span>
              </label>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default CompletionChecklistSection;
