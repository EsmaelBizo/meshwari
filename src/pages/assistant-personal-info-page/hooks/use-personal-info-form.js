import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useUpdateMyAssistantProfile } from '../../../hooks/assistants/use-assistants';
import { useMyProfile, useUpdateMyProfile } from '../../../hooks/users/use-my-profile';
import { getLocalizedApiErrorMessage } from '../../../services/api/error-handler';
import { useAuthStore } from '../../../store/auth-store';
import {
  ACCEPTED_PHOTO_TYPES,
  BIO_MAX_LENGTH,
  BIO_MIN_LENGTH,
  INITIAL_FORM_VALUES,
  MAX_ASSISTANT_AGE,
  MAX_PHOTO_SIZE_BYTES,
  MAX_PHOTO_SIZE_MB,
  MIN_ASSISTANT_AGE,
} from '../data/personal-info-config';

function formatDateInputValue(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function calculateAgeInYears(dateString) {
  const parts = dateString.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) {
    return null;
  }

  const [year, month, day] = parts;
  const birthDate = new Date(year, month - 1, day);

  if (
    birthDate.getFullYear() !== year ||
    birthDate.getMonth() !== month - 1 ||
    birthDate.getDate() !== day
  ) {
    return null;
  }

  const today = new Date();
  let age = today.getFullYear() - year;
  const monthDiff = today.getMonth() - (month - 1);

  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < day)) {
    age -= 1;
  }

  return age;
}

function validateFieldValue(name, value) {
  switch (name) {
    case 'firstName': {
      const trimmed = value.trim();
      if (!trimmed) return { key: 'personalInfo.validation.firstNameRequired' };
      if (trimmed.length < 2) return { key: 'personalInfo.validation.firstNameMin' };
      if (trimmed.length > 50) return { key: 'personalInfo.validation.firstNameMax' };
      return null;
    }

    case 'lastName': {
      const trimmed = value.trim();
      if (!trimmed) return { key: 'personalInfo.validation.lastNameRequired' };
      if (trimmed.length < 2) return { key: 'personalInfo.validation.lastNameMin' };
      if (trimmed.length > 50) return { key: 'personalInfo.validation.lastNameMax' };
      return null;
    }

    case 'dateOfBirth': {
      if (!value) return { key: 'personalInfo.validation.dobRequired' };
      const age = calculateAgeInYears(value);
      if (age === null) return { key: 'personalInfo.validation.dobInvalid' };
      if (age < MIN_ASSISTANT_AGE) {
        return {
          key: 'personalInfo.validation.dobMinAge',
          params: { minAge: MIN_ASSISTANT_AGE },
        };
      }
      if (age > MAX_ASSISTANT_AGE) {
        return { key: 'personalInfo.validation.dobInvalid' };
      }
      return null;
    }

    case 'currentCity': {
      const trimmed = value.trim();
      if (!trimmed) return { key: 'personalInfo.validation.cityRequired' };
      if (trimmed.length < 2) return { key: 'personalInfo.validation.cityMin' };
      if (trimmed.length > 80) return { key: 'personalInfo.validation.cityMax' };
      return null;
    }

    case 'shortBio': {
      const trimmed = value.trim();
      if (!trimmed) return { key: 'personalInfo.validation.bioRequired' };
      if (trimmed.length < BIO_MIN_LENGTH) {
        return {
          key: 'personalInfo.validation.bioMin',
          params: {
            min: BIO_MIN_LENGTH,
            remaining: BIO_MIN_LENGTH - trimmed.length,
          },
        };
      }
      if (value.length > BIO_MAX_LENGTH) {
        return {
          key: 'personalInfo.validation.bioMax',
          params: { max: BIO_MAX_LENGTH },
        };
      }
      return null;
    }

    case 'profilePhoto': {
      if (!value) return { key: 'personalInfo.validation.photoRequired' };
      if (!ACCEPTED_PHOTO_TYPES.includes(value.type)) {
        return { key: 'personalInfo.validation.photoInvalidType' };
      }
      if (value.size > MAX_PHOTO_SIZE_BYTES) {
        return {
          key: 'personalInfo.validation.photoTooLarge',
          params: { maxMb: MAX_PHOTO_SIZE_MB },
        };
      }
      return null;
    }

    default:
      return null;
  }
}

/**
 * Form state, validation, and PATCH /users/me + PATCH /assistants/me integration
 * for Step 2 (Personal info) of Meshwari Assistant Onboarding.
 */
