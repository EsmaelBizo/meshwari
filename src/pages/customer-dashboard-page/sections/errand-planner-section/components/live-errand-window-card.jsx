import { useTranslation } from 'react-i18next';
import { ArrowRight } from 'lucide-react';
import Button from '../../../../../components/ui/button';
import StatusDot from '../../../../../components/ui/status-dot';
import { useErrandClock } from '../../../hooks/use-errand-clock';
import ErrandClockDial from './errand-clock-dial';

export function LiveErrandWindowCard({
  durationOptions,
  selectedHours,
  onSelectHours,
  onContinueToRequest,
}) {
  const { t } = useTranslation(['dashboard', 'common']);
  const clock = useErrandClock(selectedHours);
  const selectedOption =
    durationOptions.find((option) => option.hours === selectedHours) ||
    durationOptions[1];

  const selectedKey = String(selectedOption.hours);
  const windowTitle = t(`customerDashboard.planner.durations.${selectedKey}.windowTitle`, {
    defaultValue: selectedOption.windowTitle,
  });
  const maxStops = t(`customerDashboard.planner.durations.${selectedKey}.maxStops`, {
    defaultValue: selectedOption.maxStops,
  });
  const summaryNote = t(`customerDashboard.planner.durations.${selectedKey}.summaryNote`, {
    defaultValue: selectedOption.summaryNote,
  });

  return (
    <div
      id="my-bookings"
      className="w-full rounded-[28px] border border-[var(--meshwari-border-subtle)] bg-[var(--color-surface)] p-5 shadow-[0_18px_50px_rgba(0,60,57,0.07)] sm:p-7"
    >
      {/* Top Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--color-primary-text)]">
            {t('customerDashboard.planner.liveWindow.eyebrow')}
          </p>
          <h3 className="mt-1 font-display text-xl font-bold tracking-[-0.02em] text-[var(--color-text-primary)] sm:text-[22px]">
            {t('customerDashboard.planner.liveWindow.title')}
          </h3>
        </div>

        <div
          className="inline-flex items-center gap-2 rounded-full border border-[var(--meshwari-border-subtle)] bg-[var(--meshwari-surface-subtle)] px-3 py-1.5 text-xs font-semibold text-[var(--color-text-primary)]"
          aria-live="off"
        >
          <StatusDot size="sm" />
          <span dir="ltr" className="tabular-nums msw-ltr-isolate">
            {clock.currentTimeLabel}
          </span>
        </div>
      </div>

      {/* Analog Clock Visualizer */}
      <div className="my-6 flex flex-col items-center">
        <ErrandClockDial
          hourAngle={clock.hourAngle}
          minuteAngle={clock.minuteAngle}
          secondAngle={clock.secondAngle}
          arcStartDeg={clock.arcStartDeg}
          arcSpanDeg={clock.arcSpanDeg}
          durationHours={selectedHours}
        />

        <div
          aria-live="polite"
          className="mt-3 inline-flex max-w-full flex-wrap items-center justify-center gap-1 rounded-full border border-[var(--meshwari-border-subtle)] bg-[var(--color-surface)] px-4 py-1.5 text-center text-xs shadow-[var(--shadow-sm)] sm:text-[13px]"
        >
          <span className="text-[var(--color-text-muted)]">
            {t('customerDashboard.planner.liveWindow.windowLabel')}
          </span>
          <span className="font-semibold text-[var(--color-primary-text)]">
            {t('customerDashboard.planner.liveWindow.windowSummary', {
              windowTitle,
              maxStops,
            })}
          </span>
        </div>
      </div>

      {/* Duration Selector */}
      <div className="mt-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-[13px]">
          <span
            id="duration-selector-label"
            className="font-medium text-[var(--color-text-muted)]"
          >
            {t('customerDashboard.planner.liveWindow.selectDuration')}
          </span>
          <span
            aria-live="polite"
            className="font-semibold tabular-nums text-[var(--color-text-primary)]"
          >
            {clock.windowRangeLabel}
          </span>
        </div>

        <div
          role="radiogroup"
          aria-labelledby="duration-selector-label"
          className="mt-3 grid grid-cols-2 gap-1.5 rounded-2xl border border-[var(--meshwari-border-subtle)] bg-[var(--meshwari-surface-subtle)] p-1.5 min-[400px]:grid-cols-4"
        >
          {durationOptions.map((option) => {
            const isSelected = option.hours === selectedHours;
            return (
              <button
                key={option.hours}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => onSelectHours(option.hours)}
                className={`min-h-[42px] rounded-xl px-2.5 py-2 text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] focus-visible:ring-offset-1 sm:text-sm cursor-pointer ${
                  isSelected
                    ? 'bg-[var(--color-primary)] text-white shadow-[var(--shadow-brand)]'
                    : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-surface)] hover:text-[var(--color-primary-text)]'
                }`}
              >
                {t(`customerDashboard.planner.durations.${option.hours}.label`, {
                  defaultValue: option.label,
                })}
              </button>
            );
          })}
        </div>

        <p className="mt-2.5 text-xs leading-relaxed text-[var(--color-text-muted)]">
          {summaryNote}
        </p>
      </div>

      {/* Actionable next step using shared Button */}
      <div className="mt-5 border-t border-[var(--color-divider)] pt-4">
        <Button
          type="button"
          variant="primary"
          size="md"
          onClick={onContinueToRequest}
          className="w-full"
        >
          <span>{t('customerDashboard.planner.liveWindow.reviewDraftCta')}</span>
          <ArrowRight
            className="h-4 w-4 msw-rtl-flip transition-transform duration-200 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5"
            aria-hidden="true"
          />
        </Button>
      </div>
    </div>
  );
}

export default LiveErrandWindowCard;
