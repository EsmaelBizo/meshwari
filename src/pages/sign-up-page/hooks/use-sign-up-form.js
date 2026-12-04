import { useMemo, useState } from 'react';
import { useRegister } from '../../../hooks/auth/use-register';
import { normalizeApiError } from '../../../services/api/error-handler';
import {
  INITIAL_SIGN_UP_VALUES,
  PASSWORD_RULES,
  PHONE_REGEX,
} from '../data/sign-up-data';

function normalizePhone(value) {
  return value.replace(/[\s()-]/g, '').trim();
}

function evaluatePassword(password) {
  const results = PASSWORD_RULES.map((rule) => ({
    ...rule,
    passed: rule.test(password),
  }));
  const passedCount = results.filter((rule) => rule.passed).length;

  let strength = 'empty';
  if (password.length > 0) {
    if (passedCount <= 2) strength = 'weak';
    else if (passedCount <= 4) strength = 'fair';
    else strength = 'strong';
  }

  return {
    results,
    passedCount,
    totalCount: PASSWORD_RULES.length,
    isValid: passedCount === PASSWORD_RULES.length,
    strength,
  };
}

function validateSignUpValues(values) {
  const errors = {};
  const firstName = values.firstName.trim();
  const lastName = values.lastName.trim();
  const phone = normalizePhone(values.phone);
  const passwordCheck = evaluatePassword(values.password);

  if (!firstName) {
    errors.firstName = 'firstNameRequired';
  } else if (firstName.length < 2) {
    errors.firstName = 'firstNameMin';
  }

  if (!lastName) {
    errors.lastName = 'lastNameRequired';
  } else if (lastName.length < 2) {
    errors.lastName = 'lastNameMin';
  }

  if (!phone) {
    errors.phone = 'phoneRequired';
  } else if (!PHONE_REGEX.test(phone)) {
    errors.phone = 'phoneInvalid';
  }

  if (!values.password) {
    errors.password = 'passwordRequired';
  } else if (!passwordCheck.isValid) {
    errors.password = 'passwordInvalid';
  }

  return errors;
}

function getRegisterErrorFeedback(error) {
  const apiError = normalizeApiError(error);

  if (apiError.isNetworkError) {
    return {
      type: 'error',
      titleKey: 'signup.feedback.networkErrorTitle',
      messageKey: 'signup.feedback.networkErrorMessage',
    };
  }

  switch (apiError.statusCode) {
    case 400:
      return {
        type: 'error',
        titleKey: 'signup.feedback.validationErrorTitle',
        messageKey: apiError.errors?.length ? '' : 'signup.feedback.validationErrorMessage',
        message: apiError.errors?.length ? apiError.errors.join(' · ') : '',
      };
    case 409:
      return {
        type: 'error',
        titleKey: 'signup.feedback.phoneExistsTitle',
        messageKey: 'signup.feedback.phoneExistsMessage',
      };
    case 429:
      return {
        type: 'error',
        titleKey: 'signup.feedback.rateLimitedTitle',
        messageKey: 'signup.feedback.rateLimitedMessage',
      };
    default:
      return {
        type: 'error',
        titleKey: 'signup.feedback.serverErrorTitle',
        messageKey: 'signup.feedback.serverErrorMessage',
      };
  }
}

export function useSignUpForm({ onValidSubmit } = {}) {
  const registerMutation = useRegister();

  const [values, setValues] = useState(INITIAL_SIGN_UP_VALUES);
  const [touched, setTouched] = useState({});
  const [feedback, setFeedback] = useState(null);

  const validationErrors = useMemo(() => validateSignUpValues(values), [values]);
  const passwordStatus = useMemo(
    () => evaluatePassword(values.password),
    [values.password]
  );

  const visibleErrors = useMemo(() => {
    const next = {};
    Object.keys(validationErrors).forEach((field) => {
      if (touched[field]) {
        next[field] = validationErrors[field];
      }
    });
    return next;
  }, [validationErrors, touched]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (feedback) {
      setFeedback(null);
    }
  };

  const handleBlur = (event) => {
    const { name } = event.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setTouched({
      firstName: true,
      lastName: true,
      phone: true,
      password: true,
    });

    if (Object.keys(validationErrors).length > 0) {
      setFeedback({
        type: 'error',
        titleKey: 'signup.feedback.checkFieldsTitle',
        messageKey: 'signup.feedback.checkFieldsMessage',
      });
      return;
    }

    if (registerMutation.isPending) return;

    const firstName = values.firstName.trim();
    const lastName = values.lastName.trim();
    const phone = normalizePhone(values.phone);

    setFeedback(null);

    try {
      const registeredUser = await registerMutation.mutateAsync({
        firstName,
        lastName,
        phone,
        password: values.password,
        role: 'CLIENT',
      });

      const resolvedName =
        [registeredUser?.firstName, registeredUser?.lastName]
          .filter(Boolean)
          .join(' ') ||
        registeredUser?.fullName ||
        `${firstName} ${lastName}`.trim();

      if (typeof onValidSubmit === 'function') {
        onValidSubmit(registeredUser);
      } else {
        setFeedback({
          type: 'preview',
          titleKey: 'signup.feedback.successTitle',
          messageKey: 'signup.feedback.successMessage',
          params: { fullName: resolvedName },
        });
      }
    } catch (error) {
      setFeedback(getRegisterErrorFeedback(error));
    }
  };

  const showNotice = (titleKey, messageKey, params = {}) => {
    setFeedback({
      type: 'info',
      titleKey,
      messageKey,
      params,
    });
  };

  const dismissFeedback = () => setFeedback(null);

  const resetForm = () => {
    setValues(INITIAL_SIGN_UP_VALUES);
    setTouched({});
    setFeedback(null);
  };

  return {
    values,
    errors: visibleErrors,
    passwordStatus,
    isSubmitting: registerMutation.isPending,
    feedback,
    handleChange,
    handleBlur,
    handleSubmit,
    showNotice,
    dismissFeedback,
    resetForm,
  };
}

export default useSignUpForm;
