export const SERVICE_OPTIONS = [
  { id: 'shopping', label: 'Shopping assistance' },
  { id: 'pickup', label: 'Pickup & drop-off' },
  { id: 'errands', label: 'Everyday errands' },
];

export const WORK_AREAS = [
  'all',
  'downtown',
  'north_park',
  'riverside',
  'westside',
  'midtown',
];

export const RATING_OPTIONS = [
  { value: 0, id: 'any', label: 'Any rating' },
  { value: 4.0, id: '4_0', label: '4.0 and above' },
  { value: 4.5, id: '4_5', label: '4.5 and above' },
];

export const SORT_OPTIONS = [
  { value: 'recommended', label: 'Recommended' },
  { value: 'rating_desc', label: 'Highest rated' },
  { value: 'fee_asc', label: 'Lowest starting fee' },
  { value: 'jobs_desc', label: 'Most completed jobs' },
];

export const QUICK_FILTERS = [
  { id: 'all', label: 'All assistants' },
  { id: 'available_today', label: 'Available today', hasStatusDot: true },
  { id: 'top_rated', label: 'Top rated' },
  { id: 'verified', label: 'Verified assistants' },
];

export const PRICE_BOUNDS = {
  min: 0,
  max: 100,
  defaultMax: 60,
  step: 5,
  ticks: [0, 25, 50, 75, 100],
};

export const PAGE_SIZE = 6;