/**
 * Static configuration and language-independent keys for the Identity Verification step
 * of the Meshwari Assistant Onboarding flow.
 */

export const ONBOARDING_PROGRESS = {
  currentStep: 3,
  totalSteps: 6,
};

export const DOCUMENT_TYPES = [
  {
    id: 'national_id',
    requiresBack: true,
  },
  {
    id: 'drivers_license',
    requiresBack: true,
  },
  {
    id: 'passport',
    requiresBack: false,
  },
];

export const UPLOAD_CONSTRAINTS = {
  acceptedMimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
  acceptAttribute: 'image/jpeg,image/png,image/webp',
  maxFileSizeBytes: 5 * 1024 * 1024,
  maxFileSizeLabel: '5 MB',
};

export const VERIFICATION_GUIDELINES = [
  {
    id: 'basics',
    icon: 'shield-check',
  },
  {
    id: 'privacy',
    icon: 'lock',
  },
];

export const HELP_FAQ_IDS = [
  'accepted-ids',
  'selfie-tips',
  'passport-back',
  'privacy-handling',
];
