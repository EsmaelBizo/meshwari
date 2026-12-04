const VARIANT_CLASSES = {
  default:
    'bg-[var(--color-surface)] border border-[var(--color-divider)] shadow-[var(--shadow-xs)]',
  subtle:
    'bg-[var(--color-background-secondary)] border border-[var(--color-divider)]',
  elevated:
    'bg-[var(--color-surface-elevated)] border border-[var(--color-border)] shadow-[var(--shadow-md)]',
  interactive:
    'bg-[var(--color-surface)] border border-[var(--color-divider)] shadow-[var(--shadow-xs)] meshwari-card-lift hover:border-[var(--color-primary-border)]/45',
  dark:
    'bg-gradient-to-br from-[var(--color-brand-surface-from)] via-[var(--color-brand-surface-via)] to-[var(--color-brand-surface-to)] text-white border border-white/10 shadow-[var(--shadow-lg)]',
};

const PADDING_CLASSES = {
  none: '',
  sm: 'p-4',
  md: 'p-4 sm:p-5',
  lg: 'p-5 sm:p-6',
};

export function Card({
  as: Component = 'div',
  variant = 'default',
  padding = 'md',
  className = '',
  children,
  ...rest
}) {
  const classes = [
    'rounded-2xl',
    VARIANT_CLASSES[variant] || VARIANT_CLASSES.default,
    PADDING_CLASSES[padding] ?? PADDING_CLASSES.md,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <Component className={classes} {...rest}>
      {children}
    </Component>
  );
}

export default Card;
