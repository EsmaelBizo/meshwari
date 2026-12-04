import { useTranslation } from 'react-i18next';
import { Check, RotateCcw } from 'lucide-react';
import {
  AVAILABILITY_PRESETS,
  TIME_BLOCKS,
  WEEK_DAYS,
} from '../data/availability-options';

/**
 * Interactive 7x3 weekly availability matrix (Mon–Sun x Morning/Afternoon/Evening).
 */
export function WeeklyAvailabilityGrid({
  selectedSlotSet,
  onToggleSlot,
  onToggleDayRow,
  onApplyPreset,
  onClear,
  error,
}) {
  const { t } = useTranslation(['onboarding', 'common']);
  const selectedCount = selectedSlotSet.size;

  return (
    <fieldset
      className="space-y-3"
      aria-describedby={error ? 'availability-error' : 'availability-hint'}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <legend className="text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--meshwari-ink-strong)]">
            {t('availability.grid.legend')}
          </legend>
          <p id="availability-hint" className="mt-0.5 text-xs text-[var(--meshwari-ink-muted)]">
            {t('availability.grid.hint')}
          </p>
        </div>

        <span
          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
            selectedCount > 0
              ? 'bg-[var(--meshwari-mist)] text-[var(--color-primary-text)]'
              : 'bg-[var(--meshwari-surface)] text-[var(--meshwari-ink-muted)]'
          }`}
        >
          {selectedCount === 1
            ? t('availability.grid.selectedOne')
            : t('availability.grid.selectedMany', { count: selectedCount })}
        </span>
      </div>

      {/* Quick-select presets */}
      <div
        className="flex flex-wrap items-center gap-1.5"
        role="group"
        aria-label={t('availability.grid.presetsAria')}
      >
        {AVAILABILITY_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={() => onApplyPreset(preset.slots)}
            className="rounded-full border border-[var(--meshwari-border-subtle)] bg-[var(--color-background)] px-2.5 py-1 text-[11px] font-medium text-[var(--meshwari-ink-soft)] transition-colors hover:border-[var(--meshwari-teal)] hover:bg-[var(--meshwari-mist)] hover:text-[var(--color-primary-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
          >
            {t(`availability.presets.${preset.id}`)}
          </button>
        ))}

        {selectedCount > 0 && (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-medium text-[var(--meshwari-ink-muted)] transition-colors hover:bg-[var(--meshwari-surface)] hover:text-[var(--meshwari-pine)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span>{t('availability.grid.clearButton')}</span>
          </button>
        )}
      </div>

      {/* Responsive 4-column grid: Day label + Morning / Afternoon / Evening */}
      <div
        className={`rounded-2xl border p-2.5 sm:p-3 transition-colors ${
          error
            ? 'border-[var(--color-error-border)] bg-[var(--color-error-bg)]'
            : 'border-transparent bg-transparent sm:px-0 sm:py-1'
        }`}
      >
        {/* Column headers */}
        <div className="mb-2 grid grid-cols-[44px_repeat(3,minmax(0,1fr))] sm:grid-cols-[54px_repeat(3,minmax(0,1fr))] items-end gap-1.5 sm:gap-2.5">
          <span className="sr-only">{t('availability.grid.daySrOnly')}</span>
          {TIME_BLOCKS.map((block) => (
            <div key={block.id} className="text-center">
              <span className="block text-[11px] font-medium text-[var(--meshwari-ink-muted)]">
                {t(`availability.timeBlocks.${block.id}.label`)}
              </span>
              <span className="hidden sm:block text-[10px] text-[var(--meshwari-ink-subtle)]">
                {t(`availability.timeBlocks.${block.id}.range`)}
              </span>
            </div>
          ))}
        </div>

        {/* Day rows */}
        <div className="space-y-2">
          {WEEK_DAYS.map((day) => {
            const allDaySelected = TIME_BLOCKS.every((block) =>
              selectedSlotSet.has(`${day.id}:${block.id}`)
            );
            const shortDay = t(`common:days.${day.id}`);
            const fullDay = t(`common:days.${day.fullKey}`);

            return (
              <div
                key={day.id}
                className="grid grid-cols-[44px_repeat(3,minmax(0,1fr))] sm:grid-cols-[54px_repeat(3,minmax(0,1fr))] items-center gap-1.5 sm:gap-2.5"
              >
                <button
                  type="button"
                  onClick={() => onToggleDayRow(day.id)}
                  title={t('availability.grid.toggleDayTitle', { day: fullDay })}
                  aria-label={t('availability.grid.toggleDayAria', { day: fullDay })}
                  aria-pressed={allDaySelected}
                  className={`flex min-h-[34px] items-center justify-start rounded-lg px-1 text-start text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer ${
                    allDaySelected
                      ? 'text-[var(--color-primary-text)] font-semibold'
                      : 'text-[var(--meshwari-ink-strong)] hover:text-[var(--color-primary-text)]'
                  }`}
                >
                  {shortDay}
                </button>

                {TIME_BLOCKS.map((block) => {
                  const slotKey = `${day.id}:${block.id}`;
                  const isSelected = selectedSlotSet.has(slotKey);
                  const blockLabel = t(`availability.timeBlocks.${block.id}.label`);
                  const blockRange = t(`availability.timeBlocks.${block.id}.range`);

                  return (
                    <button
                      key={slotKey}
                      type="button"
                      onClick={() => onToggleSlot(day.id, block.id)}
                      aria-pressed={isSelected}
                      aria-label={t('availability.grid.slotAria', {
                        day: fullDay,
                        block: blockLabel,
                        range: blockRange,
                      })}
                      className={`group flex min-h-[36px] sm:min-h-[32px] w-full items-center justify-center gap-1 rounded-full border text-xs font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] focus-visible:ring-offset-1 cursor-pointer ${
                        isSelected
                          ? 'border-[var(--meshwari-teal)] bg-[var(--meshwari-teal)] text-white shadow-[0_3px_10px_rgba(0,109,103,0.22)] hover:bg-[var(--meshwari-teal-dark)]'
                          : 'border-[var(--meshwari-border-subtle)] bg-[var(--color-surface)] text-[var(--meshwari-ink-subtle)] hover:border-[var(--meshwari-teal)]/60 hover:bg-[var(--meshwari-mist)]/60 hover:text-[var(--color-primary-text)]'
                      }`}
                    >
                      {isSelected ? (
                        <>
                          <Check className="h-3.5 w-3.5 shrink-0 stroke-[2.5]" aria-hidden="true" />
                          <span className="sr-only sm:not-sr-only text-[11px] font-semibold">
                            {t('availability.grid.freeLabel')}
                          </span>
                        </>
                      ) : (
                        <span className="h-1.5 w-1.5 rounded-full bg-transparent transition-colors group-hover:bg-[var(--meshwari-teal)]/40" aria-hidden="true" />
                      )}
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>

      {error && (
        <p id="availability-error" role="alert" className="text-xs font-medium text-[var(--color-error)]">
          {t(error)}
        </p>
      )}
    </fieldset>
  );
}

export default WeeklyAvailabilityGrid;
