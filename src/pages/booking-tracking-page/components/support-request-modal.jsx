import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CheckCircle2, HelpCircle, X } from 'lucide-react';
import Button from '../../../components/ui/button';
import { SUPPORT_ISSUE_CATEGORIES } from '../data/booking-tracking-data';

/**
 * Page-local support request modal triggered from the "Need help with this task?" card.
 * Frontend-only local state submission (does not invoke any backend endpoint).
 */
export function SupportRequestModal({ isOpen, onClose, bookingReference }) {
  const { t } = useTranslation(['dashboard', 'common']);
  const [category, setCategory] = useState(SUPPORT_ISSUE_CATEGORIES[0].value);
  const [message, setMessage] = useState('');
  const [hasError, setHasError] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleClose = () => {
    setSubmitted(false);
    setHasError(false);
    setMessage('');
    onClose();
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!message.trim()) {
      setHasError(true);
      return;
    }
    setHasError(false);
    setSubmitted(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--color-modal-backdrop)] p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="support-request-modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) handleClose();
      }}
    >
      <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-lg)]">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary-text)]">
              <HelpCircle className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2
                id="support-request-modal-title"
                className="font-display text-lg font-bold text-[var(--color-text-primary)]"
              >
                {t('bookingTracking.supportModal.title')}
              </h2>
              <p className="text-xs text-[var(--color-text-muted)]">
                {t('bookingTracking.supportModal.bookingReference')}{' '}
                <span dir="ltr" className="font-semibold text-[var(--color-text-primary)] msw-ltr-isolate">
                  {bookingReference}
                </span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label={t('bookingTracking.supportModal.closeAria')}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-background-secondary)] hover:text-[var(--color-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {submitted ? (
          <div className="mt-6 rounded-xl border border-[var(--color-border)] bg-[var(--color-primary-soft)] p-4 text-center">
            <CheckCircle2
              className="mx-auto h-9 w-9 text-[var(--color-primary-text)]"
              aria-hidden="true"
            />
            <h3 className="mt-2.5 font-display text-base font-bold text-[var(--color-text-primary)]">
              {t('bookingTracking.supportModal.submittedTitle')}
            </h3>
            <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
              {t('bookingTracking.supportModal.submittedDescription', {
                reference: bookingReference,
              })}
            </p>
            <Button
              variant="primary"
              size="sm"
              onClick={handleClose}
              className="mt-4 w-full sm:w-auto"
            >
              {t('bookingTracking.supportModal.backToTracking')}
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
            <div>
              <label
                htmlFor="support-issue-category"
                className="block text-sm font-medium text-[var(--color-text-primary)]"
              >
                {t('bookingTracking.supportModal.categoryLabel')}
              </label>
              <select
                id="support-issue-category"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-2.5 text-sm text-[var(--color-text-primary)] focus:border-[var(--color-primary-border)] focus:outline-none focus:ring-2 focus:ring-[var(--color-focus-ring)]/20"
              >
                {SUPPORT_ISSUE_CATEGORIES.map((option) => (
                  <option key={option.value} value={option.value}>
                    {t(`bookingTracking.supportModal.categories.${option.value}`, {
                      defaultValue: option.label,
                    })}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="support-issue-message"
                className="block text-sm font-medium text-[var(--color-text-primary)]"
              >
                {t('bookingTracking.supportModal.detailsLabel')}
              </label>
              <textarea
                id="support-issue-message"
                rows={4}
                value={message}
                onChange={(event) => {
                  setMessage(event.target.value);
                  if (hasError) setHasError(false);
                }}
                placeholder={t('bookingTracking.supportModal.detailsPlaceholder')}
                className="mt-1.5 w-full resize-none rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-2.5 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-subtle)] focus:border-[var(--color-primary-border)] focus:outline-none focus:ring-2 focus:ring-[var(--color-focus-ring)]/20"
              />
              {hasError && (
                <p role="alert" className="mt-1.5 text-xs font-medium text-[var(--color-error)]">
                  {t('bookingTracking.supportModal.validationError')}
                </p>
              )}
            </div>

            <div className="flex flex-col-reverse gap-2.5 pt-1 sm:flex-row sm:justify-end">
              <Button variant="outline" size="sm" onClick={handleClose}>
                {t('bookingTracking.supportModal.cancel')}
              </Button>
              <Button type="submit" variant="primary" size="sm">
                {t('bookingTracking.supportModal.sendToSupport')}
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default SupportRequestModal;
