import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AlertCircle, ArrowLeft, X } from 'lucide-react';
import AvailabilityIntro from './components/availability-intro';
import OnboardingHeader from '../../components/shared/onboarding-header';
import StepProgressBar from '../../components/shared/onboarding-step-bar';
import WorkAreaFormCard from './components/work-area-form-card';
import {
  useSetMyAvailabilitySlots,
  useUpdateMyAssistantProfile,
} from '../../hooks/assistants/use-assistants';
import { getLocalizedApiErrorMessage } from '../../services/api/error-handler';
import { useAuthStore } from '../../store/auth-store';
import { ONBOARDING_PROGRESS } from './data/availability-options';
import { useAvailabilityForm } from './hooks/use-availability-form';

const DAY_INDEX_MAP = {
  sun: 0,
  mon: 1,
  tue: 2,
  wed: 3,
  thu: 4,
  fri: 5,
  sat: 6,
};

const BLOCK_MINUTES_MAP = {
  morning: { startMinute: 480, endMinute: 720 },
  afternoon: { startMinute: 720, endMinute: 1020 },
  evening: { startMinute: 1020, endMinute: 1260 },
};

function buildAvailabilitySlots(scheduleByDay = []) {
  const slots = [];
  scheduleByDay.forEach((entry) => {
    const dayOfWeek = DAY_INDEX_MAP[entry.dayId];
    if (dayOfWeek === undefined) return;
    entry.blockIds.forEach((blockId) => {
      const range = BLOCK_MINUTES_MAP[blockId];
      if (range) {
        slots.push({
          dayOfWeek,
          startMinute: range.startMinute,
          endMinute: range.endMinute,
        });
      }
    });
  });
  return slots;
}

/**
 * AssistantAvailabilityPage — Step 5 of 6 in the Meshwari Assistant Onboarding flow.
 * Connected to PATCH /assistants/me (workArea) and PUT /assistants/me/availability-slots.
 */
export function AssistantAvailabilityPage({
  initialValues,
  onBack,
  onSubmitPreview,
}) {
  const { t } = useTranslation(['onboarding', 'common']);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const updateProfileMutation = useUpdateMyAssistantProfile();
  const setSlotsMutation = useSetMyAvailabilitySlots();

  const [apiError, setApiError] = useState('');
  const [backNoticeVisible, setBackNoticeVisible] = useState(false);

  const {
    values,
    errors,
    selectedSlotSet,
    activeDaysCount,
    updateField,
    markTouched,
    toggleSlot,
    toggleDayRow,
    applyPreset,
    clearAvailability,
    handleSubmit,
  } = useAvailabilityForm(initialValues);

  const handleBackClick = () => {
    if (typeof onBack === 'function') {
      onBack(values);
      return;
    }
    setBackNoticeVisible(true);
  };

  const handleFormSubmit = async (event) => {
    const result = handleSubmit(event);
    if (!result.isValid) return result;

    setApiError('');

    if (isAuthenticated) {
      try {
        await updateProfileMutation.mutateAsync({
          workArea: result.data.workArea.trim(),
        });
        const slots = buildAvailabilitySlots(result.data.scheduleByDay);
        if (slots.length > 0) {
          await setSlotsMutation.mutateAsync(slots);
        }
      } catch (error) {
        setApiError(getLocalizedApiErrorMessage(error, t));
        return { isValid: false };
      }
    }

    if (typeof onSubmitPreview === 'function') {
      onSubmitPreview(result.data);
    }
    return result;
  };

  return (
    <div className="min-h-screen bg-[var(--meshwari-paper)] text-[var(--meshwari-pine)] flex flex-col">
      <OnboardingHeader />

      <StepProgressBar
        currentStep={ONBOARDING_PROGRESS.currentStep}
        totalSteps={ONBOARDING_PROGRESS.totalSteps}
      />

      {apiError && (
        <div
          role="alert"
          className="mx-auto mt-4 w-full max-w-[1200px] px-4 sm:px-6 lg:px-8"
        >
          <div className="flex items-start gap-2.5 rounded-2xl border border-[var(--color-error-border)] bg-[var(--color-error-bg)] px-4 py-3 text-xs sm:text-sm text-[var(--color-error)] shadow-[var(--shadow-sm)]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{apiError}</span>
          </div>
        </div>
      )}

      {backNoticeVisible && (
        <div
          role="status"
          className="mx-auto mt-4 w-full max-w-[1200px] px-4 sm:px-6 lg:px-8"
        >
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--meshwari-mint)] bg-[var(--color-surface)] px-4 py-3 text-xs sm:text-sm text-[var(--meshwari-ink-soft)] shadow-[var(--shadow-sm)]">
            <div className="flex items-center gap-2.5">
              <ArrowLeft
                className="h-4 w-4 shrink-0 text-[var(--color-primary-text)] msw-rtl-flip"
                aria-hidden="true"
              />
              <span>{t('availability.notices.backNotice')}</span>
            </div>
            <button
              type="button"
              onClick={() => setBackNoticeVisible(false)}
              aria-label={t('availability.notices.dismissAria')}
              className="rounded-md p-1 text-[var(--meshwari-ink-subtle)] hover:bg-[var(--meshwari-surface)] hover:text-[var(--meshwari-pine)] cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 pt-5 pb-10 sm:px-6 sm:pt-6 sm:pb-12 lg:px-8 lg:pt-8 lg:pb-12">
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,480px)] lg:gap-8 xl:gap-10">
          <AvailabilityIntro
            workArea={values.workArea}
            maxTravelDistance={values.maxTravelDistance}
            selectedBlocksCount={selectedSlotSet.size}
            activeDaysCount={activeDaysCount}
            hoursPerWeek={values.hoursPerWeek}
          />

          <WorkAreaFormCard
            values={values}
            errors={errors}
            selectedSlotSet={selectedSlotSet}
            onFieldChange={updateField}
            onFieldBlur={markTouched}
            onToggleSlot={toggleSlot}
            onToggleDayRow={toggleDayRow}
            onApplyPreset={applyPreset}
            onClearAvailability={clearAvailability}
            onBack={handleBackClick}
            onSubmit={handleFormSubmit}
          />
        </div>
      </main>
    </div>
  );
}

export default AssistantAvailabilityPage;
