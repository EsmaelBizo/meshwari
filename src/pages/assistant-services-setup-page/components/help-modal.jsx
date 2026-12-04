import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { HelpCircle, X } from 'lucide-react';
import Button from '../../../components/ui/button';

/**
 * Accessible Help FAQ modal triggered by the "Need Help?" header action.
 * Closes via Escape key, backdrop click, or the close button.
 */
export function HelpModal({ isOpen, onClose, faqIds }) {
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--color-modal-backdrop)] p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="help-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary-text)]">
              <HelpCircle className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2
                id="help-modal-title"
                className="font-display text-lg font-bold text-[var(--color-text-primary)]"
              >
                {t('servicesSetup.help.title')}
              </h2>
              <p className="text-xs text-[var(--color-text-muted)]">
                {t('servicesSetup.help.subtitle')}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t('servicesSetup.help.closeAria')}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-background-secondary)] hover:text-[var(--color-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-3.5">
          {faqIds.map((faqId) => (
            <div
              key={faqId}
              className="rounded-xl border border-[var(--color-divider)] bg-[var(--color-background)] p-4"
            >
              <h3 className="font-display text-sm font-bold text-[var(--color-text-primary)]">
                {t(`servicesSetup.help.faq.${faqId}.question`)}
              </h3>
              <p className="mt-1 text-xs sm:text-[13px] leading-relaxed text-[var(--color-text-secondary)]">
                {t(`servicesSetup.help.faq.${faqId}.answer`)}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-6 flex justify-end">
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={onClose}
            className="!rounded-full px-5"
          >
            {t('servicesSetup.help.gotIt')}
          </Button>
        </div>
      </div>
    </div>
  );
}

export default HelpModal;
