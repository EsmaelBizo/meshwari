import {
  formatCurrency as i18nFormatCurrency,
  formatFileSize as i18nFormatFileSize,
} from '../../../i18n/formatters';

/**
 * Feature-local formatting helpers for TaskCompletionExpenses.
 * Delegates to src/i18n/formatters.js so USD currency and file sizes
 * adapt cleanly to English and Arabic locales.
 */
export function formatCurrency(amount, language) {
  return i18nFormatCurrency(amount, { language, currency: 'USD' });
}

export function formatFileSize(bytes, language) {
  return i18nFormatFileSize(bytes, language);
}
