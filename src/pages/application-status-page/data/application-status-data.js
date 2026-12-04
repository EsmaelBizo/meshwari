/**
 * Isolated language-independent mock data for the ApplicationStatusPage interface.
 * Follow CONTRIBUTING.md Section 9: keep mock data separate from components so it
 * can be replaced with a TanStack React Query hook once backend contracts are ready.
 */

export const ONBOARDING_PROGRESS = {
  currentStep: 6,
  totalSteps: 6,
};

export const MOCK_APPLICATION_STATUS = {
  referenceId: 'MSW-APP-2026-4821',
  statusKey: 'in_review',
  submittedChecklistIds: [
    'personal-details',
    'identity-docs',
    'availability',
  ],
};

export const REVIEW_TIMELINE_STEPS = [
  {
    id: 'submitted',
    stepNumber: 1,
    state: 'completed',
    hasDetails: true,
  },
  {
    id: 'identity-review',
    stepNumber: 2,
    state: 'current',
    hasDetails: false,
  },
  {
    id: 'decision',
    stepNumber: 3,
    state: 'upcoming',
    hasDetails: false,
  },
];

export const HELP_FAQ_IDS = [
  'review-duration',
  'missing-docs',
  'after-approval',
];
