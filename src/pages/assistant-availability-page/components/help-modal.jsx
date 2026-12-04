import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { HelpCircle, X } from 'lucide-react';
import Button from '../../../components/ui/button';
import { AVAILABILITY_HELP_IDS } from '../data/availability-options';

/**
 * Accessible Help & FAQ modal triggered from OnboardingHeader ("Need Help?").
 */
export function HelpModal({ isOpen, onClose }) {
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
        aria-labelledby="help-modal-title"
        className="w-full max-w-lg rounded-3xl border border-[var(--meshwari-mint)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-lg)] sm:p-7"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--meshwari-mist)] text-[var(--color-primary-text)]">
              <HelpCircle className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2
                id="help-modal-title"
                className="font-display text-lg font-bold text-[var(--meshwari-pine)]"
              >
                {t('availability.help.title')}
              </h2>
              <p className="text-xs text-[var(--meshwari-ink-subtle)]">
                {t('availability.help.subtitle')}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t('availability.help.closeAria')}
            className="rounded-lg p-1.5 text-[var(--meshwari-ink-subtle)] transition-colors hover:bg-[var(--meshwari-surface)] hover:text-[var(--meshwari-pine)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          {AVAILABILITY_HELP_IDS.map((faqId) => (
            <div
              key={faqId}
              className="rounded-2xl border border-[var(--meshwari-border-subtle)] bg-[var(--meshwari-paper)] p-4"
            >
              <h3 className="text-sm font-semibold text-[var(--meshwari-pine)]">
                {t(`availability.help.faq.${faqId}.question`)}
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-[var(--meshwari-ink-soft)]">
                {t(`availability.help.faq.${faqId}.answer`)}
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
            className="rounded-full! px-6"
          >
            {t('availability.help.gotIt')}
          </Button>
        </div>
      </div>
    </div>
  );
}

export default HelpModal;
