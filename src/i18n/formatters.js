import { getLanguageConfig } from './language-config';

/**
 * Reusable locale-aware formatting utilities using standard Intl APIs.
 * Preserves existing USD currency configuration and Gregorian calendar
 * with consistent Western Arabic numerals (0-9) for crisp UI legibility.
 */

function resolveLocale(language) {
  if (language) {
    return getLanguageConfig(language).intlLocale;
  }
  if (typeof document !== 'undefined') {
    const docLang = document.documentElement.getAttribute('lang');
    if (docLang) {
      return getLanguageConfig(docLang).intlLocale;
    }
  }
  return getLanguageConfig('en').intlLocale;
}

export function formatCurrency(amount, { language, currency = 'USD', minimumFractionDigits = 2, maximumFractionDigits = 2 } = {}) {
  const numeric = Number(amount);
  const safeValue = Number.isFinite(numeric) ? numeric : 0;
  try {
    return new Intl.NumberFormat(resolveLocale(language), {
      style: 'currency',
      currency,
      minimumFractionDigits,
      maximumFractionDigits,
    }).format(safeValue);
  } catch {
    return `$${safeValue.toFixed(minimumFractionDigits)}`;
  }
}

/**
 * Converts backend integer cents (e.g. 1000 = $10.00) to currency units.
 */
export function centsToUnits(cents) {
  const numeric = Number(cents);
  return Number.isFinite(numeric) ? numeric / 100 : 0;
}

/**
 * Formats backend integer cents (e.g. 1000 -> "$10.00") using locale-aware USD formatting.
 */
export function formatCents(cents, options = {}) {
  return formatCurrency(centsToUnits(cents), options);
}

export function formatNumber(value, { language, minimumFractionDigits, maximumFractionDigits } = {}) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return '0';
  try {
    return new Intl.NumberFormat(resolveLocale(language), {
      minimumFractionDigits,
      maximumFractionDigits,
    }).format(numeric);
  } catch {
    return String(numeric);
  }
}

export function formatPercent(value, { language, maximumFractionDigits = 0 } = {}) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return '0%';
  try {
    return new Intl.NumberFormat(resolveLocale(language), {
      style: 'percent',
      maximumFractionDigits,
    }).format(numeric > 1 ? numeric / 100 : numeric);
  } catch {
    return `${Math.round(numeric)}%`;
  }
}

export function formatDate(dateInput, { language, dateStyle = 'medium', ...options } = {}) {
  const date = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (Number.isNaN(date.getTime())) return String(dateInput ?? '');
  try {
    const formatOptions = Object.keys(options).length > 0 ? options : { dateStyle };
    return new Intl.DateTimeFormat(resolveLocale(language), {
      calendar: 'gregory',
      ...formatOptions,
    }).format(date);
  } catch {
    return date.toDateString();
  }
}

export function formatTime(dateInput, { language, timeStyle = 'short', ...options } = {}) {
  const date = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (Number.isNaN(date.getTime())) return String(dateInput ?? '');
  try {
    const formatOptions = Object.keys(options).length > 0 ? options : { timeStyle };
    return new Intl.DateTimeFormat(resolveLocale(language), formatOptions).format(date);
  } catch {
    return date.toTimeString().slice(0, 5);
  }
}

export function formatFileSize(bytes, language) {
  const numeric = Number(bytes);
  const isAr = (language || (typeof document !== 'undefined' ? document.documentElement.lang : 'en')) === 'ar';
  const units = isAr
    ? { b: 'بايت', kb: 'ك.ب', mb: 'م.ب' }
    : { b: 'B', kb: 'KB', mb: 'MB' };

  if (!Number.isFinite(numeric) || numeric <= 0) {
    return `0 ${units.kb}`;
  }
  if (numeric < 1024) {
    return `${formatNumber(numeric, { language })} ${units.b}`;
  }
  if (numeric < 1024 * 1024) {
    return `${formatNumber(numeric / 1024, { language, minimumFractionDigits: 1, maximumFractionDigits: 1 })} ${units.kb}`;
  }
  return `${formatNumber(numeric / (1024 * 1024), { language, minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${units.mb}`;
}
