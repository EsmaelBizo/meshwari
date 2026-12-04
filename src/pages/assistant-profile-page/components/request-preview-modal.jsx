import { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, Info, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Button from '../../../components/ui/button';
import { formatCurrency } from '../../../i18n/formatters';

const TIME_WINDOW_IDS = ['today_2pm', 'today_5pm', 'tomorrow_10am', 'flexible_week'];

/**
 * Frontend-only request draft preview modal.
 */
export function RequestPreviewModal({
  isOpen,
  assistant,
  initialServiceId,
  onClose,
}) {
  const { t, i18n } = useTranslation(['services', 'common']);
  const defaultServiceId =
    initialServiceId || assistant.services[0]?.id || 'shopping-assistance';

  const [serviceId, setServiceId] = useState(defaultServiceId);
  const [preferredWindowId, setPreferredWindowId] = useState(TIME_WINDOW_IDS[0]);
  const [taskNotes, setTaskNotes] = useState('');
  const [hasNotesError, setHasNotesError] = useState(false);
  const [draftPrepared, setDraftPrepared] = useState(false);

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

  const selectedService = assistant.services.find((s) => s.id === serviceId);
  const selectedServiceTitle = selectedService
    ? t(`assistantProfile.mockData.services.${selectedService.id}.title`, {
        defaultValue: selectedService.title,
      })
    : '';
  const preferredWindowLabel = t(
    `assistantProfile.requestModal.timeWindows.${preferredWindowId}`
  );
  const formattedRate = formatCurrency(assistant.startingRate.amount, {
    language: i18n.language,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
  const rateUnit = t('assistantProfile.mockData.rateUnit', {
    defaultValue: assistant.startingRate.unit,
  });

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!taskNotes.trim()) {
      setHasNotesError(true);
      return;
    }
    setHasNotesError(false);
    setDraftPrepared(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[var(--color-modal-backdrop)] p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="request-modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg rounded-t-3xl border border-[var(--color-divider)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-lg)] sm:rounded-2xl sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--color-primary-text)]">
              {t('assistantProfile.requestModal.eyebrow')}
            </p>
            <h2
              id="request-modal-title"
              className="mt-1 font-display text-lg font-bold text-[var(--color-text-primary)] sm:text-xl"
            >
              {t('assistantProfile.requestModal.title', { name: assistant.name })}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t('assistantProfile.requestModal.closeAria')}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {draftPrepared ? (
          <div className="mt-5">
            <div className="rounded-2xl border border-[var(--color-primary-border)]/20 bg-[var(--color-primary-soft)] p-4">
              <div className="flex items-start gap-3">
                <CheckCircle2
                  className="mt-0.5 h-5 w-5 shrink-0 text-[var(--color-primary-text)]"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-display text-sm font-semibold text-[var(--color-text-primary)]">
                    {t('assistantProfile.requestModal.draftReadyTitle')}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--color-text-secondary)]">
                    {t('assistantProfile.requestModal.draftReadyDescription', {
                      firstName: assistant.firstName,
                    })}
                  </p>
                </div>
              </div>

              <dl className="mt-4 space-y-2 border-t border-[var(--color-border)]/70 pt-3 text-xs">
                <div className="flex justify-between gap-3">
                  <dt className="text-[var(--color-text-muted)]">
                    {t('assistantProfile.requestModal.service')}
                  </dt>
                  <dd className="font-semibold text-[var(--color-text-primary)]">
                    {selectedServiceTitle}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-[var(--color-text-muted)]">
                    {t('assistantProfile.requestModal.preferredTime')}
                  </dt>
                  <dd className="font-semibold text-[var(--color-text-primary)]">
                    {preferredWindowLabel}
                  </dd>
                </div>
                <div>
                  <dt className="text-[var(--color-text-muted)]">
                    {t('assistantProfile.requestModal.taskSummary')}
                  </dt>
                  <dd className="mt-1 rounded-xl bg-[var(--color-surface)] p-2.5 text-[var(--color-text-primary)]">
                    {taskNotes}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="mt-5 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setDraftPrepared(false)}
              >
                {t('assistantProfile.requestModal.editDraft')}
              </Button>
              <Button variant="primary" size="sm" onClick={onClose}>
                {t('assistantProfile.requestModal.done')}
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
            <div>
              <label
                htmlFor="request-service-select"
                className="block text-xs font-semibold text-[var(--color-text-primary)]"
              >
                {t('assistantProfile.requestModal.serviceType')}
              </label>
              <select
                id="request-service-select"
                value={serviceId}
                onChange={(event) => setServiceId(event.target.value)}
                className="mt-1.5 w-full min-h-[44px] rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 text-sm text-[var(--color-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)]"
              >
                {assistant.services.map((service) => (
                  <option key={service.id} value={service.id}>
                    {t(`assistantProfile.mockData.services.${service.id}.title`, {
                      defaultValue: service.title,
                    })}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="request-time-select"
                className="block text-xs font-semibold text-[var(--color-text-primary)]"
              >
                {t('assistantProfile.requestModal.preferredTimeWindow')}
              </label>
              <select
                id="request-time-select"
                value={preferredWindowId}
                onChange={(event) => setPreferredWindowId(event.target.value)}
                className="mt-1.5 w-full min-h-[44px] rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 text-sm text-[var(--color-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)]"
              >
                {TIME_WINDOW_IDS.map((windowId) => (
                  <option key={windowId} value={windowId}>
                    {t(`assistantProfile.requestModal.timeWindows.${windowId}`)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="request-task-notes"
                className="block text-xs font-semibold text-[var(--color-text-primary)]"
              >
                {t('assistantProfile.requestModal.whatNeedHelpWith')}
              </label>
              <textarea
                id="request-task-notes"
                rows={3}
                value={taskNotes}
                onChange={(event) => {
                  setTaskNotes(event.target.value);
                  if (hasNotesError) setHasNotesError(false);
                }}
                placeholder={t('assistantProfile.requestModal.taskNotesPlaceholder')}
                className={`mt-1.5 w-full rounded-xl border bg-[var(--color-surface)] px-3.5 py-2.5 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-subtle)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] ${
                  hasNotesError ? 'border-[var(--color-error)]' : 'border-[var(--color-border)]'
                }`}
              />
              {hasNotesError && (
                <p role="alert" className="mt-1 text-xs font-medium text-[var(--color-error)]">
                  {t('assistantProfile.requestModal.taskNotesError')}
                </p>
              )}
            </div>

            <div className="flex items-start gap-2 rounded-xl bg-[var(--color-background-secondary)] p-3 text-xs text-[var(--color-text-secondary)]">
              <Info
                className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary-text)]"
                aria-hidden="true"
              />
              <span>
                {t('assistantProfile.requestModal.rateNotice', {
                  rate: formattedRate,
                  unit: rateUnit,
                  firstName: assistant.firstName,
                })}
              </span>
            </div>

            <div className="flex flex-col-reverse gap-2.5 pt-1 sm:flex-row sm:justify-end">
              <Button variant="outline" size="sm" onClick={onClose}>
                {t('assistantProfile.requestModal.cancel')}
              </Button>
              <Button type="submit" variant="primary" size="sm">
                <span>{t('assistantProfile.requestModal.previewDraft')}</span>
                <ArrowRight className="msw-rtl-flip h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default RequestPreviewModal;
