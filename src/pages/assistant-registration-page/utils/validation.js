const PHONE_ALLOWED_PATTERN = /^\+?[\d\s().-]+$/;
const E164_PHONE_PATTERN = /^\+?[1-9]\d{7,14}$/;

const STRENGTH_LABEL_KEYS = ['tooShort', 'weak', 'fair', 'good', 'strong'];

export function normalizePhone(value) {
  return String(value || '').replace(/[\s()-]/g, '').trim();
}

export function evaluatePasswordStrength(password) {
  if (!password) {
    return {
      score: 0,
      labelKey: '',
      checks: {
        minLength: false,
        hasMixedCase: false,
        hasNumber: false,
        hasSymbol: false,
      },
    };
  }

  const checks = {
    minLength: password.length >= 8,
    hasMixedCase: /[a-z]/.test(password) && /[A-Z]/.test(password),
    hasNumber: /\d/.test(password),
    hasSymbol: /[^A-Za-z0-9]/.test(password),
  };

  let score = 0;
  if (checks.minLength) score += 1;
  if (checks.hasMixedCase) score += 1;
  if (checks.hasNumber) score += 1;
  if (checks.hasSymbol || password.length >= 12) score += 1;

  return {
    score,
    labelKey: STRENGTH_LABEL_KEYS[score],
    checks,
  };
}

export function validateField(name, value, formValues) {
  switch (name) {
    case 'firstName': {
      const trimmed = String(value || '').trim();
      if (!trimmed) {
        return 'registration.validation.firstNameRequired';
      }
      if (trimmed.length < 2) {
        return 'registration.validation.firstNameMin';
      }
      return '';
    }

    case 'lastName': {
      const trimmed = String(value || '').trim();
      if (!trimmed) {
        return 'registration.validation.lastNameRequired';
      }
      if (trimmed.length < 2) {
        return 'registration.validation.lastNameMin';
      }
      return '';
    }

    case 'mobileNumber': {
      const trimmed = String(value || '').trim();
      if (!trimmed) {
        return 'registration.validation.mobileRequired';
      }
      const normalized = normalizePhone(trimmed);
      if (!PHONE_ALLOWED_PATTERN.test(trimmed) || !E164_PHONE_PATTERN.test(normalized)) {
        return 'registration.validation.mobileInvalid';
      }
      return '';
    }

    case 'password': {
      if (!value) {
        return 'registration.validation.passwordRequired';
      }
      if (value.length < 8) {
        return 'registration.validation.passwordTooShort';
      }
      return '';
    }

    case 'confirmPassword': {
      if (!value) {
        return 'registration.validation.confirmPasswordRequired';
      }
      if (value !== formValues.password) {
        return 'registration.validation.passwordsMismatch';
      }
      return '';
    }

    case 'agreedToTerms': {
      if (!value) {
        return 'registration.validation.termsRequired';
      }
      return '';
    }

    default:
      return '';
  }
}

export function validateRegistrationForm(values) {
  const fields = [
    'firstName',
    'lastName',
    'mobileNumber',
    'password',
    'confirmPassword',
    'agreedToTerms',
  ];
  const errors = {};

  for (const field of fields) {
    const error = validateField(field, values[field], values);
    if (error) {
      errors[field] = error;
    }
  }

  return errors;
}
