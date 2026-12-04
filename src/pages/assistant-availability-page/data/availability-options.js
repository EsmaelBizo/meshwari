/**
 * Language-independent options and keys for AssistantAvailabilityPage (Step 5 of 6).
 * Kept isolated from UI components per CONTRIBUTING.md Section 5 & Section 9.
 */

export const ONBOARDING_PROGRESS = {
  currentStep: 5,
  totalSteps: 6,
};

export const SUGGESTED_WORK_AREA_IDS = [
  'maadi',
  'zamalek',
  'new-cairo',
  'nasr-city',
  'heliopolis',
  'sheikh-zayed',
  'dokki-mohandessin',
  'october',
  'smouha',
  'stanley',
];

export const TRAVEL_DISTANCE_OPTIONS = [
  { value: '5' },
  { value: '10' },
  { value: '15' },
  { value: '25' },
  { value: '35' },
];

export const WEEKLY_HOURS_OPTIONS = [
  { value: 'up-to-5' },
  { value: '5-10' },
  { value: '10-20' },
  { value: '20-30' },
  { value: '30-plus' },
];

export const WEEK_DAYS = [
  { id: 'mon', fullKey: 'monday' },
  { id: 'tue', fullKey: 'tuesday' },
  { id: 'wed', fullKey: 'wednesday' },
  { id: 'thu', fullKey: 'thursday' },
  { id: 'fri', fullKey: 'friday' },
  { id: 'sat', fullKey: 'saturday' },
  { id: 'sun', fullKey: 'sunday' },
];

export const TIME_BLOCKS = [
  { id: 'morning' },
  { id: 'afternoon' },
  { id: 'evening' },
];

export const AVAILABILITY_PRESETS = [
  {
    id: 'weekdays-daytime',
    slots: [
      'mon:morning',
      'mon:afternoon',
      'tue:morning',
      'tue:afternoon',
      'wed:morning',
      'wed:afternoon',
      'thu:morning',
      'thu:afternoon',
      'fri:morning',
      'fri:afternoon',
    ],
  },
  {
    id: 'evenings',
    slots: [
      'mon:evening',
      'tue:evening',
      'wed:evening',
      'thu:evening',
      'fri:evening',
      'sat:evening',
      'sun:evening',
    ],
  },
  {
    id: 'weekends',
    slots: [
      'fri:morning',
      'fri:afternoon',
      'fri:evening',
      'sat:morning',
      'sat:afternoon',
      'sat:evening',
    ],
  },
];

export const AVAILABILITY_HELP_IDS = [
  'work-area',
  'change-later',
  'must-accept',
];
