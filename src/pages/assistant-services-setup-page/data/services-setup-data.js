/**
 * Language-independent keys and configuration for Step 4 (Services & skills)
 * of the Meshwari Assistant Onboarding flow.
 *
 * Kept isolated from JSX components per CONTRIBUTING.md Section 9.
 * Replace or hydrate from backend contracts once onboarding endpoints are agreed.
 */

export const ONBOARDING_STEP_META = {
  currentStep: 4,
  totalSteps: 6,
};

export const CATEGORY_SERVICES = [
  {
    id: 'shopping-errands',
    iconKey: 'shopping-bag',
    cardTint: 'default',
  },
  {
    id: 'pickup-dropoff',
    iconKey: 'package',
    cardTint: 'mint',
  },
];

export const ALL_SERVICES = CATEGORY_SERVICES;

export const EXPERIENCE_LEVELS = [
  { value: 'just-starting-out' },
  { value: 'under-1-year' },
  { value: '1-to-3-years' },
  { value: '3-plus-years' },
];

export const HELP_FAQ_IDS = [
  'how-matching-works',
  'change-later',
  'custom-services-optional',
];
