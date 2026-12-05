import { useTranslation } from 'react-i18next';
import { Check, RefreshCw } from 'lucide-react';
import Button from '../../../../components/ui/button';

/**
 * Displays chronological updates shared for the active booking,
 * along with an interactive "Check for updates" action.
 */
export function LatestUpdatesSection({
  updates,
  isCheckingUpdates,
  lastCheckedLabel,
  updateFeedback,
  onCheckForUpdates,
}) {
  const { t } = useTranslation(['dashboard', 'common']);

  return (
    <section
      aria-labelledby="latest-updates-heading"
      className="rounded-2xl border border-[var(--color-divider)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-xs)] sm:p-6"
    >
      {/* Header row */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2
            id="latest-updates-heading"
            className="font-display text-lg font-semibold text-[var(--color-text-primary)]"
          >
            {t('bookingTracking.updates.heading')}
          </h2>
          <p className="mt-0.5 text-sm text-[var(--color-text-muted)]">
            {t('bookingTracking.updates.subtitle')}
            {lastCheckedLabel && (
              <span className="ms-1.5 text-xs text-[var(--color-text-subtle)]">
                {t('bookingTracking.updates.lastChecked', {
                  time: lastCheckedLabel,
                })}
              </span>
            )}
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={onCheckForUpdates}
          disabled={isCheckingUpdates}
          className="w-full shrink-0 sm:w-auto"
        >
          <RefreshCw
            className={`h-4 w-4 ${isCheckingUpdates ? 'animate-spin' : ''}`}
            aria-hidden="true"
          />
          <span>
            {isCheckingUpdates
              ? t('bookingTracking.updates.checking')
              : t('bookingTracking.updates.checkButton')}
          </span>
        </Button>
      </div>

      {/* Accessible status feedback */}
      {updateFeedback && (
        <div
          role="status"
          aria-live="polite"
          className="mt-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-primary-soft)] px-3.5 py-2.5 text-xs font-medium text-[var(--color-primary-text)]"
        >
          {updateFeedback}
        </div>
      )}

      {/* Updates timeline list */}
      {updates.length === 0 ? (
        <p className="mt-5 rounded-xl border border-dashed border-[var(--color-border)] bg-[var(--color-background)]/50 px-4 py-5 text-center text-sm text-[var(--color-text-muted)]">
          {t('bookingTracking.updates.empty', {
            defaultValue: 'No step updates recorded yet.',
          })}
        </p>
      ) : (
        <ol className="mt-5 space-y-3" aria-label={t('bookingTracking.updates.listAria')}>
          {updates.map((entry) => {
            const isLime = entry.tone === 'lime';
            return (
              <li
                key={entry.id}
                className="flex flex-col gap-2 rounded-xl border border-[var(--color-divider)] bg-[var(--color-background)]/70 p-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
              >
                <div className="flex items-start gap-3.5">
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                      isLime
                        ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent-text)]'
                        : 'bg-[var(--color-primary-soft)] text-[var(--color-primary-text)]'
                    }`}
                  >
                    <Check className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-[var(--color-text-primary)]">
                      {entry.title}
                    </p>
                    <p className="mt-0.5 text-sm text-[var(--color-text-muted)]">
                      {entry.description}
                    </p>
                  </div>
                </div>

                {entry.timestamp && (
                  <time className="shrink-0 ps-[50px] text-xs font-medium text-[var(--color-text-subtle)] sm:ps-0">
                    {entry.timestamp}
                  </time>
                )}
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}

export default LatestUpdatesSection;
