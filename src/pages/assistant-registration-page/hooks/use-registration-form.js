import { useState } from 'react';
import { useLogin } from '../../../hooks/auth/use-login';
import { useRegister } from '../../../hooks/auth/use-register';
import { normalizeApiError } from '../../../services/api/error-handler';
import {
  evaluatePasswordStrength,
  normalizePhone,
  validateField,
  validateRegistrationForm,
} from '../utils/validation';

const INITIAL_VALUES = {
  firstName: '',
  lastName: '',
  mobileNumber: '',
  password: '',
  confirmPassword: '',
  agreedToTerms: false,
};

function getRegistrationErrorFeedback(error) {
  const apiError = normalizeApiError(error);

  if (apiError.isNetworkError) {
    return {
      type: 'error',
      titleKey: 'registration.feedback.networkErrorTitle',
      messageKey: 'registration.feedback.networkErrorMessage',
    };
  }

  switch (apiError.statusCode) {
    case 400:
      return {
        type: 'error',
        titleKey: 'registration.feedback.validationErrorTitle',
        messageKey: 'registration.feedback.validationErrorMessage',
        message: apiError.errors?.length
          ? apiError.errors.join(' · ')
          : apiError.serverMessage,
      };
    case 409:
      return {
        type: 'error',
        titleKey: 'registration.feedback.phoneExistsTitle',
        messageKey: 'registration.feedback.phoneExistsMessage',
      };
    case 429:
      return {
        type: 'error',
        titleKey: 'registration.feedback.rateLimitedTitle',
        messageKey: 'registration.feedback.rateLimitedMessage',
      };
    default:
      return {
        type: 'error',
        titleKey: 'registration.feedback.serverErrorTitle',
        messageKey: 'registration.feedback.serverErrorMessage',
      };
  }
}

export function useRegistrationForm({ onContinue } = {}) {
  const registerMutation = useRegister();
  const loginMutation = useLogin();

  const [values, setValues] = useState(INITIAL_VALUES);
  const [touched, setTouched] = useState({});
  const [errors, setErrors] = useState({});
  const [submitFeedback, setSubmitFeedback] = useState(null);

  const passwordStrength = evaluatePasswordStrength(values.password);
  const isSubmitting = registerMutation.isPending || loginMutation.isPending;

  function handleChange(event) {
    const { name, type, checked, value } = event.target;
    const nextValue = type === 'checkbox' ? checked : value;
    const nextValues = { ...values, [name]: nextValue };

    setValues(nextValues);
    if (submitFeedback) {
      setSubmitFeedback(null);
    }

    if (touched[name]) {
      const nextErrors = {
        ...errors,
        [name]: validateField(name, nextValue, nextValues),
      };

      if (name === 'password' && touched.confirmPassword) {
        nextErrors.confirmPassword = validateField(
          'confirmPassword',
          nextValues.confirmPassword,
          nextValues,
        );
      }

      setErrors(nextErrors);
    }
  }

  function handleBlur(event) {
    const { name } = event.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    setErrors((prev) => ({
      ...prev,
      [name]: validateField(name, values[name], values),
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (isSubmitting) return false;

    const validationErrors = validateRegistrationForm(values);
    setTouched({
      firstName: true,
      lastName: true,
      mobileNumber: true,
      password: true,
      confirmPassword: true,
      agreedToTerms: true,
    });
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return false;
    }

    const firstName = values.firstName.trim();
    const lastName = values.lastName.trim();
    const phone = normalizePhone(values.mobileNumber);

    setSubmitFeedback(null);

    try {
      const registeredUser = await registerMutation.mutateAsync({
        firstName,
        lastName,
        phone,
        password: values.password,
        role: 'ASSISTANT',
      });

      await loginMutation.mutateAsync({
        phone,
        password: values.password,
        rememberMe: true,
      });

      if (typeof onContinue === 'function') {
        onContinue({
          user: registeredUser,
          firstName,
          lastName,
          mobileNumber: phone,
        });
      }

      return true;
    } catch (error) {
      setSubmitFeedback(getRegistrationErrorFeedback(error));
      return false;
    }
  }

  function handleReset() {
    setValues(INITIAL_VALUES);
    setTouched({});
    setErrors({});
    setSubmitFeedback(null);
  }

  function dismissFeedback() {
    setSubmitFeedback(null);
  }

  return {
    values,
    touched,
    errors,
    passwordStrength,
    isSubmitting,
    submitFeedback,
    handleChange,
    handleBlur,
    handleSubmit,
    handleReset,
    dismissFeedback,
  };
}
