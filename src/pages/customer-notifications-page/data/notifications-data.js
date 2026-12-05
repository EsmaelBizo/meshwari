/**
 * Local mock data and configuration for CustomerNotificationsPage.
 * Text fields use i18next keys in `dashboard:customerNotifications.*`.
 */

export const NOTIFICATION_TABS = [
  { id: 'all', labelKey: 'customerNotifications.toolbar.tabs.all' },
  { id: 'unread', labelKey: 'customerNotifications.toolbar.tabs.unread' },
];

export const NOTIFICATION_CATEGORIES = [
  { id: 'all', labelKey: 'customerNotifications.toolbar.categories.all' },
  { id: 'action', labelKey: 'customerNotifications.toolbar.categories.action' },
  { id: 'bookings', labelKey: 'customerNotifications.toolbar.categories.bookings' },
  { id: 'payments', labelKey: 'customerNotifications.toolbar.categories.payments' },
  { id: 'support', labelKey: 'customerNotifications.toolbar.categories.support' },
];

export const NOTIFICATION_GROUP_KEYS = {
  today: 'customerNotifications.groups.today',
  earlier: 'customerNotifications.groups.earlier',
};

/**
 * Semantic visual styles mapped to Meshwari CSS design tokens (Light & Dark compatible).
 */
export const NOTIFICATION_TONES = {
  amber: {
    iconBg: 'bg-[var(--color-warning-bg)]',
    iconColor: 'text-[var(--color-warning)]',
    badgeIntent: 'warning',
  },
  blue: {
    iconBg: 'bg-[var(--color-info-bg)]',
    iconColor: 'text-[var(--color-info)]',
    badgeIntent: 'info',
  },
  green: {
    iconBg: 'bg-[var(--color-success-bg)]',
    iconColor: 'text-[var(--color-success)]',
    badgeIntent: 'success',
  },
  red: {
    iconBg: 'bg-[var(--color-error-bg)]',
    iconColor: 'text-[var(--color-error)]',
    badgeIntent: 'error',
  },
  teal: {
    iconBg: 'bg-[var(--color-primary-soft)]',
    iconColor: 'text-[var(--color-primary-text)]',
    badgeIntent: 'primary',
  },
};

