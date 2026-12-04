const SIZE_CLASSES = {
  sm: 'h-1.5 w-1.5',
  md: 'h-2 w-2',
};

const DELAY_CLASSES = {
  0: '',
  1: 'meshwari-status-dot--delay-1',
  2: 'meshwari-status-dot--delay-2',
};

export function StatusDot({ size = 'md', delay = 0, className = '' }) {
  const classes = [
    'meshwari-status-dot',
    SIZE_CLASSES[size] || SIZE_CLASSES.md,
    DELAY_CLASSES[delay] || '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return <span className={classes} aria-hidden="true" />;
}

export default StatusDot;
