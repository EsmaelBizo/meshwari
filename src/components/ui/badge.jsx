import StatusDot from './status-dot';

const INTENT_CLASSES = {
  neutral:
    'bg-[var(--color-surface-muted)] text-[var(--color-text-secondary)] border-[var(--color-divider)]',
  primary:
    'bg-[var(--color-primary-soft)] text-[var(--color-primary-text)] border-[var(--color-primary-border)]/25',
  lime:
    'bg-[var(--color-accent-soft)] text-[var(--color-accent-text)] border-[var(--color-accent)]/40',
  success:
    'bg-[var(--color-success-bg)] text-[var(--color-success)] border-[var(--color-success-border)]',
  warning:
    'bg-[var(--color-warning-bg)] text-[var(--color-warning)] border-[var(--color-warning-border)]',
  error:
    'bg-[var(--color-error-bg)] text-[var(--color-error)] border-[var(--color-error-border)]',
  info:
    'bg-[var(--color-info-bg)] text-[var(--color-info)] border-[var(--color-info-border)]',
  dark:
    'bg-white/12 text-white border-white/20',
};

const SIZE_CLASSES = {
  sm: 'px-2.5 py-0.5 text-[11px] gap-1.5',
  md: 'px-3 py-1 text-xs gap-1.5',
};

export function Badge({
  children,
  intent = 'neutral',
  size = 'md',
  dot = false,
  className = '',
  ...rest
}) {
  const classes = [
    'inline-flex items-center whitespace-nowrap rounded-full border font-semibold leading-none',
    INTENT_CLASSES[intent] || INTENT_CLASSES.neutral,
    SIZE_CLASSES[size] || SIZE_CLASSES.md,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <span className={classes} {...rest}>
      {dot && <StatusDot size="sm" />}
      {children}
    </span>
  );
}

export default Badge;
