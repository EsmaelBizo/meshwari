import { LANDING_ANCHORS } from '../../../constants/route-name';

export const HERO_STATS = [
  { id: 'flexibleWindows' },
  { id: 'verifiedAssistants' },
  { id: 'photoProof' },
];

export const HERO_PREVIEW_TASK = {
  initialSeconds: 42 * 60 + 18, // 00:42:18 decorative preview timer
  progressPercent: 68,
};

export const SERVICES_LIST = [
  {
    id: 'pickup-dropoff',
    iconName: 'package',
    ctaHref: LANDING_ANCHORS.RUNNER,
    dotDelay: 1,
    featured: false,
  },
  {
    id: 'shopping-errands',
    iconName: 'timer',
    ctaHref: LANDING_ANCHORS.RUNNER,
    dotDelay: 2,
    featured: false,
  },
  {
    id: 'multiple-tasks',
    iconName: 'list',
    ctaHref: LANDING_ANCHORS.RUNNER,
    dotDelay: 0,
    featured: true,
  },
];

export const HOW_IT_WORKS_STEPS = [
  {
    id: 'step-01',
    number: '01',
    iconName: 'clock',
    delay: 1,
  },
  {
    id: 'step-02',
    number: '02',
    iconName: 'userCheck',
    delay: 2,
  },
  {
    id: 'step-03',
    number: '03',
    iconName: 'shield',
    delay: 3,
  },
  {
    id: 'step-04',
    number: '04',
    iconName: 'checkCircle',
    delay: 4,
  },
];

export const TRUST_FEATURES = [
  {
    id: 'verified-assistants',
    iconName: 'clock',
    dark: true,
    row: 1,
    delay: 1,
  },
  {
    id: 'clear-task',
    iconName: 'clipboardCheck',
    dark: false,
    row: 1,
    delay: 2,
  },
  {
    id: 'proof-of-completion',
    iconName: 'award',
    dark: false,
    row: 2,
    delay: 1,
  },
  {
    id: 'clear-booking-status',
    iconName: 'badgeCheck',
    dark: false,
    row: 2,
    delay: 2,
  },
  {
    id: 'support',
    iconName: 'headphones',
    dark: false,
    row: 2,
    delay: 3,
  },
];
