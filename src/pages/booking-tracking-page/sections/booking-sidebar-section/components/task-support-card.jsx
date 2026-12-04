import { useTranslation } from 'react-i18next';
import { HelpCircle } from 'lucide-react';
import Button from '../../../../../components/ui/button';

/**
 * Contextual help & support card for the active booking.
 */
export function TaskSupportCard({ onOpenSupport }) {
  const { t } = useTranslation(['dashboard', 'common']);

  return (
    <section
      id="task-support"
      aria-labelledby="task-support-heading"
      className="rounded-2xl border border-[var(--color-border)] bg-gradient-to-br from-[var(--color-primary-soft)] via-[var(--color-background-secondary)] to-[var(--color-primary-soft-hover)] p-5 sm:p-6"
    >
      <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-surface-glass-scrolled)] text-[var(--color-primary-text)] shadow-[0_2px_8px_rgba(0,109,103,0.08)]">
        <HelpCircle className="h-5 w-5" aria-hidden="true" />
      </span>

      <h2
        id="task-support-heading"
        className="mt-4 font-display text-base font-bold text-[var(--color-text-primary)]"
      >
        {t('bookingTracking.sidebar.support.heading')}
      </h2>

      <p className="mt-1.5 text-sm leading-relaxed text-[var(--color-text-secondary)]">
        {t('bookingTracking.sidebar.support.description')}
      </p>

      <div className="mt-5">
        <Button
          variant="outline"
          size="sm"
          onClick={onOpenSupport}
          className="w-full"
        >
          {t('bookingTracking.sidebar.support.contactSupport')}
        </Button>
      </div>
    </section>
  );
}

export default TaskSupportCard;
