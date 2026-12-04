/**
 * Configuration, validation limits, and static keys for Assistant Personal Info (Step 2 of 6).
 * Kept separate from JSX components per CONTRIBUTING.md Section 5 & 9.
 */

export const CURRENT_STEP_NUMBER = 2;

export const BIO_MIN_LENGTH = 20;
export const BIO_MAX_LENGTH = 280;
export const MIN_ASSISTANT_AGE = 18;
export const MAX_ASSISTANT_AGE = 100;

export const MAX_PHOTO_SIZE_MB = 5;
export const MAX_PHOTO_SIZE_BYTES = MAX_PHOTO_SIZE_MB * 1024 * 1024;
export const ACCEPTED_PHOTO_TYPES = ['image/jpeg', 'image/png'];

export const INITIAL_FORM_VALUES = {
  firstName: '',
  lastName: '',
  dateOfBirth: '',
  currentCity: '',
  shortBio: '',
  profilePhoto: null,
};

export const HELP_FAQ_IDS = ['privacy', 'photo', 'age', 'save'];
