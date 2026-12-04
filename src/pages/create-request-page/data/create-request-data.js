import { formatDate } from '../../../i18n/formatters';

/**
 * Configuration constants and formatting helpers for CreateRequestPage.
 */

export const START_TIME_OPTIONS = [
  '08_00',
  '08_30',
  '09_00',
  '09_30',
  '10_00',
  '10_30',
  '11_00',
  '11_30',
  '12_00',
  '12_30',
  '13_00',
  '13_30',
  '14_00',
  '14_30',
  '15_00',
  '15_30',
  '16_00',
  '16_30',
  '17_00',
  '17_30',
  '18_00',
  '19_00',
  '20_00',
];

export const DURATION_OPTIONS = [
  '30m',
  '1h',
  '1_5h',
  '2h',
  '3h',
  '4h',
  'half_day',
];

export const DURATION_HOURS_MAP = {
  '30m': 1,
  '1h': 1,
  '1_5h': 2,
  '2h': 2,
  '3h': 3,
  '4h': 4,
  half_day: 5,
};

export function durationHoursToOption(hours) {
  const numeric = Number(hours);
  if (!Number.isFinite(numeric) || numeric <= 1) return '1h';
  if (numeric === 2) return '2h';
  if (numeric === 3) return '3h';
  if (numeric === 4) return '4h';
  return 'half_day';
}

export function getDefaultTomorrowIsoDate() {
  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
  const year = tomorrow.getFullYear();
  const month = String(tomorrow.getMonth() + 1).padStart(2, '0');
  const day = String(tomorrow.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function buildScheduledIsoDate(dateStr, timeSlotId) {
  if (!dateStr || !timeSlotId) return null;
  const [hoursStr, minutesStr] = String(timeSlotId).split('_');
  const hours = Number(hoursStr);
  const minutes = Number(minutesStr);
  if (Number.isNaN(hours) || Number.isNaN(minutes)) return null;
  const [year, month, day] = String(dateStr).split('-').map(Number);
  if (!year || !month || !day) return null;
  const dt = new Date(year, month - 1, day, hours, minutes, 0, 0);
  if (Number.isNaN(dt.getTime())) return null;
  return dt;
}

export const SAMPLE_SHOPPING_LIST = [
  '• Milk — 2 cartons (full cream)',
  '• Whole-wheat bread — 1 loaf',
  '• Fresh apples — 6 pieces',
  '• Free-range eggs — 1 dozen',
].join('\n');

export function createInitialFormValues(initialDraft = null) {
  return {
    categoryId: initialDraft?.serviceId ? String(initialDraft.serviceId) : '',
    itemsList: initialDraft?.query ? String(initialDraft.query) : '',
    preferredStore: '',
    pickupAddress: '',
    deliveryAddress: '',
    preferredDate: getDefaultTomorrowIsoDate(),
    preferredStartTime: '10_00',
    estimatedDuration: initialDraft?.durationHours
      ? durationHoursToOption(initialDraft.durationHours)
      : '2h',
    estimatedBudget: '25',
    sendProgressUpdates: true,
    additionalInstructions: '',
  };
}

export const INITIAL_FORM_VALUES = createInitialFormValues();

/**
 * Formats an ISO date string (YYYY-MM-DD) into a locale-aware readable label.
 */
export function formatDisplayDate(isoDate, language, notSelectedLabel = 'Not selected') {
  if (!isoDate) return notSelectedLabel;
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return isoDate;
  const [year, month, day] = parts;
  const date = new Date(year, month - 1, day);
  if (Number.isNaN(date.getTime())) return isoDate;
  return formatDate(date, {
    language,
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * Counts non-empty lines in the task description textarea.
 */
export function countShoppingItems(text) {
  if (!text || !text.trim()) return 0;
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean).length;
}
