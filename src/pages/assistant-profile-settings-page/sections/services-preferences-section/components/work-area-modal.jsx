import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import Button from '../../../../../components/ui/button';
import ModalDialog from '../../../components/modal-dialog';
import {
  TRAVEL_DISTANCE_OPTIONS,
  WEEKDAYS,
} from '../../../data/assistant-profile-data';

export function WorkAreaModal({ isOpen, onClose, workArea, onSave }) {
  const { t } = useTranslation(['profile', 'common']);
  const [days, setDays] = useState(workArea.days);
  const [startTime, setStartTime] = useState(workArea.startTime);
  const [endTime, setEndTime] = useState(workArea.endTime);
  const [maxDistanceKm, setMaxDistanceKm] = useState(workArea.maxDistanceKm);
  const [primaryZone, setPrimaryZone] = useState(workArea.primaryZone);
  const [errorKey, setErrorKey] = useState('');

  const toggleDay = (dayId) => {
    setErrorKey('');
    setDays((prev) =>
      prev.includes(dayId)
        ? prev.filter((id) => id !== dayId)
        : [...prev, dayId]
    );
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (days.length === 0) {
      setErrorKey('noDaysSelected');
      return;
    }

    if (startTime >= endTime) {
      setErrorKey('invalidTimeRange');
      return;
    }

    onSave({
      days,
      startTime,
      endTime,
      maxDistanceKm,
      primaryZone: primaryZone.trim(),
    });
  };

  return (
    <ModalDialog
      isOpen={isOpen}
      onClose={onClose}
      title={t('assistant.workArea.title')}
      description={t('assistant.workArea.modalDescription')}
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <span className="mb-2 block text-sm font-medium text-[var(--color-text-primary)]">
            {t('assistant.workArea.availableDays')}
          </span>
          <div className="flex flex-wrap gap-2">
            {WEEKDAYS.map((day) => {
              const isSelected = days.includes(day.id);
              return (
                <button
                  key={day.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => toggleDay(day.id)}
                  className={`min-h-[40px] min-w-[52px] cursor-pointer rounded-xl border px-3 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] ${
                    isSelected
                      ? 'border-[var(--color-primary-border)] bg-[var(--color-primary)] text-white'
                      : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:border-[var(--color-primary-border)]/60'
                  }`}
                >
                  {t(day.shortKey)}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="work-start-time"
              className="mb-1.5 block text-sm font-medium text-[var(--color-text-primary)]"
            >
              {t('assistant.workArea.startTime')}
            </label>
            <input
              id="work-start-time"
              type="time"
              dir="ltr"
              value={startTime}
              onChange={(event) => {
                setErrorKey('');
                setStartTime(event.target.value);
              }}
              className="min-h-[44px] w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-2.5 text-sm text-[var(--color-text-primary)] focus:border-[var(--color-primary-border)] focus:outline-none focus:ring-2 focus:ring-[var(--color-focus-ring)]/25"
            />
          </div>

          <div>
            <label
              htmlFor="work-end-time"
              className="mb-1.5 block text-sm font-medium text-[var(--color-text-primary)]"
            >
              {t('assistant.workArea.endTime')}
            </label>
            <input
              id="work-end-time"
              type="time"
              dir="ltr"
              value={endTime}
              onChange={(event) => {
                setErrorKey('');
                setEndTime(event.target.value);
              }}
              className="min-h-[44px] w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-2.5 text-sm text-[var(--color-text-primary)] focus:border-[var(--color-primary-border)] focus:outline-none focus:ring-2 focus:ring-[var(--color-focus-ring)]/25"
            />
          </div>
        </div>

        <div>
          <span className="mb-2 block text-sm font-medium text-[var(--color-text-primary)]">
            {t('assistant.workArea.maxDistance')}
          </span>
          <div className="flex flex-wrap gap-2">
            {TRAVEL_DISTANCE_OPTIONS.map((distance) => {
              const isSelected = maxDistanceKm === distance;
              return (
                <button
                  key={distance}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setMaxDistanceKm(distance)}
                  className={`min-h-[40px] cursor-pointer rounded-xl border px-3.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] ${
                    isSelected
                      ? 'border-[var(--color-primary-border)] bg-[var(--color-primary-soft)] text-[var(--color-primary-text)]'
                      : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:border-[var(--color-primary-border)]/60'
                  }`}
                >
                  {t('assistant.workArea.distanceKm', { distance })}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label
            htmlFor="work-primary-zone"
            className="mb-1.5 block text-sm font-medium text-[var(--color-text-primary)]"
          >
            {t('assistant.workArea.primaryZoneLabel')}
          </label>
          <input
            id="work-primary-zone"
            type="text"
            placeholder={t('assistant.workArea.primaryZonePlaceholder')}
            value={primaryZone}
            onChange={(event) => setPrimaryZone(event.target.value)}
            className="min-h-[44px] w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-2.5 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-subtle)] focus:border-[var(--color-primary-border)] focus:outline-none focus:ring-2 focus:ring-[var(--color-focus-ring)]/25"
          />
        </div>

        {errorKey && (
          <p className="rounded-xl border border-[var(--color-error)] bg-[var(--meshwari-error-bg)]/50 px-3.5 py-2.5 text-xs font-medium text-[var(--meshwari-error)]">
            {t(`assistant.workArea.errors.${errorKey}`)}
          </p>
        )}

        <div className="flex flex-col-reverse gap-2.5 border-t border-[var(--color-divider)] pt-4 sm:flex-row sm:justify-end">
          <Button variant="outline" size="sm" onClick={onClose}>
            {t('common:actions.cancel')}
          </Button>
          <Button type="submit" variant="primary" size="sm">
            {t('assistant.workArea.saveButton')}
          </Button>
        </div>
      </form>
    </ModalDialog>
  );
}

export default WorkAreaModal;
