import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { CheckCircle2, Info, ReceiptText, X } from 'lucide-react';
import Button from '../../../components/ui/button';
import { formatNumber } from '../../../i18n/formatters';
import { formatCurrency } from '../utils/format-currency';

/**
 * Accessible confirmation dialog shown before changing local demo task status
 * to Pending Client Review. Clearly marks that submission is frontend-only.
 */
export function SubmissionReviewModal({
  isOpen,
  taskCode,
  completedStepsCount,
  totalStepsCount,
  proofPhoto,
  notes,
  expenses,
  totalExpenses,
  onClose,
  onConfirm,
}) {
  const { t, i18n } = useTranslation(['dashboard', 'common']);
  const language = i18n.resolvedLanguage || i18n.language;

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

  if (!isOpen) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="review-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--color-modal-backdrop)] p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-[var(--meshwari-border)] bg-[var(--color-surface)] p-5 sm:p-6 shadow-[var(--shadow-lg)]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="review-modal-title"
              className="font-display text-lg sm:text-xl font-bold text-[var(--meshwari-pine)]"
            >
              {t('taskCompletion.reviewModal.title', { code: taskCode })}
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-[var(--meshwari-ink-muted)]">
              {t('taskCompletion.reviewModal.subtitle')}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t('taskCompletion.reviewModal.closeAria')}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[var(--meshwari-ink-muted)] transition-colors hover:bg-[var(--meshwari-surface)] hover:text-[var(--meshwari-pine)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 space-y-3 rounded-xl border border-[var(--meshwari-mint)] bg-[var(--meshwari-mist)]/70 p-4 text-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-[var(--meshwari-ink-soft)]">
              <CheckCircle2
                className="h-4 w-4 text-[var(--color-primary-text)]"
                aria-hidden="true"
              />
              {t('taskCompletion.reviewModal.completedSteps')}
            </span>
            <span className="font-semibold tabular-nums text-[var(--meshwari-pine)]">
              {t('taskCompletion.reviewModal.confirmedCount', {
                completed: formatNumber(completedStepsCount, { language }),
                total: formatNumber(totalStepsCount, { language }),
              })}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="text-[var(--meshwari-ink-soft)]">
              {t('taskCompletion.reviewModal.proofPhoto')}
            </span>
            <span className="truncate max-w-[200px] font-semibold text-[var(--meshwari-pine)]">
              {proofPhoto?.name || t('taskCompletion.reviewModal.attachedFallback')}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-[var(--meshwari-ink-soft)]">
              <ReceiptText
                className="h-4 w-4 text-[var(--color-primary-text)]"
                aria-hidden="true"
              />
              {t('taskCompletion.reviewModal.reimbursableExpenses', {
                count: formatNumber(expenses.length, { language }),
              })}
            </span>
            <span
              dir="ltr"
              className="font-display font-bold tabular-nums text-[var(--color-primary-text)] msw-ltr-isolate"
            >
              {formatCurrency(totalExpenses, language)}
            </span>
          </div>

          {notes.trim() && (
            <div className="border-t border-[var(--meshwari-mint)] pt-2.5">
              <p className="text-xs font-semibold text-[var(--meshwari-ink-muted)]">
                {t('taskCompletion.reviewModal.completionNotes')}
              </p>
              <p className="mt-1 line-clamp-3 text-xs leading-relaxed text-[var(--meshwari-pine)]">
                {notes.trim()}
              </p>
            </div>
          )}
        </div>

        <div className="mt-4 flex items-start gap-2 rounded-xl border border-[var(--meshwari-border)] bg-[var(--meshwari-surface)] px-3.5 py-2.5 text-xs text-[var(--meshwari-ink-soft)]">
          <Info
            className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary-text)]"
            aria-hidden="true"
          />
          <span>
            {t('taskCompletion.reviewModal.previewNoticePrefix')}{' '}
            <strong className="text-[var(--meshwari-pine)]">
              {t('taskCompletion.reviewModal.previewNoticeStatus')}
            </strong>{' '}
            {t('taskCompletion.reviewModal.previewNoticeSuffix')}
          </span>
        </div>

        <div className="mt-5 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            className="w-full sm:w-auto"
          >
            {t('taskCompletion.reviewModal.backToEdit')}
          </Button>
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={onConfirm}
            className="w-full sm:w-auto"
          >
            {t('taskCompletion.reviewModal.confirmSubmit')}
          </Button>
        </div>
      </div>
    </div>
  );
}

export default SubmissionReviewModal;
