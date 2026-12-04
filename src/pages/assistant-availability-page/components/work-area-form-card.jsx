import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronDown, MapPin, X } from 'lucide-react';
import Button from '../../../components/ui/button';
import {
  SUGGESTED_WORK_AREA_IDS,
  TRAVEL_DISTANCE_OPTIONS,
  WEEKLY_HOURS_OPTIONS,
} from '../data/availability-options';
import WeeklyAvailabilityGrid from './weekly-availability-grid';

/**
 * Elevated form card for Step 5: Work Area & Availability.
 */
export function WorkAreaFormCard({
  values,
  errors,
  selectedSlotSet,
  onFieldChange,
  onFieldBlur,
  onToggleSlot,
  onToggleDayRow,
  onApplyPreset,
  onClearAvailability,
  onBack,
  onSubmit,
}) {
  const { t } = useTranslation(['onboarding', 'common']);
  const [isSuggestionsOpen, setIsSuggestionsOpen] = useState(false);
  const workAreaInputRef = useRef(null);
  const blurTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (blurTimerRef.current) {
        clearTimeout(blurTimerRef.current);
      }
    };
  }, []);

  const localizedSuggestedAreas = useMemo(
    () => SUGGESTED_WORK_AREA_IDS.map((id) => t(`availability.suggestedAreas.${id}`)),
    [t]
  );

  const filteredAreas = useMemo(() => {
    const query = values.workArea.trim().toLowerCase();
    if (!query) return localizedSuggestedAreas.slice(0, 6);
    return localizedSuggestedAreas
      .filter((area) => area.toLowerCase().includes(query))
      .slice(0, 6);
  }, [localizedSuggestedAreas, values.workArea]);

  const handleFormSubmit = (event) => {
    const result = onSubmit(event);
    if (result && !result.isValid && result.errors?.workArea) {
      workAreaInputRef.current?.focus();
    }
  };

  const handleSelectSuggestion = (area) => {
    onFieldChange('workArea', area);
    setIsSuggestionsOpen(false);
    workAreaInputRef.current?.focus();
  };

  return (
    <form
      onSubmit={handleFormSubmit}
      noValidate
      aria-label={t('availability.form.ariaLabel')}
      className="meshwari-rise-in-delayed w-full rounded-[24px] border border-[var(--color-divider)] bg-[var(--color-surface)] p-5 shadow-[0_8px_24px_rgba(15,23,42,0.05),0_4px_12px_rgba(0,60,57,0.04)] sm:p-7 lg:p-8"
    >
      <div className="space-y-6">
        {/* Field 1: Main Work Area */}
        <div className="relative">
          <label
            htmlFor="main-work-area"
            className="block text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--meshwari-ink-strong)]"
          >
            {t('availability.form.workAreaLabel')}
          </label>

          <div className="relative mt-2">
            <input
              ref={workAreaInputRef}
              id="main-work-area"
              name="workArea"
              type="text"
              autoComplete="off"
              value={values.workArea}
              placeholder={t('availability.form.workAreaPlaceholder')}
              aria-invalid={Boolean(errors.workArea)}
              aria-describedby={errors.workArea ? 'work-area-error' : undefined}
              onFocus={() => setIsSuggestionsOpen(true)}
              onBlur={() => {
                blurTimerRef.current = setTimeout(
                  () => setIsSuggestionsOpen(false),
                  140
                );
                onFieldBlur('workArea');
              }}
              onKeyDown={(event) => {
                if (event.key === 'Escape') {
                  setIsSuggestionsOpen(false);
                }
              }}
              onChange={(event) => {
                onFieldChange('workArea', event.target.value);
                setIsSuggestionsOpen(true);
              }}
              className={`h-11 w-full rounded-xl border bg-[var(--color-surface)] ps-4 pe-10 text-sm text-[var(--meshwari-pine)] placeholder:text-[var(--meshwari-ink-subtle)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] ${
                errors.workArea
                  ? 'border-[var(--color-error)] focus-visible:ring-[var(--color-error)]/30'
                  : 'border-[var(--meshwari-border-subtle)] hover:border-[var(--meshwari-border)] focus:border-[var(--meshwari-teal)]'
              }`}
            />

            {values.workArea.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  onFieldChange('workArea', '');
                  workAreaInputRef.current?.focus();
                }}
                aria-label={t('availability.form.clearWorkAreaAria')}
                className="absolute end-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-[var(--meshwari-ink-subtle)] hover:bg-[var(--meshwari-surface)] hover:text-[var(--meshwari-pine)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          {isSuggestionsOpen && filteredAreas.length > 0 && (
            <ul
              role="listbox"
              aria-label={t('availability.form.suggestedAreasAria')}
              className="absolute inset-x-0 z-20 mt-1.5 max-h-52 overflow-y-auto rounded-xl border border-[var(--meshwari-border-subtle)] bg-[var(--color-surface)] p-1.5 shadow-[var(--shadow-md)]"
            >
              {filteredAreas.map((area) => (
                <li key={area}>
                  <button
                    type="button"
                    onMouseDown={(event) => {
                      event.preventDefault();
                      handleSelectSuggestion(area);
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-start text-sm text-[var(--meshwari-pine)] transition-colors hover:bg-[var(--meshwari-mist)] hover:text-[var(--color-primary-text)] cursor-pointer"
                  >
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-[var(--color-primary-text)]" aria-hidden="true" />
                    <span className="truncate">{area}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}

          {errors.workArea && (
            <p id="work-area-error" role="alert" className="mt-1.5 text-xs font-medium text-[var(--color-error)]">
              {t(errors.workArea)}
            </p>
          )}
        </div>

        {/* Field 2: Maximum Travel Distance */}
        <div>
          <label
            htmlFor="max-travel-distance"
            className="block text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--meshwari-ink-strong)]"
          >
            {t('availability.form.maxTravelLabel')}
          </label>

          <div className="relative mt-2">
            <select
              id="max-travel-distance"
              name="maxTravelDistance"
              value={values.maxTravelDistance}
              aria-invalid={Boolean(errors.maxTravelDistance)}
              onChange={(event) =>
                onFieldChange('maxTravelDistance', event.target.value)
              }
              className="h-11 w-full appearance-none rounded-xl border border-[var(--meshwari-border-subtle)] bg-[var(--color-surface)] ps-4 pe-10 text-sm text-[var(--meshwari-ink-strong)] transition-colors hover:border-[var(--meshwari-border)] focus:border-[var(--meshwari-teal)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
            >
              {TRAVEL_DISTANCE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {t(`availability.travelDistances.${option.value}`)}
                </option>
              ))}
            </select>

            <ChevronDown
              className="pointer-events-none absolute end-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--meshwari-ink-muted)]"
              aria-hidden="true"
            />
          </div>
        </div>

        {/* Field 3: Weekly Availability Matrix */}
        <WeeklyAvailabilityGrid
          selectedSlotSet={selectedSlotSet}
          onToggleSlot={onToggleSlot}
          onToggleDayRow={onToggleDayRow}
          onApplyPreset={onApplyPreset}
          onClear={onClearAvailability}
          error={errors.availability}
        />

        {/* Field 4: Hours You'd Like Per Week */}
        <div>
          <label
            htmlFor="hours-per-week"
            className="block text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--meshwari-ink-strong)]"
          >
            {t('availability.form.hoursPerWeekLabel')}
          </label>

          <div className="relative mt-2">
            <select
              id="hours-per-week"
              name="hoursPerWeek"
              value={values.hoursPerWeek}
              aria-invalid={Boolean(errors.hoursPerWeek)}
              onChange={(event) =>
                onFieldChange('hoursPerWeek', event.target.value)
              }
              className="h-11 w-full appearance-none rounded-xl border border-[var(--meshwari-border-subtle)] bg-[var(--color-surface)] ps-4 pe-10 text-sm text-[var(--meshwari-ink-strong)] transition-colors hover:border-[var(--meshwari-border)] focus:border-[var(--meshwari-teal)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
            >
              {WEEKLY_HOURS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {t(`availability.weeklyHours.${option.value}`)}
                </option>
              ))}
            </select>

            <ChevronDown
              className="pointer-events-none absolute end-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--meshwari-ink-muted)]"
              aria-hidden="true"
            />
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="mt-7 flex flex-col-reverse gap-3 border-t border-[var(--color-border)] pt-5 sm:flex-row sm:items-center sm:justify-between">
        <Button
          type="button"
          variant="outline"
          size="lg"
          onClick={onBack}
          className="w-full sm:w-auto sm:min-w-[104px] rounded-full! border-transparent! bg-[var(--meshwari-mint)]! text-[var(--color-primary-text)]! hover:bg-[var(--color-primary-soft)] hover:border-transparent!"
        >
          {t('availability.form.backButton')}
        </Button>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          className="w-full sm:w-auto sm:min-w-[224px] rounded-full!"
        >
          {t('availability.form.submitButton')}
        </Button>
      </div>
    </form>
  );
}

export default WorkAreaFormCard;
