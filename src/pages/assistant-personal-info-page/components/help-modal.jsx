import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { X } from 'lucide-react';
import Button from '../../../components/ui/button';
import StatusDot from '../../../components/ui/status-dot';
import { HELP_FAQ_IDS } from '../data/personal-info-config';

/**
 * Accessible Help modal opened by the "Need Help?" button in OnboardingHeader.
 * Reuses shared StatusDot and Button components.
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

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-help-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-[var(--color-modal-backdrop)] p-0 backdrop-blur-[2px] sm:items-center sm:p-6"
      onClick={onClose}
    >
      <div
        className="w-full max-h-[88vh] overflow-y-auto rounded-t-[28px] border border-[var(--color-border)]/80 bg-[var(--color-surface)] p-6 shadow-[var(--shadow-lg)] sm:max-w-lg sm:rounded-[28px] sm:p-7"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-[var(--color-primary-soft)] px-3 py-1 text-xs font-semibold text-[var(--color-primary-text)]">
              <StatusDot size="sm" />
              <span>{t('personalInfo.help.badge')}</span>
            </div>
            <h2
              id="onboarding-help-title"
              className="mt-3 font-display text-xl font-bold tracking-[-0.02em] text-[var(--color-text-primary)]"
            >
              {t('personalInfo.help.title')}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t('personalInfo.help.closeAria')}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-background-secondary)] hover:text-[var(--color-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <dl className="mt-5 space-y-4">
          {HELP_FAQ_IDS.map((faqId) => (
            <div
              key={faqId}
              className="rounded-2xl border border-[var(--color-divider)] bg-[var(--color-background)] p-4"
            >
              <dt className="text-sm font-semibold text-[var(--color-text-primary)]">
                {t(`personalInfo.help.faq.${faqId}.question`)}
              </dt>
              <dd className="mt-1.5 text-sm leading-relaxed text-[var(--color-text-secondary)]">
                {t(`personalInfo.help.faq.${faqId}.answer`)}
              </dd>
            </div>
          ))}
        </dl>

        <div className="mt-6 flex justify-end border-t border-[var(--color-divider)] pt-4">
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={onClose}
            className="w-full rounded-full px-6 sm:w-auto"
          >
            {t('personalInfo.help.gotIt')}
          </Button>
        </div>
      </div>
    </div>
  );
}

export default HelpModal;
