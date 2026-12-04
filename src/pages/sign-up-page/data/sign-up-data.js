/**
 * Local configuration and validation rules for SignUpPage (Client-only registration).
 * All user-facing copy lives in src/i18n/locales/{en,ar}/auth.json.
 */

export const PASSWORD_RULES = [
  {
    id: 'minLength',
    labelKey: 'signup.passwordRules.minLength',
    test: (value) => value.length >= 8,
  },
  {
    id: 'uppercase',
    labelKey: 'signup.passwordRules.uppercase',
    test: (value) => /[A-Z]/.test(value),
  },
  {
    id: 'lowercase',
    labelKey: 'signup.passwordRules.lowercase',
    test: (value) => /[a-z]/.test(value),
  },
  {
    id: 'number',
    labelKey: 'signup.passwordRules.number',
    test: (value) => /\d/.test(value),
  },
  {
    id: 'special',
    labelKey: 'signup.passwordRules.special',
    test: (value) => /[^A-Za-z0-9\s]/.test(value),
  },
];

export const PHONE_REGEX = /^\+?[1-9]\d{7,14}$/;

export const INITIAL_SIGN_UP_VALUES = {
  firstName: '',
  lastName: '',
  phone: '',
  password: '',
};

export const SOCIAL_PROVIDERS = [
  {
    id: 'google',
    nameKey: 'social.googleName',
    labelKey: 'social.googleLabel',
  },
  {
    id: 'apple',
    nameKey: 'social.appleName',
    labelKey: 'social.appleLabel',
  },
];
