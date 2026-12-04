import { useTranslation } from 'react-i18next';
import { Clock, MessageSquare, Pause, Play, Timer, User } from 'lucide-react';
import StatusDot from '../../../components/ui/status-dot';

/**
 * Page header displaying the task title, Active Task pill with Meshwari's
 * shared StatusDot, client/slot metadata, and an aligned live elapsed timer.
 */
export function TaskHeaderBar({
  title,
  taskCode,
  clientName,
  slotLabel,
  formattedTime,
  isTimerRunning,
  isCompleted,
  onToggleTimer,
  onOpenChat,
}) {
  const { t } = useTranslation(['dashboard', 'common']);

  return (
    <section
      aria-label={t('activeTask.header.ariaLabel')}
      className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
    >
      {/* Start: Task Title + Active Pill + Client/Slot Metadata */}
      <div className="min-w-0 space-y-2.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-2 rounded-full bg-[var(--color-primary-soft)] px-3 py-1 text-xs font-semibold text-[var(--color-primary-text)]">
            {isCompleted ? (
              <span
                className="h-2 w-2 rounded-full bg-[var(--color-primary)]"
                aria-hidden="true"
              />
            ) : (
              <StatusDot size="sm" />
            )}
            <span>
              {isCompleted
                ? t('activeTask.header.completedTask')
                : t('activeTask.header.activeTask')}
            </span>
            <span aria-hidden="true" className="text-[var(--color-primary-text)]/50">
              ·
            </span>
            <span dir="ltr" className="msw-ltr-isolate">
              {taskCode}
            </span>
          </span>

          {!isTimerRunning && !isCompleted && (
            <span className="inline-flex items-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-0.5 text-xs font-medium text-[var(--color-text-secondary)]">
              {t('activeTask.header.timerPaused')}
            </span>
          )}
        </div>

        <h1 className="msw-page-title text-2xl sm:text-[28px] lg:text-[32px] font-bold leading-[var(--leading-page-title)] tracking-[var(--tracking-heading)] text-[var(--color-text-primary)] break-words">
          {title}
        </h1>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm text-[var(--color-text-secondary)]">
          <span className="inline-flex items-center gap-1.5">
            <User className="h-4 w-4 shrink-0 text-[var(--color-primary-text)]" aria-hidden="true" />
            <span>
              {t('activeTask.header.clientLabel')}{' '}
              <strong className="font-semibold text-[var(--color-text-primary)]">{clientName}</strong>
            </span>
          </span>

          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-4 w-4 shrink-0 text-[var(--color-primary-text)]" aria-hidden="true" />
            <span>{slotLabel}</span>
          </span>

          {onOpenChat && (
            <button
              type="button"
              onClick={onOpenChat}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-primary-border)]/40 bg-[var(--color-primary-soft)] px-3 py-1 text-xs font-semibold text-[var(--color-primary-text)] transition-colors hover:bg-[var(--color-primary-soft-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
            >
              <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('taskChat.buttonLabel')}</span>
            </button>
          )}
        </div>
      </div>

      {/* End: Aligned Elapsed Timer Control */}
      <div className="flex items-center justify-between sm:justify-end gap-3 rounded-2xl border border-[var(--color-divider)] bg-[var(--color-surface)] px-4 py-2.5 shadow-[var(--shadow-sm)] self-stretch sm:self-end shrink-0">
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary-text)]"
          >
            <Timer className="h-[18px] w-[18px]" />
          </span>
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--color-text-muted)]">
              {t('activeTask.header.elapsedTime')}
            </p>
            <p
              dir="ltr"
              aria-live="off"
              className="font-display text-lg font-bold tabular-nums tracking-[0.03em] text-[var(--color-text-primary)] msw-ltr-isolate"
            >
              {formattedTime}
            </p>
          </div>
        </div>

        {!isCompleted && (
          <button
            type="button"
            onClick={onToggleTimer}
            aria-label={
              isTimerRunning
                ? t('activeTask.header.pauseAria')
                : t('activeTask.header.resumeAria')
            }
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-1.5 text-xs font-semibold text-[var(--color-text-primary)] transition-colors hover:border-[var(--color-primary-border)] hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-primary-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] focus-visible:ring-offset-2 cursor-pointer"
          >
            {isTimerRunning ? (
              <>
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t('activeTask.header.pause')}</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t('activeTask.header.resume')}</span>
              </>
            )}
          </button>
        )}
      </div>
    </section>
  );
}

export default TaskHeaderBar;
