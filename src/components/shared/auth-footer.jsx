import { useTranslation } from 'react-i18next';

/**
 * Shared compact legal footer for standalone Authentication screens (Login & Sign Up).
 */
export function AuthFooter({ onOpenLegal, links }) {
  const { t } = useTranslation('common');
  const currentYear = new Date().getFullYear();
  const resolvedLinks = links || [
    { id: 'privacy', label: t('legal.privacy') },
    { id: 'terms', label: t('legal.terms') },
    { id: 'help', label: t('legal.help') },
  ];

  return (
    <footer className="mt-auto border-t border-[var(--meshwari-border-subtle)] bg-[var(--meshwari-paper)]/80">
      <div className="msw-container flex flex-col items-center justify-between gap-2.5 py-4 text-center sm:flex-row sm:text-start">
        <p className="text-xs text-[var(--meshwari-ink-muted)]">
          {t('brand.legalCopyright', { year: currentYear })}
        </p>

        <nav
          aria-label={t('nav.legalLabel')}
          className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1"
        >
          {resolvedLinks.map((item, index) => (
            <span key={item.id} className="inline-flex items-center gap-2">
              {index > 0 && (
                <span aria-hidden="true" className="text-xs text-[var(--meshwari-ink-subtle)]">
                  &middot;
                </span>
              )}
              <button
                type="button"
                onClick={() => onOpenLegal?.(item.id)}
                className="cursor-pointer rounded px-1.5 py-1 text-xs font-medium text-[var(--meshwari-ink-muted)] transition-colors hover:text-[var(--color-primary-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] focus-visible:ring-offset-2"
              >
                {item.label}
              </button>
            </span>
          ))}
        </nav>
      </div>
    </footer>
  );
}

export default AuthFooter;
