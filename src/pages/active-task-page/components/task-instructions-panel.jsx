import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Check,
  ClipboardList,
  Copy,
  History,
  MapPin,
  ShieldCheck,
} from 'lucide-react';

/**
 * End-hand Task Instructions sidebar panel:
 * - Unlocked pickup & drop-off addresses with one-click copy
 * - Special handling instructions
 * - Customer privacy notice in Meshwari mist surface
 * - Compact timestamped status activity log
 */
export function TaskInstructionsPanel({
  pickupLocation,
  dropoffLocation,
  specialInstructions,
  privacyNotice,
  activityLog = [],
}) {
  const { t } = useTranslation(['dashboard', 'common']);
  const [copiedField, setCopiedField] = useState(null);

  const pickupLabel = t('activeTask.mock.pickupLabel', {
    defaultValue: pickupLocation.label,
  });
  const pickupAddress = t('activeTask.mock.pickupAddress', {
    defaultValue: pickupLocation.address,
  });
  const pickupNote = t('activeTask.mock.pickupNote', {
    defaultValue: pickupLocation.note,
  });

  const dropoffLabel = t('activeTask.mock.dropoffLabel', {
    defaultValue: dropoffLocation.label,
  });
  const dropoffAddress = t('activeTask.mock.dropoffAddress', {
    defaultValue: dropoffLocation.address,
  });
  const dropoffNote = t('activeTask.mock.dropoffNote', {
    defaultValue: dropoffLocation.note,
  });

  const localizedSpecialInstructions = t('activeTask.mock.specialInstructions', {
    defaultValue: specialInstructions,
  });

  const handleCopy = async (fieldKey, text) => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      }
      setCopiedField(fieldKey);
      window.setTimeout(() => {
        setCopiedField((current) => (current === fieldKey ? null : current));
      }, 2000);
    } catch {
      // Clipboard API may be unavailable in restricted contexts; fail gracefully.
      setCopiedField(fieldKey);
      window.setTimeout(() => {
        setCopiedField((current) => (current === fieldKey ? null : current));
      }, 2000);
    }
  };

  return (
    <aside
      aria-labelledby="task-instructions-heading"
      className="space-y-5 lg:sticky lg:top-[108px]"
    >
      {/* Main Instructions Card */}
      <div className="rounded-3xl border border-[var(--color-divider)] bg-[var(--color-surface)] p-5 sm:p-6 shadow-[var(--shadow-sm)]">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="task-instructions-heading"
              className="font-display text-lg font-bold text-[var(--color-text-primary)]"
            >
              {t('activeTask.instructions.heading')}
            </h2>
            <p className="mt-0.5 text-sm text-[var(--color-text-muted)]">
              {t('activeTask.instructions.subtitle')}
            </p>
          </div>
          <span
            aria-hidden="true"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[var(--color-background-secondary)] text-[var(--color-text-secondary)]"
          >
            <ClipboardList className="h-5 w-5" />
          </span>
        </div>

        {/* Pickup & Drop-off Route */}
        <div className="mt-6 space-y-5">
          {/* Pickup Location */}
          <div className="relative ps-6">
            <span
              aria-hidden="true"
              className="absolute start-0 top-1.5 h-3 w-3 rounded-full border-2 border-[var(--color-primary-border)] bg-[var(--color-surface)]"
            />
            <span
              aria-hidden="true"
              className="absolute start-[5px] top-5 bottom-[-24px] w-0.5 border-s border-dashed border-[var(--color-border)]"
            />

            <div className="flex items-start justify-between gap-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-text-muted)]">
                {t('activeTask.instructions.pickupLocation')}
              </p>
              <button
                type="button"
                onClick={() => handleCopy('pickup', pickupAddress)}
                aria-label={t('activeTask.instructions.copyPickupAria')}
                className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium text-[var(--color-primary-text)] hover:bg-[var(--color-primary-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
              >
                {copiedField === 'pickup' ? (
                  <>
                    <Check className="h-3 w-3" aria-hidden="true" />
                    <span>{t('activeTask.instructions.copied')}</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" aria-hidden="true" />
                    <span>{t('activeTask.instructions.copy')}</span>
                  </>
                )}
              </button>
            </div>
            <p className="mt-1 text-sm font-semibold text-[var(--color-text-primary)]">
              {pickupLabel} · {pickupAddress}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[var(--color-text-muted)]">
              {pickupNote}
            </p>
          </div>

          {/* Drop-off Location */}
          <div className="relative ps-6">
            <MapPin
              aria-hidden="true"
              className="absolute -start-0.5 top-1 h-4 w-4 text-[var(--color-primary-text)]"
            />

            <div className="flex items-start justify-between gap-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-text-muted)]">
                {t('activeTask.instructions.dropoffLocation')}
              </p>
              <button
                type="button"
                onClick={() => handleCopy('dropoff', dropoffAddress)}
                aria-label={t('activeTask.instructions.copyDropoffAria')}
                className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium text-[var(--color-primary-text)] hover:bg-[var(--color-primary-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
              >
                {copiedField === 'dropoff' ? (
                  <>
                    <Check className="h-3 w-3" aria-hidden="true" />
                    <span>{t('activeTask.instructions.copied')}</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" aria-hidden="true" />
                    <span>{t('activeTask.instructions.copy')}</span>
                  </>
                )}
              </button>
            </div>
            <p className="mt-1 text-sm font-semibold text-[var(--color-text-primary)]">
              {dropoffLabel} · {dropoffAddress}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[var(--color-text-muted)]">
              {dropoffNote}
            </p>
          </div>
        </div>

        <div className="my-5 border-t border-[var(--meshwari-border-subtle)]" />

        {/* Special Instructions */}
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-text-muted)]">
            {t('activeTask.instructions.specialInstructions')}
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-[var(--color-text-primary)]">
            {localizedSpecialInstructions}
          </p>
        </div>

        {/* Customer Privacy Callout */}
        <div className="mt-5 rounded-2xl border border-[var(--color-border)] bg-[var(--color-primary-soft)] p-4">
          <div className="flex items-start gap-3">
            <ShieldCheck
              className="mt-0.5 h-5 w-5 shrink-0 text-[var(--color-primary-text)]"
              aria-hidden="true"
            />
            <div>
              <h3 className="text-sm font-semibold text-[var(--color-text-primary)]">
                {t('activeTask.instructions.privacyTitle', {
                  defaultValue: privacyNotice.title,
                })}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[var(--color-text-secondary)]">
                {t('activeTask.instructions.privacyDescription', {
                  defaultValue: privacyNotice.description,
                })}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity Log */}
      {activityLog.length > 0 && (
        <div className="rounded-3xl border border-[var(--color-divider)] bg-[var(--color-surface)] p-5 sm:p-6 shadow-[var(--shadow-sm)]">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-[var(--color-primary-text)]" aria-hidden="true" />
            <h3 className="font-display text-sm font-bold text-[var(--color-text-primary)]">
              {t('activeTask.instructions.recentUpdates')}
            </h3>
          </div>

          <ul className="mt-3.5 space-y-3">
            {activityLog.slice(0, 4).map((entry) => {
              const entryLabel = t(`activeTask.mock.activityLog.${entry.id}.label`, {
                defaultValue: entry.label,
              });
              const entryNote = entry.note
                ? t(`activeTask.mock.activityLog.${entry.id}.note`, {
                    defaultValue: entry.note,
                  })
                : '';
              const entryTimestamp = t(
                `activeTask.mock.activityLog.${entry.id}.timestamp`,
                {
                  defaultValue: entry.timestamp,
                }
              );

              return (
                <li
                  key={entry.id}
                  className="border-s-2 border-[var(--color-border)] ps-3 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[var(--color-text-primary)]">
                      {entryLabel}
                    </span>
                    <span className="shrink-0 text-[11px] text-[var(--color-text-muted)]">
                      {entryTimestamp}
                    </span>
                  </div>
                  {entryNote && (
                    <p className="mt-0.5 leading-relaxed text-[var(--color-text-secondary)]">
                      {entryNote}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </aside>
  );
}

export default TaskInstructionsPanel;
