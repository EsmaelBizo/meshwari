/**
 * Empty profile defaults and static configuration for the Customer Profile & Support interface.
 */

export const INITIAL_CUSTOMER_PROFILE = {
  fullName: '',
  phoneNumber: '',
};

export const CUSTOMER_NAV_ITEMS = [
  { id: 'home', labelKey: 'common:nav.home', href: '#home' },
  { id: 'services', labelKey: 'common:nav.services', href: '#services' },
  { id: 'bookings', labelKey: 'common:nav.myBookings', href: '#bookings' },
  { id: 'support', labelKey: 'common:nav.support', href: '#support' },
];

export const SUPPORT_TOPICS = [
  { value: 'booking-question', labelKey: 'customer.contactSupport.topics.bookingQuestion' },
  { value: 'account-profile', labelKey: 'customer.contactSupport.topics.accountProfile' },
  { value: 'pricing-billing', labelKey: 'customer.contactSupport.topics.pricingBilling' },
  { value: 'assistant-feedback', labelKey: 'customer.contactSupport.topics.assistantFeedback' },
  { value: 'other', labelKey: 'customer.contactSupport.topics.other' },
];

export const FAQ_ITEMS = [
  {
    id: 'booking-confirmation',
    questionKey: 'customer.faq.items.bookingConfirmation.question',
    answerKey: 'customer.faq.items.bookingConfirmation.answer',
  },
  {
    id: 'combine-tasks',
    questionKey: 'customer.faq.items.combineTasks.question',
    answerKey: 'customer.faq.items.combineTasks.answer',
  },
  {
    id: 'change-booking',
    questionKey: 'customer.faq.items.changeBooking.question',
    answerKey: 'customer.faq.items.changeBooking.answer',
  },
];

/**
 * Derives 1–2 uppercase initials from a full name string.
 */
export function getInitials(fullName) {
  const parts = String(fullName || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

/**
 * Formats a full name as compact header label (e.g., "Sarah Morgan" -> "Sarah M.").
 */
export function formatCompactName(fullName, fallback = 'Customer') {
  const parts = String(fullName || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (parts.length === 0) return fallback;
  if (parts.length === 1) return parts[0];
  return `${parts[0]} ${parts[parts.length - 1][0].toUpperCase()}.`;
}
