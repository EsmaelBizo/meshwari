import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Check, X } from 'lucide-react';
import Button from '../../../components/ui/button';

/**
 * Accessible dialog for updating the active task's status and recording
 * an optional local progress note. Mounted conditionally by parent so
 * form state initializes cleanly without synchronous setState in useEffect.
 */
export function UpdateStatusModal({
  currentStatus,
  statusOptions = [],
  onClose,
  onSaveStatus,
}) {
  const { t } = useTranslation(['dashboard', 'common']);
  const [selectedStatus, setSelectedStatus] = useState(currentStatus);
  const [note, setNote] = useState('');

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleSubmit = (event) => {
    event.preventDefault();
    onSaveStatus({
      status: selectedStatus,
      note: note.trim(),
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="update-status-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[var(--color-modal-backdrop)] p-0 sm:p-4 backdrop-blur-[2px]"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl border border-[var(--color-divider)] bg-[var(--color-surface)] p-5 sm:p-6 shadow-[var(--shadow-lg)] max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="update-status-title"
              className="font-display text-xl font-bold text-[var(--color-text-primary)]"
            >
              {t('activeTask.statusModal.title')}
            </h2>
            <p className="mt-1 text-sm text-[var(--color-text-muted)]">
              {t('activeTask.statusModal.subtitle')}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('activeTask.statusModal.closeAria')}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[var(--color-text-muted)] hover:bg-[var(--color-background-secondary)] hover:text-[var(--color-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-5">
          <fieldset className="space-y-2">
            <legend className="text-xs font-semibold uppercase tracking-[0.06em] text-[var(--color-text-muted)]">
              {t('activeTask.statusModal.taskStage')}
            </legend>
            {statusOptions.map((option) => {
              const isSelected = selectedStatus === option.value;
              return (
                <label
                  key={option.value}
                  className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-3.5 transition-colors ${
                    isSelected
                      ? 'border-[var(--color-primary-border)] bg-[var(--color-primary-soft)]/70'
                      : 'border-[var(--color-divider)] bg-[var(--color-surface)] hover:border-[var(--color-primary-border)]/40 hover:bg-[var(--color-background)]'
                  }`}
                >
                  <input
                    type="radio"
                    name="task-status"
                    value={option.value}
                    checked={isSelected}
                    onChange={() => setSelectedStatus(option.value)}
                    className="sr-only"
                  />
                  <span
                    aria-hidden="true"
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                      isSelected
                        ? 'border-[var(--color-primary-border)] bg-[var(--color-primary)] text-white'
                        : 'border-[var(--color-border)] bg-[var(--color-surface)]'
                    }`}
                  >
                    {isSelected && <Check className="h-3 w-3 stroke-[3]" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-[var(--color-text-primary)]">
                      {t(`common:status.${option.translationKey || option.value}`, {
                        defaultValue: option.value,
                      })}
                    </span>
                    <span className="mt-0.5 block text-xs text-[var(--color-text-muted)]">
                      {t(`activeTask.statuses.${option.translationKey || option.value}.description`, {
                        defaultValue: '',
                      })}
                    </span>
                  </span>
                </label>
              );
            })}
          </fieldset>

          <div>
            <label
              htmlFor="status-update-note"
              className="block text-xs font-semibold uppercase tracking-[0.06em] text-[var(--color-text-muted)]"
            >
              {t('activeTask.statusModal.progressNoteLabel')}
            </label>
            <textarea
              id="status-update-note"
              rows={3}
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder={t('activeTask.statusModal.progressNotePlaceholder')}
              className="mt-2 w-full rounded-2xl border border-[var(--color-border)] bg-[var(--color-background)] px-3.5 py-2.5 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-subtle)] focus:border-[var(--color-primary-border)] focus:bg-[var(--color-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--color-focus-ring)]/20"
            />
          </div>

          <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
            <Button variant="outline" size="sm" onClick={onClose} className="w-full sm:w-auto">
              {t('activeTask.statusModal.cancel')}
            </Button>
            <Button type="submit" variant="primary" size="sm" className="w-full sm:w-auto">
              {t('activeTask.statusModal.saveStatus')}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default UpdateStatusModal;
