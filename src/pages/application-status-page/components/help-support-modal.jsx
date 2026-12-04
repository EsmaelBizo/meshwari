import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Check, ChevronDown, Copy, ShieldCheck, X } from 'lucide-react';
import { HELP_FAQ_IDS } from '../data/application-status-data';

/**
 * Accessible support dialog triggered by "Need Help?" in OnboardingHeader.
 * Provides quick answers to common assistant-application review questions
 * and a copyable application reference ID.
 */
export function HelpSupportModal({
  isOpen,
  onClose,
  referenceId,
  copiedRef,
  onCopyReferenceId,
}) {
  const { t } = useTranslation(['onboarding', 'common']);
  const [openFaqId, setOpenFaqId] = useState(HELP_FAQ_IDS[0] ?? null);
  const closeButtonRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;

    closeButtonRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const toggleFaq = (id) => {
    setOpenFaqId((prev) => (prev === id ? null : id));
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[var(--color-modal-backdrop)] p-0 backdrop-blur-[2px] sm:items-center sm:p-6"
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
        aria-labelledby="application-help-modal-title"
        className="w-full max-w-lg rounded-t-3xl border border-[var(--meshwari-border)]/80 bg-[var(--color-surface)] p-6 shadow-[var(--shadow-lg)] sm:rounded-3xl sm:p-7 max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--color-primary-text)]">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('applicationStatus.help.eyebrow')}</span>
            </p>
            <h2
              id="application-help-modal-title"
              className="font-display mt-1 text-xl font-bold text-[var(--meshwari-pine)] sm:text-2xl"
            >
              {t('applicationStatus.help.title')}
            </h2>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label={t('applicationStatus.help.closeAria')}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[var(--meshwari-ink-muted)] transition-colors hover:bg-[var(--meshwari-surface)] hover:text-[var(--meshwari-pine)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Reference ID helper */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--meshwari-mint)] bg-[var(--meshwari-surface)] px-4 py-3">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--meshwari-ink-muted)]">
              {t('applicationStatus.help.referenceIdLabel')}
            </p>
            <p
              dir="ltr"
              className="msw-ltr-isolate font-mono text-sm font-semibold text-[var(--meshwari-pine)]"
            >
              {referenceId}
            </p>
          </div>
          <button
            type="button"
            onClick={onCopyReferenceId}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[var(--meshwari-border)] bg-[var(--color-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--color-primary-text)] transition-colors hover:border-[var(--meshwari-teal)] hover:bg-[var(--meshwari-mist)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
          >
            {copiedRef ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t('applicationStatus.help.copiedButton')}</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t('applicationStatus.help.copyIdButton')}</span>
              </>
            )}
          </button>
        </div>

        {/* FAQ Accordion */}
        <div className="mt-5 divide-y divide-[var(--meshwari-mint)] border-y border-[var(--meshwari-mint)]">
          {HELP_FAQ_IDS.map((faqId) => {
            const isExpanded = openFaqId === faqId;
            return (
              <div key={faqId} className="py-3">
                <button
                  type="button"
                  onClick={() => toggleFaq(faqId)}
                  aria-expanded={isExpanded}
                  aria-controls={`faq-panel-${faqId}`}
                  className="flex w-full items-center justify-between gap-3 py-1 text-start text-sm font-semibold text-[var(--meshwari-pine)] transition-colors hover:text-[var(--color-primary-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] rounded cursor-pointer"
                >
                  <span>{t(`applicationStatus.help.faq.${faqId}.question`)}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[var(--meshwari-ink-muted)] transition-transform duration-200 ${
                      isExpanded ? 'rotate-180 text-[var(--color-primary-text)]' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {isExpanded && (
                  <p
                    id={`faq-panel-${faqId}`}
                    className="mt-2 pe-6 text-sm leading-relaxed text-[var(--meshwari-ink-soft)]"
                  >
                    {t(`applicationStatus.help.faq.${faqId}.answer`)}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        <p className="mt-4 text-xs leading-relaxed text-[var(--meshwari-ink-muted)]">
          {t('applicationStatus.help.footerNote')}
        </p>
      </div>
    </div>
  );
}

export default HelpSupportModal;
