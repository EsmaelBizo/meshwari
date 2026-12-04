/**
 * Local mock data and static option definitions for AssistantProfileSettings.
 * Isolated from components per CONTRIBUTING.md Section 9 so it can be replaced
 * with TanStack React Query hooks backed by real API functions later.
 */

export const LANGUAGE_OPTIONS = [
  { value: 'en', labelKey: 'assistant.profileDetails.languageOptions.en' },
  { value: 'ar', labelKey: 'assistant.profileDetails.languageOptions.ar' },
  { value: 'bilingual', labelKey: 'assistant.profileDetails.languageOptions.bilingual' },
];

export const AVATAR_THEMES = [
  {
    id: 'mint',
    labelKey: 'assistant.editPhoto.themes.mint',
    bgClass: 'bg-[var(--color-primary-soft-hover)]',
    textClass: 'text-[var(--color-primary-text)]',
    ringClass: 'ring-[var(--color-focus-ring)]/20',
  },
  {
    id: 'teal',
    labelKey: 'assistant.editPhoto.themes.teal',
    bgClass: 'bg-[var(--color-primary)]',
    textClass: 'text-white',
    ringClass: 'ring-[var(--color-focus-ring)]/30',
  },
  {
    id: 'lime',
    labelKey: 'assistant.editPhoto.themes.lime',
    bgClass: 'bg-[var(--color-accent-soft)]',
    textClass: 'text-[var(--color-text-primary)]',
    ringClass: 'ring-[var(--color-accent)]/45',
  },
  {
    id: 'pine',
    labelKey: 'assistant.editPhoto.themes.pine',
    bgClass: 'bg-[var(--color-brand-surface)]',
    textClass: 'text-[var(--color-accent-text)]',
    ringClass: 'ring-[var(--color-border)]',
  },
];

export const WEEKDAYS = [
  { id: 'mon', shortKey: 'common:days.mon', fullKey: 'common:days.monday' },
  { id: 'tue', shortKey: 'common:days.tue', fullKey: 'common:days.tuesday' },
  { id: 'wed', shortKey: 'common:days.wed', fullKey: 'common:days.wednesday' },
  { id: 'thu', shortKey: 'common:days.thu', fullKey: 'common:days.thursday' },
  { id: 'fri', shortKey: 'common:days.fri', fullKey: 'common:days.friday' },
  { id: 'sat', shortKey: 'common:days.sat', fullKey: 'common:days.saturday' },
  { id: 'sun', shortKey: 'common:days.sun', fullKey: 'common:days.sunday' },
];

export const TRAVEL_DISTANCE_OPTIONS = [5, 10, 15, 25, 40];

export const INITIAL_ASSISTANT_PROFILE = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  preferredLanguage: 'en',
  city: '',
  avatarThemeId: 'mint',
  avatarImageUrl: null,
  roleLabelKey: 'assistant.profileDetails.verifiedAssistant',
  memberSince: '2024',
  rating: 4.9,
  ratingCount: 24,
};

export const INITIAL_SERVICE_PREFERENCES = [
  {
    id: 'shopping-assistance',
    titleKey: 'assistant.services.items.shoppingAssistance.title',
    descriptionKey: 'assistant.services.items.shoppingAssistance.description',
    icon: 'shopping-bag',
    enabled: true,
  },
  {
    id: 'pickup-dropoff',
    titleKey: 'assistant.services.items.pickupDropoff.title',
    descriptionKey: 'assistant.services.items.pickupDropoff.description',
    icon: 'package',
    enabled: true,
  },
];

export const INITIAL_WORK_AREA = {
  days: ['mon', 'tue', 'wed', 'thu', 'fri'],
  startTime: '09:00',
  endTime: '18:00',
  maxDistanceKm: 10,
  primaryZone: 'Central District',
};

export const INITIAL_NOTIFICATION_PREFERENCES = [
  {
    id: 'task-offers',
    titleKey: 'assistant.notifications.items.taskOffers.title',
    descriptionKey: 'assistant.notifications.items.taskOffers.description',
    enabled: true,
  },
  {
    id: 'task-status-updates',
    titleKey: 'assistant.notifications.items.taskStatusUpdates.title',
    descriptionKey: 'assistant.notifications.items.taskStatusUpdates.description',
    enabled: true,
  },
  {
    id: 'product-updates',
    titleKey: 'assistant.notifications.items.productUpdates.title',
    descriptionKey: 'assistant.notifications.items.productUpdates.description',
    enabled: false,
  },
];


/**
 * Formats assistant initials safely from first and last name.
 */
export function getInitials(firstName = '', lastName = '') {
  const first = firstName.trim().charAt(0).toUpperCase();
  const last = lastName.trim().charAt(0).toUpperCase();
  return `${first}${last}` || 'AS';
}

/**
 * Formats a concise human-readable summary of work area and availability.
 */
export function formatWorkAreaSummary(workArea, t) {
  if (!workArea) return t('assistant.workArea.summary.notConfigured');
  const activeDays = WEEKDAYS.filter((day) => workArea.days.includes(day.id));
  let dayLabel = t('assistant.workArea.summary.noDaysSelected');
  if (activeDays.length === 7) {
    dayLabel = t('assistant.workArea.summary.everyDay');
  } else if (
    activeDays.length === 5 &&
    ['mon', 'tue', 'wed', 'thu', 'fri'].every((d) => workArea.days.includes(d))
  ) {
    dayLabel = t('assistant.workArea.summary.weekdays');
  } else if (activeDays.length > 0) {
    dayLabel = activeDays.map((d) => t(d.shortKey)).join(', ');
  }

  return t('assistant.workArea.summary.format', {
    days: dayLabel,
    start: workArea.startTime,
    end: workArea.endTime,
    distance: t('assistant.workArea.summary.upToKm', { distance: workArea.maxDistanceKm }),
  });
}
