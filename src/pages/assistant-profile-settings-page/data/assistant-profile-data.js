/**
 * Static option definitions and empty-state defaults for assistant settings.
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

export const INITIAL_ASSISTANT_PROFILE = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  preferredLanguage: 'en',
  city: '',
  avatarThemeId: 'mint',
  avatarImageUrl: null,
  roleLabelKey: 'common:roles.assistant',
  memberSince: '',
  rating: null,
  ratingCount: 0,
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
  return workArea?.primaryArea?.trim() || t('assistant.workArea.summary.notConfigured');
}
