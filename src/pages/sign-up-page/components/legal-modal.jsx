import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Button from '../../../components/ui/button';

/**
 * Accessible modal dialog for previewing Meshwari legal policies (Terms, Privacy, Cookies)
 * without dead links. Supports Escape key dismissal and backdrop click.
 */
export function LegalModal({ documentData, onClose }) {
  const { t } = useTranslation(['auth', 'common']);
  const closeButtonRef = useRef(null);

  useEffect(() => {
    if (!documentData) return undefined;

    closeButtonRef.current?.focus();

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
  }, [documentData, onClose]);

  if (!documentData) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--color-modal-backdrop)] p-4 backdrop-blur-[2px]"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="meshwari-rise-in relative max-h-[85vh] w-full max-w-lg overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[0_24px_60px_rgba(24,46,44,0.18)]">
        <div className="flex items-start justify-between gap-4 border-b border-[var(--color-divider)] px-5 py-4 sm:px-6">
          <div>
            <h2
              id="legal-modal-title"
              className="font-display text-lg font-bold tracking-[-0.02em] text-[var(--color-text-primary)]"
            >
              {documentData.title}
            </h2>
            <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
              {documentData.updatedAt}
            </p>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label={t('auth:legal.closeAria', { title: documentData.title })}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-background-secondary)] hover:text-[var(--color-primary-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="max-h-[58vh] space-y-4 overflow-y-auto px-5 py-4 text-sm leading-relaxed text-[var(--color-text-secondary)] sm:px-6">
          <p className="text-[var(--color-text-primary)]">{documentData.summary}</p>
          {documentData.sections.map((section) => (
            <section key={section.heading} className="space-y-1">
              <h3 className="font-display text-sm font-semibold text-[var(--color-primary-text)]">
                {section.heading}
              </h3>
              <p className="text-[13px] leading-relaxed text-[var(--color-text-secondary)]">
                {section.body}
              </p>
            </section>
          ))}
        </div>

        <div className="flex justify-end border-t border-[var(--color-divider)] bg-[var(--color-background)] px-5 py-3.5 sm:px-6">
          <Button variant="primary" size="sm" onClick={onClose}>
            {t('common:actions.close')}
          </Button>
        </div>
      </div>
    </div>
  );
}

export default LegalModal;