export function usePersonalInfoForm({ onContinue, onBack } = {}) {
  const { t } = useTranslation(['onboarding', 'common']);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const myProfileQuery = useMyProfile();
  const updateMyProfileMutation = useUpdateMyProfile();
  const updateAssistantProfileMutation = useUpdateMyAssistantProfile();

  const [draftOverrides, setDraftOverrides] = useState({});
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState('');
  const [showBackNotice, setShowBackNotice] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const apiDefaults = useMemo(() => {
    const profile = myProfileQuery.data;
    if (!profile) return INITIAL_FORM_VALUES;
    const ap = profile.assistantProfile || {};
    return {
      ...INITIAL_FORM_VALUES,
      firstName: profile.firstName || '',
      lastName: profile.lastName || '',
      dateOfBirth: ap.dateOfBirth ? String(ap.dateOfBirth).slice(0, 10) : '',
      currentCity: ap.city || '',
      shortBio: ap.bio || '',
    };
  }, [myProfileQuery.data]);

  const values = useMemo(
    () => ({
      ...apiDefaults,
      ...draftOverrides,
    }),
    [apiDefaults, draftOverrides]
  );

  const { maxBirthDate, minBirthDate } = useMemo(() => {
    const today = new Date();
    const maxDate = new Date(
      today.getFullYear() - MIN_ASSISTANT_AGE,
      today.getMonth(),
      today.getDate()
    );
    const minDate = new Date(
      today.getFullYear() - MAX_ASSISTANT_AGE,
      today.getMonth(),
      today.getDate()
    );
    return {
      maxBirthDate: formatDateInputValue(maxDate),
      minBirthDate: formatDateInputValue(minDate),
    };
  }, []);

  useEffect(() => {
    return () => {
      if (photoPreviewUrl) {
        URL.revokeObjectURL(photoPreviewUrl);
      }
    };
  }, [photoPreviewUrl]);

  const handleFieldChange = useCallback(
    (name, rawValue) => {
      const nextValue =
        name === 'shortBio' ? rawValue.slice(0, BIO_MAX_LENGTH) : rawValue;

      setDraftOverrides((prev) => ({ ...prev, [name]: nextValue }));
      setShowBackNotice(false);
      setSubmitError('');

      if (touched[name]) {
        const errorDescriptor = validateFieldValue(name, nextValue);
        setErrors((prev) => ({ ...prev, [name]: errorDescriptor }));
      }
    },
    [touched]
  );

  const handleFieldBlur = useCallback(
    (name) => {
      setTouched((prev) => ({ ...prev, [name]: true }));
      const errorDescriptor = validateFieldValue(name, values[name]);
      setErrors((prev) => ({ ...prev, [name]: errorDescriptor }));
    },
    [values]
  );

  const handlePhotoSelect = useCallback((file) => {
    if (!file) return;

    setTouched((prev) => ({ ...prev, profilePhoto: true }));
    setShowBackNotice(false);

    const errorDescriptor = validateFieldValue('profilePhoto', file);
    if (errorDescriptor) {
      setErrors((prev) => ({ ...prev, profilePhoto: errorDescriptor }));
      return;
    }

    const nextPreviewUrl = URL.createObjectURL(file);
    setPhotoPreviewUrl((prevUrl) => {
      if (prevUrl) URL.revokeObjectURL(prevUrl);
      return nextPreviewUrl;
    });
    setDraftOverrides((prev) => ({ ...prev, profilePhoto: file }));
    setErrors((prev) => ({ ...prev, profilePhoto: null }));
  }, []);

  const handlePhotoRemove = useCallback(() => {
    setPhotoPreviewUrl((prevUrl) => {
      if (prevUrl) URL.revokeObjectURL(prevUrl);
      return '';
    });
    setDraftOverrides((prev) => ({ ...prev, profilePhoto: null }));
    setTouched((prev) => ({ ...prev, profilePhoto: true }));
    setErrors((prev) => ({
      ...prev,
      profilePhoto: validateFieldValue('profilePhoto', null),
    }));
  }, []);

  const isSubmitting =
    updateMyProfileMutation.isPending || updateAssistantProfileMutation.isPending;

  const handleSubmit = useCallback(
    async (event) => {
      event.preventDefault();
      if (isSubmitting) return;

      const fieldNames = [
        'firstName',
        'lastName',
        'dateOfBirth',
        'currentCity',
        'shortBio',
        'profilePhoto',
      ];

      const nextErrors = {};
      const nextTouched = {};
      let firstInvalidField = null;

      fieldNames.forEach((field) => {
        nextTouched[field] = true;
        const errorDescriptor = validateFieldValue(field, values[field]);
        if (errorDescriptor) {
          nextErrors[field] = errorDescriptor;
          if (!firstInvalidField) firstInvalidField = field;
        }
      });

      setTouched(nextTouched);
      setErrors(nextErrors);
      setSubmitError('');

      if (firstInvalidField) {
        const element = document.getElementById(`assistant-${firstInvalidField}`);
        if (element) {
          element.focus();
          element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        return;
      }

      setShowBackNotice(false);

      const payload = {
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
        dateOfBirth: values.dateOfBirth,
        currentCity: values.currentCity.trim(),
        shortBio: values.shortBio.trim(),
        profilePhoto: values.profilePhoto,
        photoPreviewUrl,
      };

      if (isAuthenticated) {
        try {
          await updateMyProfileMutation.mutateAsync({
            firstName: payload.firstName,
            lastName: payload.lastName,
          });
          await updateAssistantProfileMutation.mutateAsync({
            bio: payload.shortBio,
            dateOfBirth: payload.dateOfBirth,
            city: payload.currentCity,
          });
        } catch (error) {
          setSubmitError(getLocalizedApiErrorMessage(error, t));
          return;
        }
      }

      if (typeof onContinue === 'function') {
        onContinue(payload);
      }
    },
    [
      isAuthenticated,
      isSubmitting,
      onContinue,
      photoPreviewUrl,
      t,
      updateAssistantProfileMutation,
      updateMyProfileMutation,
      values,
    ]
  );

  const handleBack = useCallback(() => {
    if (typeof onBack === 'function') {
      onBack(values);
      return;
    }
    setShowBackNotice(true);
  }, [onBack, values]);

  const dismissBackNotice = useCallback(() => {
    setShowBackNotice(false);
  }, []);

  const errorCount = useMemo(
    () => Object.values(errors).filter(Boolean).length,
    [errors]
  );

  return {
    values,
    errors,
    touched,
    errorCount,
    photoPreviewUrl,
    maxBirthDate,
    minBirthDate,
    isSubmitting,
    submitError,
    showBackNotice,
    handleFieldChange,
    handleFieldBlur,
    handlePhotoSelect,
    handlePhotoRemove,
    handleSubmit,
    handleBack,
    dismissBackNotice,
  };
}

export default usePersonalInfoForm;
