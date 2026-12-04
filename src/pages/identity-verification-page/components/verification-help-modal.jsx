import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { ShieldCheck, X } from 'lucide-react';
import Button from '../../../components/ui/button';
import { HELP_FAQ_IDS } from '../data/identity-verification-data';

/**
 * Accessible modal opened from the "Need Help?" header action.
 * Provides practical guidance on accepted IDs, photo clarity, and privacy.
 */
export function VerificationHelpModal({ isOpen, onClose }) {
  const { t } = useTranslation(['onboarding', 'common']);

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

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--color-modal-backdrop)] p-4 backdrop-blur-sm"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="verification-help-title"
        onClick={(event) => event.stopPropagation()}
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-[var(--color-divider)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-lg)] sm:p-7"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[var(--color-primary-soft)] text-[var(--color-primary-text)]"
            >
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <h2
                id="verification-help-title"
                className="font-display text-lg font-bold text-[var(--color-text-primary)] sm:text-xl"
              >
                {t('identityVerification.help.title')}
              </h2>
              <p className="text-xs text-[var(--color-text-muted)]">
                {t('identityVerification.help.subtitle')}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t('identityVerification.help.closeAria')}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-background-secondary)] hover:text-[var(--color-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-3">
          {HELP_FAQ_IDS.map((faqId) => (
            <div
              key={faqId}
              className="rounded-2xl border border-[var(--color-divider)] bg-[var(--color-background)] p-4"
            >
              <h3 className="text-sm font-semibold text-[var(--color-primary-text)]">
                {t(`identityVerification.help.faq.${faqId}.question`)}
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-[var(--color-text-secondary)]">
                {t(`identityVerification.help.faq.${faqId}.answer`)}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-6 flex justify-end border-t border-[var(--color-divider)] pt-4">
          <Button
            variant="primary"
            size="sm"
            onClick={onClose}
            className="w-full rounded-full sm:w-auto"
          >
            {t('identityVerification.help.gotIt')}
          </Button>
        </div>
      </div>
    </div>
  );
}

export default VerificationHelpModal;
