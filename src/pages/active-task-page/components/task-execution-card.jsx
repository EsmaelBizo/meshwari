import { useTranslation } from 'react-i18next';
import {
  CalendarClock,
  Check,
  DollarSign,
  FileText,
  Hourglass,
  ReceiptText,
  RefreshCw,
} from 'lucide-react';
import Button from '../../../components/ui/button';
import { formatCurrency, formatNumber } from '../../../i18n/formatters';

/**
 * Main task execution card: status badge, key task metrics, interactive
 * step-by-step timeline, mathematically synced execution progress bar,
 * and primary/secondary task actions using Meshwari's shared Button.
 */
export function TaskExecutionCard({
  task,
  statusMeta,
  steps,
  progressPercent,
  completedStepsCount,
  onToggleStep,
  onOpenCompletionPage,
  onOpenStatusModal,
}) {
  const { t, i18n } = useTranslation(['dashboard', 'common']);
  const language = i18n.resolvedLanguage || i18n.language;
  const firstIncompleteIndex = steps.findIndex((step) => !step.completed);

  const statusLabel = t(`common:status.${statusMeta.translationKey}`, {
    defaultValue: statusMeta.value,
  });
  const category = task.category || task.title || '—';
  const scheduledTime = task.scheduledTime || task.slotLabel || '—';
  const estimatedTime = task.estimatedTime || '—';

  return (
    <section
      aria-labelledby="task-execution-heading"
      className="rounded-3xl border border-[var(--color-divider)] bg-[var(--color-surface)] p-5 sm:p-7 lg:p-8 shadow-[var(--shadow-sm)]"
    >
      {/* Card Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 space-y-2">
          <span
            className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${statusMeta.badgeClass}`}
          >
            {statusLabel}
          </span>

          <div>
            <h2
              id="task-execution-heading"
              className="font-display text-lg sm:text-xl font-bold text-[var(--color-text-primary)]"
            >
              {category}
            </h2>
            <p className="mt-0.5 text-sm text-[var(--color-text-muted)]">
              {t('activeTask.execution.taskIdLabel')} ·{' '}
              <span
                dir="ltr"
                className="font-medium text-[var(--color-text-secondary)] msw-ltr-isolate"
              >
                {task.code || task.id}
              </span>
            </p>
          </div>
        </div>

        <span
          aria-hidden="true"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--color-primary-soft)] text-[var(--color-primary-text)]"
        >
          <FileText className="h-5 w-5" />
        </span>
      </div>

      {/* 3-Column Task Summary Metrics */}
      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-[var(--meshwari-border-subtle)] bg-[var(--color-background)] p-4">
          <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--color-text-muted)]">
            <CalendarClock className="h-3.5 w-3.5 text-[var(--color-primary-text)]" aria-hidden="true" />
            <span>{t('activeTask.execution.scheduled')}</span>
          </div>
          <p className="mt-1.5 text-sm sm:text-[15px] font-semibold text-[var(--color-text-primary)]">
            {scheduledTime}
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--meshwari-border-subtle)] bg-[var(--color-background)] p-4">
          <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--color-text-muted)]">
            <Hourglass className="h-3.5 w-3.5 text-[var(--color-primary-text)]" aria-hidden="true" />
            <span>{t('activeTask.execution.estimatedTime')}</span>
          </div>
          <p className="mt-1.5 text-sm sm:text-[15px] font-semibold text-[var(--color-text-primary)]">
            {estimatedTime}
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--meshwari-border-subtle)] bg-[var(--color-background)] p-4">
          <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--color-text-muted)]">
            <DollarSign className="h-3.5 w-3.5 text-[var(--color-primary-text)]" aria-hidden="true" />
            <span>{t('activeTask.execution.taskPayment')}</span>
          </div>
          <p
            dir="ltr"
            className="mt-1.5 inline-block font-display text-sm sm:text-[15px] font-bold tabular-nums text-[var(--color-primary-text)] msw-ltr-isolate"
          >
            {task.paymentAmount == null
              ? '—'
              : formatCurrency(task.paymentAmount, { language })}
          </p>
        </div>
      </div>

      <div className="my-6 border-t border-[var(--meshwari-border-subtle)]" />

      {/* Task Steps Timeline */}
      <div>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h3 className="font-display text-base sm:text-lg font-bold text-[var(--color-text-primary)]">
              {t('activeTask.execution.taskSteps')}
            </h3>
            <p className="mt-0.5 text-sm text-[var(--color-text-muted)]">
              {t('activeTask.execution.taskStepsDescription')}
            </p>
          </div>
          {steps.length > 0 && (
            <span className="text-xs font-semibold text-[var(--color-primary-text)]">
              {t('activeTask.execution.stepsCompleted', {
                completed: formatNumber(completedStepsCount, { language }),
                total: formatNumber(steps.length, { language }),
              })}
            </span>
          )}
        </div>

        {steps.length > 0 ? (
          <ol className="mt-5 space-y-1">
            {steps.map((step, index) => {
              const isCurrent = index === firstIncompleteIndex;
              const isLast = index === steps.length - 1;
              const stepNumber = step.number ?? index + 1;
              const stepTitle = step.title || '';
              const stepDescription = step.description || '';

              return (
                <li key={step.id} className="relative flex gap-3.5 pb-5 last:pb-0">
                  {!isLast && (
                    <span
                      aria-hidden="true"
                      className={`absolute start-[15px] top-9 bottom-0 w-0.5 transition-colors duration-300 ${
                        step.completed ? 'bg-[var(--color-primary)]/40' : 'bg-[var(--color-primary-soft-hover)]'
                      }`}
                    />
                  )}

                  <button
                    type="button"
                    onClick={() => onToggleStep(step.id)}
                    aria-pressed={step.completed}
                    aria-label={
                      step.completed
                        ? t('activeTask.execution.markIncompleteAria', {
                            number: stepNumber,
                            title: stepTitle,
                          })
                        : t('activeTask.execution.markCompleteAria', {
                            number: stepNumber,
                            title: stepTitle,
                          })
                    }
                    className={`relative z-10 mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 text-xs font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] focus-visible:ring-offset-2 cursor-pointer ${
                      step.completed
                        ? 'border-[var(--color-primary-border)] bg-[var(--color-primary)] text-white shadow-[0_4px_10px_rgba(0,109,103,0.22)]'
                        : isCurrent
                          ? 'border-[var(--color-primary-border)] bg-[var(--color-primary-soft)] text-[var(--color-primary-text)] ring-4 ring-[var(--color-focus-ring)]/12'
                          : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-muted)] hover:border-[var(--color-primary-border)]/60 hover:text-[var(--color-primary-text)]'
                    }`}
                  >
                    {step.completed ? (
                      <Check className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
                    ) : (
                      <span>{formatNumber(stepNumber, { language })}</span>
                    )}
                  </button>

                  <div
                    className={`flex-1 min-w-0 rounded-2xl px-3.5 py-2.5 transition-colors ${
                      isCurrent
                        ? 'border border-[var(--color-border)] bg-[var(--color-background-secondary)]'
                        : 'border border-transparent hover:bg-[var(--color-background)]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm sm:text-[15px] font-semibold text-[var(--color-text-primary)]">
                          {stepTitle}
                        </span>

                        {isCurrent && (
                          <span className="inline-flex items-center rounded-full bg-[var(--color-primary-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--color-primary-text)]">
                            {t('activeTask.execution.currentStep')}
                          </span>
                        )}

                        {step.completed && (
                          <span className="text-xs font-medium text-[var(--color-primary-text)]">
                            {t('activeTask.execution.done')}
                          </span>
                        )}
                      </div>

                      {isCurrent && (
                        <button
                          type="button"
                          onClick={() => onToggleStep(step.id)}
                          className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-[var(--color-primary)] px-3 py-1 text-xs font-semibold text-white transition-colors hover:bg-[var(--color-primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] focus-visible:ring-offset-2 cursor-pointer"
                        >
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          {t('activeTask.execution.markComplete')}
                        </button>
                      )}
                    </div>

                    <p className="mt-1 text-xs sm:text-sm leading-relaxed text-[var(--color-text-muted)]">
                      {stepDescription}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        ) : (
          <p className="mt-5 text-sm text-[var(--color-text-muted)]">
            {t('activeTask.execution.noSteps')}
          </p>
        )}
      </div>

      {/* Execution Progress Bar */}
      {steps.length > 0 && (
        <div className="mt-7 rounded-2xl border border-[var(--meshwari-border-subtle)] bg-[var(--color-background)] p-4">
          <div className="flex items-center justify-between gap-2 text-sm">
            <span className="font-semibold text-[var(--color-text-primary)]">
              {t('activeTask.execution.executionProgress')}
            </span>
            <span className="font-display font-bold tabular-nums text-[var(--color-primary-text)]">
              {progressPercent}%
            </span>
          </div>

          <div
            role="progressbar"
            aria-label={t('activeTask.execution.progressAria')}
            aria-valuenow={progressPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-[var(--color-primary-soft-hover)]"
          >
            <div
              className="h-full rounded-full bg-[var(--color-primary)] transition-all duration-500 ease-out"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      )}

      {/* Primary & Secondary Action Controls */}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <Button
          variant="primary"
          size="md"
          onClick={onOpenCompletionPage}
          className="w-full sm:w-auto"
        >
          <ReceiptText className="h-[18px] w-[18px]" aria-hidden="true" />
          <span>
            {t('activeTask.execution.completionExpenses')}
          </span>
        </Button>

        <Button
          variant="outline"
          size="md"
          onClick={onOpenStatusModal}
          className="w-full sm:w-auto"
        >
          <RefreshCw className="h-[18px] w-[18px]" aria-hidden="true" />
          <span>{t('activeTask.execution.updateTaskStatus')}</span>
        </Button>
      </div>
    </section>
  );
}

export default TaskExecutionCard;
