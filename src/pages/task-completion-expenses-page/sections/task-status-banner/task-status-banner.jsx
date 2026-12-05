import { useTranslation } from 'react-i18next';
import { CheckCircle2, Info } from 'lucide-react';
import StatusDot from '../../../../components/ui/status-dot';
import {
  getTaskStatusTranslationKey,
  TASK_STATUS,
} from '../../../../constants/task-status';

/**
 * Full-width task context banner showing task code, status indicator,
 * and client review workflow explanation.
 */
export function TaskStatusBanner({
  taskCode,
  taskStatus = TASK_STATUS.IN_PROGRESS,
  isSubmitted,
  submittedAt,
}) {
  const { t } = useTranslation(['dashboard', 'common']);
  const statusKey = isSubmitted
    ? 'pendingClientReview'
    : getTaskStatusTranslationKey(taskStatus, 'inProgress');
  const statusLabel = t(`common:status.${statusKey}`, {
    defaultValue: isSubmitted
      ? t('taskCompletion.banner.statusPendingReview')
      : t('taskCompletion.banner.statusInProgress'),
  });

  return (
    <section
      aria-label={t('taskCompletion.banner.ariaLabel')}
      className={`rounded-2xl border px-4 py-4 sm:px-5 sm:py-5 transition-colors ${
        isSubmitted
          ? 'border-[var(--meshwari-teal)]/30 bg-[var(--meshwari-mist)]'
          : 'border-[var(--meshwari-mint)] bg-[var(--meshwari-mist)]/85'
      }`}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <div className="flex items-start gap-3.5 min-w-0">
          <div
            aria-hidden="true"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--meshwari-mint)] text-[var(--color-primary-text)]"
          >
            {isSubmitted ? (
              <CheckCircle2 className="h-5 w-5" />
            ) : (
              <Info className="h-5 w-5" />
            )}
          </div>

          <div className="min-w-0">
            <p className="font-display text-sm sm:text-[15px] font-bold text-[var(--meshwari-pine)]">
              <span>
                {t('taskCompletion.banner.taskPrefix')}{' '}
                <span dir="ltr" className="msw-ltr-isolate">
                  {taskCode}
                </span>
              </span>
              <span className="mx-1.5 text-[var(--meshwari-ink-subtle)]" aria-hidden="true">
                ·
              </span>
              <span className="text-[var(--color-primary-text)]">{statusLabel}</span>
            </p>
            <p className="mt-1 text-xs sm:text-[13px] leading-relaxed text-[var(--meshwari-ink-soft)]">
              {isSubmitted
                ? submittedAt
                  ? t('taskCompletion.banner.submittedDescWithTime', {
                      time: submittedAt,
                    })
                  : t('taskCompletion.banner.submittedDesc')
                : t('taskCompletion.banner.inProgressDesc')}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:shrink-0 sm:justify-end">
          <span
            className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold ${
              isSubmitted
                ? 'bg-[var(--meshwari-teal)] text-white'
                : 'bg-[var(--meshwari-mint)] text-[var(--color-primary-text)]'
            }`}
          >
            <StatusDot size="sm" />
            <span>{statusLabel}</span>
          </span>

        </div>
      </div>
    </section>
  );
}

export default TaskStatusBanner;
