import { AlertCircle, Check, ChevronDown } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  DURATION_OPTIONS,
  START_TIME_OPTIONS,
} from '../../data/create-request-data';

export function ScheduleSection({ values, errors, isComplete, onChange, onBlur }) {
  const { t } = useTranslation(['services', 'common']);

  return (
    <section
      aria-labelledby="section-schedule-title"
      className="rounded-2xl border border-[var(--meshwari-border-subtle)] bg-[var(--color-surface)] p-5 sm:p-6 shadow-[var(--shadow-xs)]"
    >
      {/* Section Header */}
      <div className="flex items-start gap-3">
        <span
          className={`mt-0.5 inline-flex h-6 min-w-[34px] shrink-0 items-center justify-center rounded-md px-2 text-xs font-bold tracking-wide transition-colors ${
            isComplete
              ? 'bg-[var(--color-primary-soft)] text-[var(--color-primary-text)]'
              : 'bg-[var(--meshwari-surface)] text-[var(--color-text-secondary)]'
          }`}
          aria-hidden="true"
        >
          {isComplete ? <Check className="h-3.5 w-3.5 stroke-[2.5]" /> : '02'}
        </span>
        <div>
          <h2
            id="section-schedule-title"
            className="font-display text-lg font-bold tracking-[-0.01em] text-[var(--color-text-primary)]"
          >
            {t('createRequest.schedule.title')}
          </h2>
          <p className="mt-0.5 text-sm text-[var(--color-text-muted)]">
            {t('createRequest.schedule.subtitle')}
          </p>
        </div>
      </div>

      {/* Preferred date & start time */}
      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="create-request-preferredDate"
            className="block text-sm font-semibold text-[var(--color-text-primary)]"
          >
            {t('createRequest.schedule.preferredDate')}{' '}
            <span className="text-[var(--meshwari-error)]" aria-hidden="true">
              *
            </span>
          </label>
          <input
            id="create-request-preferredDate"
            name="preferredDate"
            type="date"
            required
            value={values.preferredDate}
            onChange={(event) => onChange('preferredDate', event.target.value)}
            onBlur={() => onBlur('preferredDate')}
            aria-invalid={Boolean(errors.preferredDate)}
            aria-describedby={
              errors.preferredDate ? 'create-request-preferredDate-error' : undefined
            }
            className={`mt-2 block h-11 w-full rounded-xl border bg-[var(--color-surface)] px-3.5 text-sm text-[var(--color-text-primary)] transition-colors focus:outline-none focus:ring-2 ${
              errors.preferredDate
                ? 'border-[var(--meshwari-error)] focus:border-[var(--meshwari-error)] focus:ring-[var(--color-error)]/30'
                : 'border-[var(--meshwari-border-subtle)] hover:border-[var(--meshwari-border)] focus:border-[var(--color-primary-border)] focus:ring-[var(--color-focus-ring)]/15'
            }`}
          />
          {errors.preferredDate && (
            <p
              id="create-request-preferredDate-error"
              role="alert"
              className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[var(--meshwari-error)]"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {errors.preferredDate}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="create-request-preferredStartTime"
            className="block text-sm font-semibold text-[var(--color-text-primary)]"
          >
            {t('createRequest.schedule.preferredStartTime')}{' '}
            <span className="text-[var(--meshwari-error)]" aria-hidden="true">
              *
            </span>
          </label>
          <div className="relative mt-2">
            <select
              id="create-request-preferredStartTime"
              name="preferredStartTime"
              required
              value={values.preferredStartTime}
              onChange={(event) => onChange('preferredStartTime', event.target.value)}
              onBlur={() => onBlur('preferredStartTime')}
              aria-invalid={Boolean(errors.preferredStartTime)}
              aria-describedby={
                errors.preferredStartTime
                  ? 'create-request-preferredStartTime-error'
                  : undefined
              }
              className={`block h-11 w-full appearance-none rounded-xl border bg-[var(--color-surface)] ps-3.5 pe-10 text-sm text-[var(--color-text-primary)] transition-colors focus:outline-none focus:ring-2 cursor-pointer ${
                errors.preferredStartTime
                  ? 'border-[var(--meshwari-error)] focus:border-[var(--meshwari-error)] focus:ring-[var(--color-error)]/30'
                  : 'border-[var(--meshwari-border-subtle)] hover:border-[var(--meshwari-border)] focus:border-[var(--color-primary-border)] focus:ring-[var(--color-focus-ring)]/15'
              }`}
            >
              {START_TIME_OPTIONS.map((slotId) => (
                <option key={slotId} value={slotId}>
                  {t(`createRequest.schedule.timeSlots.${slotId}`, {
                    defaultValue: slotId,
                  })}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute end-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]"
              aria-hidden="true"
            />
          </div>
          {errors.preferredStartTime && (
            <p
              id="create-request-preferredStartTime-error"
              role="alert"
              className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[var(--meshwari-error)]"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {errors.preferredStartTime}
            </p>
          )}
        </div>
      </div>

      {/* Estimated duration */}
      <div className="mt-4">
        <label
          htmlFor="create-request-estimatedDuration"
          className="block text-sm font-semibold text-[var(--color-text-primary)]"
        >
          {t('createRequest.schedule.estimatedDuration')}
        </label>
        <div className="relative mt-2">
          <select
            id="create-request-estimatedDuration"
            name="estimatedDuration"
            value={values.estimatedDuration}
            onChange={(event) => onChange('estimatedDuration', event.target.value)}
            className="block h-11 w-full appearance-none rounded-xl border border-[var(--meshwari-border-subtle)] bg-[var(--color-surface)] ps-3.5 pe-10 text-sm text-[var(--color-text-primary)] transition-colors hover:border-[var(--meshwari-border)] focus:border-[var(--color-primary-border)] focus:outline-none focus:ring-2 focus:ring-[var(--color-focus-ring)]/15 cursor-pointer"
          >
            {DURATION_OPTIONS.map((durationId) => (
              <option key={durationId} value={durationId}>
                {t(`createRequest.schedule.durations.${durationId}`, {
                  defaultValue: durationId,
                })}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute end-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]"
            aria-hidden="true"
          />
        </div>
      </div>
    </section>
  );
}

export default ScheduleSection;
