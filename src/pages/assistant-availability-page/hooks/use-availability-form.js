import { useCallback, useMemo, useState } from 'react';
import {
  TRAVEL_DISTANCE_OPTIONS,
  WEEK_DAYS,
  WEEKLY_HOURS_OPTIONS,
  TIME_BLOCKS,
} from '../data/availability-options';

const EMPTY_OVERRIDES = {};

const INITIAL_VALUES = {
  workArea: '',
  maxTravelDistance: TRAVEL_DISTANCE_OPTIONS[0].value,
  availability: [],
  hoursPerWeek: WEEKLY_HOURS_OPTIONS[0].value,
};

/**
 * Manages local form state, weekly availability matrix toggles, validation,
 * and frontend-only preview state for AssistantAvailabilityPage.
 */
export function useAvailabilityForm(initialOverrides = EMPTY_OVERRIDES) {
  const [values, setValues] = useState(() => ({
    ...INITIAL_VALUES,
    ...initialOverrides,
  }));
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  const selectedSlotSet = useMemo(
    () => new Set(values.availability),
    [values.availability]
  );

  const validateValues = useCallback((candidate) => {
    const nextErrors = {};
    const trimmedArea = candidate.workArea.trim();

    if (!trimmedArea) {
      nextErrors.workArea = 'availability.validation.workAreaRequired';
    } else if (trimmedArea.length < 2) {
      nextErrors.workArea = 'availability.validation.workAreaMin';
    }

    if (!candidate.maxTravelDistance) {
      nextErrors.maxTravelDistance = 'availability.validation.maxTravelRequired';
    }

    if (!candidate.availability || candidate.availability.length === 0) {
      nextErrors.availability = 'availability.validation.availabilityRequired';
    }

    if (!candidate.hoursPerWeek) {
      nextErrors.hoursPerWeek = 'availability.validation.hoursRequired';
    }

    return nextErrors;
  }, []);

  const clearFieldError = useCallback((field) => {
    setErrors((prevErrors) => {
      if (!prevErrors[field]) return prevErrors;
      const nextErrors = { ...prevErrors };
      delete nextErrors[field];
      return nextErrors;
    });
  }, []);

  const updateField = useCallback(
    (field, value) => {
      setValues((prev) => ({ ...prev, [field]: value }));
      clearFieldError(field);
    },
    [clearFieldError]
  );

  const markTouched = useCallback((field) => {
    setTouched((prev) => (prev[field] ? prev : { ...prev, [field]: true }));
  }, []);

  const toggleSlot = useCallback(
    (dayId, blockId) => {
      const slotKey = `${dayId}:${blockId}`;
      setValues((prev) => {
        const exists = prev.availability.includes(slotKey);
        const nextAvailability = exists
          ? prev.availability.filter((item) => item !== slotKey)
          : [...prev.availability, slotKey];
        return { ...prev, availability: nextAvailability };
      });
      clearFieldError('availability');
    },
    [clearFieldError]
  );

  const toggleDayRow = useCallback(
    (dayId) => {
      const daySlots = TIME_BLOCKS.map((block) => `${dayId}:${block.id}`);
      setValues((prev) => {
        const allSelected = daySlots.every((slot) =>
          prev.availability.includes(slot)
        );
        const filtered = prev.availability.filter(
          (slot) => !daySlots.includes(slot)
        );
        const nextAvailability = allSelected
          ? filtered
          : [...filtered, ...daySlots];
        return { ...prev, availability: nextAvailability };
      });
      clearFieldError('availability');
    },
    [clearFieldError]
  );

  const applyPreset = useCallback(
    (presetSlots) => {
      setValues((prev) => ({
        ...prev,
        availability: [...presetSlots],
      }));
      clearFieldError('availability');
    },
    [clearFieldError]
  );

  const clearAvailability = useCallback(() => {
    setValues((prev) => ({ ...prev, availability: [] }));
  }, []);

  const handleSubmit = useCallback(
    (event) => {
      if (event) {
        event.preventDefault();
      }

      const validationErrors = validateValues(values);
      setTouched({
        workArea: true,
        maxTravelDistance: true,
        availability: true,
        hoursPerWeek: true,
      });
      setErrors(validationErrors);

      if (Object.keys(validationErrors).length > 0) {
        return { isValid: false, errors: validationErrors };
      }

      const scheduleByDay = WEEK_DAYS.map((day) => {
        const blockIds = TIME_BLOCKS.filter((block) =>
          values.availability.includes(`${day.id}:${block.id}`)
        ).map((block) => block.id);
        return {
          dayId: day.id,
          fullKey: day.fullKey,
          blockIds,
        };
      }).filter((entry) => entry.blockIds.length > 0);

      const summary = {
        workArea: values.workArea.trim(),
        maxTravelDistance: values.maxTravelDistance,
        hoursPerWeek: values.hoursPerWeek,
        totalBlocksSelected: values.availability.length,
        scheduleByDay,
      };

      return { isValid: true, data: summary };
    },
    [validateValues, values]
  );

  const resetForm = useCallback(() => {
    setValues({ ...INITIAL_VALUES, ...initialOverrides });
    setErrors({});
    setTouched({});
  }, [initialOverrides]);

  const activeDaysCount = useMemo(() => {
    const days = new Set(values.availability.map((slot) => slot.split(':')[0]));
    return days.size;
  }, [values.availability]);

  return {
    values,
    errors,
    touched,
    selectedSlotSet,
    activeDaysCount,
    updateField,
    markTouched,
    toggleSlot,
    toggleDayRow,
    applyPreset,
    clearAvailability,
    handleSubmit,
    resetForm,
  };
}
