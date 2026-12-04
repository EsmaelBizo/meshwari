import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { CalendarClock, CheckCircle2, Info, ShieldCheck, X } from 'lucide-react';
import Button from '../../../../../components/ui/button';

export function ErrandDraftModal({
  isOpen,
  query,
  preset,
  durationOption,
  assistant,
  onClose,
  onResetDraft,
  onContinueToRequest,
}) {
  const { t } = useTranslation(['dashboard', 'common']);

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const durationKey = String(durationOption.hours);
  const windowTitle = t(`customerDashboard.planner.durations.${durationKey}.windowTitle`, {
    defaultValue: durationOption.windowTitle,
  });
  const maxStops = t(`customerDashboard.planner.durations.${durationKey}.maxStops`, {
    defaultValue: durationOption.maxStops,
  });
  const assistantName = t(`customerDashboard.planner.assistants.${assistant.id}.name`, {
    defaultValue: assistant.name,
  });
  const presetCategory = preset
    ? t(`customerDashboard.hero.presets.${preset.id}.category`, {
        defaultValue: preset.category,
      })
    : null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-[var(--color-modal-backdrop)] p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="errand-draft-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[480px] rounded-[24px] border border-[var(--meshwari-border-subtle)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-lg)] sm:p-6"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-primary-soft)] px-3 py-1 text-[11px] font-semibold text-[var(--color-primary-text)]">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              {t('customerDashboard.planner.draftModal.badge')}
            </span>
            <h2
              id="errand-draft-modal-title"
              className="mt-2 font-display text-xl font-bold text-[var(--color-text-primary)]"
            >
              {t('customerDashboard.planner.draftModal.title')}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t('customerDashboard.planner.draftModal.closeAria')}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-background-secondary)] hover:text-[var(--color-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <dl className="mt-5 space-y-3 rounded-2xl border border-[var(--color-divider)] bg-[var(--meshwari-surface-subtle)] p-4 text-sm">
          <div>
            <dt className="text-xs font-medium text-[var(--color-text-muted)]">
              {t('customerDashboard.planner.draftModal.taskDescriptionLabel')}
            </dt>
            <dd className="mt-1 font-medium text-[var(--color-text-primary)]">
              {query.trim() || t('customerDashboard.planner.draftModal.defaultQuery')}
            </dd>
          </div>

          <div className="grid grid-cols-1 gap-3 border-t border-[var(--color-divider)] pt-3 sm:grid-cols-2">
            <div>
              <dt className="flex items-center gap-1.5 text-xs font-medium text-[var(--color-text-muted)]">
                <CalendarClock className="h-3.5 w-3.5 text-[var(--color-primary-text)]" aria-hidden="true" />
                {t('customerDashboard.planner.draftModal.bookingWindowLabel')}
              </dt>
              <dd className="mt-1 font-semibold text-[var(--color-text-primary)]">
                {t('customerDashboard.planner.liveWindow.windowSummary', {
                  windowTitle,
                  maxStops,
                })}
              </dd>
            </div>

            <div>
              <dt className="flex items-center gap-1.5 text-xs font-medium text-[var(--color-text-muted)]">
                <ShieldCheck className="h-3.5 w-3.5 text-[var(--color-primary-text)]" aria-hidden="true" />
                {t('customerDashboard.planner.draftModal.preferredAssistantLabel')}
              </dt>
              <dd className="mt-1 font-semibold text-[var(--color-text-primary)]">
                {assistantName} ({assistant.rating} ★)
              </dd>
            </div>
          </div>

          {presetCategory && (
            <div className="border-t border-[var(--color-divider)] pt-3">
              <dt className="text-xs font-medium text-[var(--color-text-muted)]">
                {t('customerDashboard.planner.draftModal.categoryLabel')}
              </dt>
              <dd className="mt-1 inline-block rounded-full bg-[var(--color-surface)] px-2.5 py-0.5 text-xs font-medium text-[var(--color-primary-text)] ring-1 ring-[var(--color-border)]">
                {presetCategory}
              </dd>
            </div>
          )}
        </dl>

        <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-[var(--color-primary-soft)]/80 p-3 text-xs leading-relaxed text-[var(--color-success)]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary-text)]" aria-hidden="true" />
          <p>{t('customerDashboard.planner.draftModal.previewNotice')}</p>
        </div>

        <div className="mt-5 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onResetDraft}
            className="w-full sm:w-auto"
          >
            {t('customerDashboard.planner.draftModal.editDetails')}
          </Button>
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={onContinueToRequest || onClose}
            className="w-full sm:w-auto"
          >
            {onContinueToRequest
              ? t('customerDashboard.planner.draftModal.continueToRequest')
              : t('customerDashboard.planner.draftModal.done')}
          </Button>
        </div>
      </div>
    </div>
  );
}

export default ErrandDraftModal;
