import { Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Badge from '../../../../../components/ui/badge';

/**
 * Compact assistant & completed task summary card inside the review form.
 */
export function AssistantSummaryCard({
  assistant,
  serviceName,
  bookingReference,
}) {
  const { t } = useTranslation('dashboard');

  const taskStatus = assistant?.taskStatusKey
    ? t(assistant.taskStatusKey.replace(/^dashboard:/, ''))
    : assistant?.taskStatus || t('paymentComplete.review.taskCompleted');

  return (
    <div className="rounded-xl border border-[var(--color-divider)] bg-[var(--color-background-secondary)] px-4 py-3.5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span
            aria-hidden="true"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--color-primary-soft)] font-display text-sm font-bold text-[var(--color-primary-text)]"
          >
            {assistant?.initials || 'AS'}
          </span>
          <div className="min-w-0">
            <p className="truncate text-[15px] font-semibold text-[var(--color-text-primary)]">
              {assistant?.name}
            </p>
            <p className="mt-0.5 text-xs sm:text-[13px] text-[var(--color-text-muted)] break-words">
              {t('paymentComplete.review.serviceBookingMeta', {
                service: serviceName,
                ref: bookingReference,
              })}
            </p>
          </div>
        </div>

        <Badge intent="success" size="md">
          <Check className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
          <span>{taskStatus}</span>
        </Badge>
      </div>
    </div>
  );
}

export default AssistantSummaryCard;
