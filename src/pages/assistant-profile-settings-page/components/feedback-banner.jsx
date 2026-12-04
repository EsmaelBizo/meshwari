import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const TONE_STYLES = {
  success: {
    container: 'border-[var(--color-primary-border)]/25 bg-[var(--color-primary-soft)] text-[var(--color-primary-text)]',
    icon: <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--color-primary-text)]" />,
  },
  error: {
    container: 'border-[var(--color-error)] bg-[var(--meshwari-error-bg)]/60 text-[var(--meshwari-error)]',
    icon: <AlertCircle className="h-4 w-4 shrink-0 text-[var(--meshwari-error)]" />,
  },
  info: {
    container: 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-primary)]',
    icon: <Info className="h-4 w-4 shrink-0 text-[var(--color-primary-text)]" />,
  },
};

/**
 * Non-blocking status notification banner for local feedback.
 * Uses aria-live="polite" and never relies on color alone.
 */
export function FeedbackBanner({ feedback, onDismiss }) {
  const { t } = useTranslation(['profile', 'common']);

  if (!feedback) return null;

  const tone = TONE_STYLES[feedback.tone] || TONE_STYLES.info;
  const resolvedParams = { ...feedback.messageParams };
  if (resolvedParams.serviceKey) {
    resolvedParams.service = t(resolvedParams.serviceKey);
  }
  if (resolvedParams.notificationKey) {
    resolvedParams.notification = t(resolvedParams.notificationKey);
  }
  const displayMessage = feedback.messageKey
    ? t(feedback.messageKey, resolvedParams)
    : feedback.message;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`mb-6 flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-sm shadow-[var(--shadow-sm)] ${tone.container}`}
    >
      <div className="flex items-start gap-2.5 pt-0.5">
        {tone.icon}
        <p className="leading-snug font-medium">{displayMessage}</p>
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label={t('assistant.feedback.dismissAria')}
        className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg opacity-75 transition-opacity hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)]"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

export default FeedbackBanner;
