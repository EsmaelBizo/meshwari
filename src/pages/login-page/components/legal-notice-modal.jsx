import { useEffect } from 'react';
import { X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Button from '../../../components/ui/button';

export function LegalNoticeModal({ topicId, onClose }) {
  const { t } = useTranslation(['auth', 'common']);
  const rawNotice = topicId
    ? t(`auth:legal.loginNotices.${topicId}`, { returnObjects: true })
    : null;
  const notice =
    rawNotice && typeof rawNotice === 'object' && Array.isArray(rawNotice.points)
      ? rawNotice
      : null;

  useEffect(() => {
    if (!notice) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [notice, onClose]);

  if (!notice) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--color-modal-backdrop)] p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-notice-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[460px] rounded-3xl border border-[var(--color-border)]/80 bg-[var(--color-surface)] p-6 shadow-[var(--shadow-lg)] sm:p-7"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <h2
            id="legal-notice-title"
            className="font-display text-xl font-bold tracking-[-0.02em] text-[var(--color-text-primary)]"
          >
            {notice.title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('auth:legal.closeAria', { title: notice.title })}
            className="rounded-lg p-1.5 text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-background-secondary)] hover:text-[var(--color-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-[var(--color-text-secondary)]">
          {notice.summary}
        </p>

        <ul className="mt-4 space-y-2.5 text-sm text-[var(--color-text-secondary)]">
          {notice.points.map((point) => (
            <li key={point} className="flex items-start gap-2.5">
              <span
                aria-hidden="true"
                className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-primary)]"
              />
              <span className="leading-relaxed">{point}</span>
            </li>
          ))}
        </ul>

        <div className="mt-6">
          <Button type="button" variant="primary" size="sm" onClick={onClose} className="w-full">
            {t('common:actions.close')}
          </Button>
        </div>
      </div>
    </div>
  );
}

export default LegalNoticeModal;
