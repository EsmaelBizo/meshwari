import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { X } from 'lucide-react';
import Button from '../../../components/ui/button';

export function InfoModal({ isOpen, title, subtitle, onClose, children }) {
  const { t } = useTranslation(['onboarding', 'common']);

  useEffect(() => {
    if (!isOpen) return undefined;

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--color-modal-backdrop)] p-4 backdrop-blur-[2px]"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="assistant-registration-modal-title"
        className="w-full max-w-lg rounded-[24px] border border-[var(--meshwari-mint)] bg-[var(--color-surface)] p-5 shadow-2xl sm:p-6"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[var(--meshwari-surface)] pb-4">
          <div>
            <h2
              id="assistant-registration-modal-title"
              className="font-display text-xl font-bold text-[var(--meshwari-pine)]"
            >
              {title}
            </h2>
            {subtitle ? (
              <p className="mt-1 text-xs text-[var(--meshwari-ink-muted)]">
                {subtitle}
              </p>
            ) : null}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t('registration.modals.closeAria', { title })}
            className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-[var(--meshwari-ink-muted)] transition-colors hover:bg-[var(--meshwari-surface)] hover:text-[var(--meshwari-pine)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--meshwari-teal)]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 max-h-[60vh] space-y-4 overflow-y-auto pe-1 text-sm leading-relaxed text-[var(--meshwari-ink-soft)]">
          {children}
        </div>

        <div className="mt-6 flex justify-end border-t border-[var(--meshwari-surface)] pt-4">
          <Button variant="primary" size="sm" onClick={onClose}>
            {t('registration.modals.gotIt')}
          </Button>
        </div>
      </div>
    </div>
  );
}

export default InfoModal;
