/**
 * Centralized language metadata, direction mapping, and storage constants
 * for Meshwari internationalization (i18n).
 */

export const LANGUAGE_STORAGE_KEY = 'meshwari-language';

export const DEFAULT_LANGUAGE = 'en';
export const FALLBACK_LANGUAGE = 'en';

export const SUPPORTED_LANGUAGES = Object.freeze({
  en: {
    code: 'en',
    dir: 'ltr',
    nativeName: 'English',
    shortLabel: 'EN',
    intlLocale: 'en-US',
    documentTitle: 'Meshwari — On-Demand Personal Assistance',
  },
  ar: {
    code: 'ar',
    dir: 'rtl',
    nativeName: 'العربية',
    shortLabel: 'العربية',
    // Standard Arabic with Gregorian calendar and Western Arabic numerals (0-9)
    // for crisp, predictable pricing, ratings, dates, and tracking codes.
    intlLocale: 'ar-EG-u-ca-gregory-nu-latn',
    documentTitle: 'مشواري — مساعدون شخصيون موثّقون عند الطلب',
  },
});

export const SUPPORTED_LANGUAGE_CODES = Object.freeze(Object.keys(SUPPORTED_LANGUAGES));

export const I18N_NAMESPACES = Object.freeze([
  'common',
  'landing',
  'auth',
  'onboarding',
  'dashboard',
  'services',
  'profile',
  'admin',
]);

/**
 * Normalizes any BCP-47 language tag (e.g. 'ar-SY', 'ar-SA', 'en-GB')
 * into a supported Meshwari language code, falling back safely to English.
 */
export function normalizeLanguage(language) {
  if (!language || typeof language !== 'string') {
    return DEFAULT_LANGUAGE;
  }
  const base = language.trim().toLowerCase().split(/[-_]/)[0];
  return SUPPORTED_LANGUAGES[base] ? base : DEFAULT_LANGUAGE;
}

export function getLanguageConfig(language) {
  const code = normalizeLanguage(language);
  return SUPPORTED_LANGUAGES[code];
}

export function getLanguageDirection(language) {
  return getLanguageConfig(language).dir;
}

export function isRtlLanguage(language) {
  return getLanguageDirection(language) === 'rtl';
}

export function getOppositeLanguage(language) {
  return normalizeLanguage(language) === 'ar' ? 'en' : 'ar';
}
