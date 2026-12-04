import i18n from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { initReactI18next } from 'react-i18next';

import {
  DEFAULT_LANGUAGE,
  FALLBACK_LANGUAGE,
  I18N_NAMESPACES,
  LANGUAGE_STORAGE_KEY,
  SUPPORTED_LANGUAGE_CODES,
  getLanguageConfig,
  normalizeLanguage,
} from './language-config';

import enCommon from './locales/en/common.json';
import enLanding from './locales/en/landing.json';
import enAuth from './locales/en/auth.json';
import enOnboarding from './locales/en/onboarding.json';
import enDashboard from './locales/en/dashboard.json';
import enServices from './locales/en/services.json';
import enProfile from './locales/en/profile.json';
import enAdmin from './locales/en/admin.json';

import arCommon from './locales/ar/common.json';
import arLanding from './locales/ar/landing.json';
import arAuth from './locales/ar/auth.json';
import arOnboarding from './locales/ar/onboarding.json';
import arDashboard from './locales/ar/dashboard.json';
import arServices from './locales/ar/services.json';
import arProfile from './locales/ar/profile.json';
import arAdmin from './locales/ar/admin.json';

const resources = {
  en: {
    common: enCommon,
    landing: enLanding,
    auth: enAuth,
    onboarding: enOnboarding,
    dashboard: enDashboard,
    services: enServices,
    profile: enProfile,
    admin: enAdmin,
  },
  ar: {
    common: arCommon,
    landing: arLanding,
    auth: arAuth,
    onboarding: arOnboarding,
    dashboard: arDashboard,
    services: arServices,
    profile: arProfile,
    admin: arAdmin,
  },
};

/**
 * Centralized synchronization of HTML lang, dir, data-lang, and document.title.
 * Never mutates theme attributes (data-theme, .dark, colorScheme) so theme
 * and language state remain completely independent.
 */
export function applyLanguageToDocument(language) {
  if (typeof document === 'undefined') return;
  const config = getLanguageConfig(language);
  const root = document.documentElement;

  root.setAttribute('lang', config.code);
  root.setAttribute('dir', config.dir);
  root.setAttribute('data-lang', config.code);

  if (config.documentTitle) {
    document.title = config.documentTitle;
  }
}

/**
 * Changes the active application language cleanly, updating i18next,
 * persisting to localStorage, and synchronizing document direction.
 */
export function changeAppLanguage(language) {
  const normalized = normalizeLanguage(language);
  applyLanguageToDocument(normalized);
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, normalized);
    }
  } catch {
    // Ignore private browsing / storage quota restrictions
  }
  return i18n.changeLanguage(normalized);
}

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    supportedLngs: [...SUPPORTED_LANGUAGE_CODES],
    nonExplicitSupportedLngs: true,
    load: 'languageOnly',
    fallbackLng: FALLBACK_LANGUAGE,
    defaultNS: 'common',
    ns: [...I18N_NAMESPACES],
    detection: {
      order: ['localStorage', 'navigator'],
      lookupLocalStorage: LANGUAGE_STORAGE_KEY,
      caches: ['localStorage'],
      convertDetectedLanguage: (lng) => normalizeLanguage(lng),
    },
    interpolation: {
      escapeValue: false,
    },
    react: {
      useSuspense: false,
    },
  });

// Ensure document lang/dir match the resolved initial language immediately
applyLanguageToDocument(i18n.resolvedLanguage || i18n.language || DEFAULT_LANGUAGE);

// Synchronize document attributes whenever i18next changes language
i18n.on('languageChanged', (lng) => {
  applyLanguageToDocument(lng);
});

// Keep language synchronized across open browser tabs
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key !== LANGUAGE_STORAGE_KEY) return;
    const nextLang = normalizeLanguage(event.newValue);
    if (normalizeLanguage(i18n.resolvedLanguage || i18n.language) !== nextLang) {
      i18n.changeLanguage(nextLang);
    }
  });
}

export default i18n;
