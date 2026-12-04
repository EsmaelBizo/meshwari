import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { getDefaultRouteForRole } from '../../../components/auth/auth-navigation';
import { ROUTES } from '../../../constants/route-name';
import { useLogin } from '../../../hooks/auth/use-login';
import { normalizeApiError } from '../../../services/api/error-handler';

const PHONE_PATTERN = /^\+?[1-9]\d{7,14}$/;
const MIN_PASSWORD_LENGTH = 8;

function normalizePhone(value) {
  return value.replace(/[\s()-]/g, '').trim();
}

function validatePhone(value) {
  const normalized = normalizePhone(value);
  if (!normalized) {
    return 'phoneRequired';
  }
  if (!PHONE_PATTERN.test(normalized)) {
    return 'phoneInvalid';
  }
  return '';
}

function validatePassword(value) {
  if (!value) {
    return 'passwordRequired';
  }
  if (value.length < MIN_PASSWORD_LENGTH) {
    return 'passwordTooShort';
  }
  return '';
}

function isRouteAllowedForRole(path, role) {
  if (!path || typeof path !== 'string') return false;
  if (path.startsWith('/customer')) {
    return role === 'CLIENT' || role === 'ADMIN';
  }
  if (path.startsWith('/assistant')) {
    return role === 'ASSISTANT' || role === 'ADMIN';
  }
  return false;
}

function getLoginErrorFeedback(error) {
  const apiError = normalizeApiError(error);

  if (apiError.isNetworkError) {
    return {
      type: 'error',
      titleKey: 'login.feedback.networkErrorTitle',
      messageKey: 'login.feedback.networkErrorMessage',
    };
  }

  switch (apiError.statusCode) {
    case 400:
      return {
        type: 'error',
        titleKey: 'login.feedback.validationErrorTitle',
        messageKey: 'login.feedback.validationErrorMessage',
      };
    case 401:
      return {
        type: 'error',
        titleKey: 'login.feedback.invalidCredentialsTitle',
        messageKey: 'login.feedback.invalidCredentialsMessage',
      };
    case 403:
      return {
        type: 'error',
        titleKey: 'login.feedback.forbiddenTitle',
        messageKey: 'login.feedback.forbiddenMessage',
      };
    case 429:
      return {
        type: 'error',
        titleKey: 'login.feedback.rateLimitedTitle',
        messageKey: 'login.feedback.rateLimitedMessage',
      };
    default:
      return {
        type: 'error',
        titleKey: 'login.feedback.serverErrorTitle',
        messageKey: 'login.feedback.serverErrorMessage',
      };
  }
}

export function useLoginForm() {
  const navigate = useNavigate();
  const location = useLocation();
  const loginMutation = useLogin();

  const routeState = location.state || {};

  const [values, setValues] = useState({
    phone: routeState.registeredPhone || '',
    password: '',
    rememberMe: false,
  });

  const [touched, setTouched] = useState({
    phone: false,
    password: false,
  });

  const [errors, setErrors] = useState({
    phone: '',
    password: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [feedback, setFeedback] = useState(() => {
    if (routeState.registeredSuccess) {
      return {
        type: 'info',
        titleKey: 'login.feedback.registeredTitle',
        messageKey: 'login.feedback.registeredMessage',
      };
    }
    if (routeState.sessionExpired) {
      return {
        type: 'error',
        titleKey: 'login.feedback.sessionExpiredTitle',
        messageKey: 'login.feedback.sessionExpiredMessage',
      };
    }
    if (routeState.logoutWarning) {
      return {
        type: 'info',
        titleKey: 'login.feedback.logoutLocalOnlyTitle',
        messageKey: 'login.feedback.logoutLocalOnlyMessage',
      };
    }
    return null;
  });

  useEffect(() => {
    if (
      routeState.registeredSuccess ||
      routeState.sessionExpired ||
      routeState.logoutWarning
    ) {
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [
    location.pathname,
    navigate,
    routeState.logoutWarning,
    routeState.registeredSuccess,
    routeState.sessionExpired,
  ]);

  const handleFieldChange = (field) => (event) => {
    const nextValue =
      field === 'rememberMe' ? event.target.checked : event.target.value;

    setValues((prev) => ({
      ...prev,
      [field]: nextValue,
    }));

    if (feedback) {
      setFeedback(null);
    }

    if (field === 'phone' && touched.phone) {
      setErrors((prev) => ({ ...prev, phone: validatePhone(nextValue) }));
    }

    if (field === 'password' && touched.password) {
      setErrors((prev) => ({ ...prev, password: validatePassword(nextValue) }));
    }
  };

  const handleFieldBlur = (field) => () => {
    setTouched((prev) => ({ ...prev, [field]: true }));

    if (field === 'phone') {
      setErrors((prev) => ({ ...prev, phone: validatePhone(values.phone) }));
    }

    if (field === 'password') {
      setErrors((prev) => ({
        ...prev,
        password: validatePassword(values.password),
      }));
    }
  };

  const toggleShowPassword = () => {
    setShowPassword((prev) => !prev);
  };

  const dismissFeedback = () => {
    setFeedback(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (loginMutation.isPending) {
      return;
    }

    const phoneError = validatePhone(values.phone);
    const passwordError = validatePassword(values.password);

    setTouched({ phone: true, password: true });
    setErrors({ phone: phoneError, password: passwordError });

    if (phoneError || passwordError) {
      setFeedback({
        type: 'error',
        titleKey: 'login.feedback.checkDetailsTitle',
        messageKey: 'login.feedback.checkDetailsMessage',
      });
      return;
    }

    setFeedback(null);

    try {
      const { data } = await loginMutation.mutateAsync({
        phone: normalizePhone(values.phone),
        password: values.password,
        rememberMe: values.rememberMe,
      });

      const role = data?.user?.role;
      const fromPath = routeState.from;
      const targetRoute = isRouteAllowedForRole(fromPath, role)
        ? fromPath
        : getDefaultRouteForRole(role);

      navigate(targetRoute || ROUTES.CUSTOMER_DASHBOARD, { replace: true });
    } catch (error) {
      setFeedback(getLoginErrorFeedback(error));
    }
  };

  return {
    values,
    errors,
    showPassword,
    isSubmitting: loginMutation.isPending,
    feedback,
    handleFieldChange,
    handleFieldBlur,
    toggleShowPassword,
    dismissFeedback,
    handleSubmit,
  };
}

export default useLoginForm;
