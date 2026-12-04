import { Link } from 'react-router-dom';
import { Loader2 } from 'lucide-react';

const VARIANT_CLASSES = {
  primary:
    'bg-[var(--color-primary)] text-[var(--color-primary-foreground)] border-transparent shadow-[var(--shadow-brand)] hover:bg-[var(--color-primary-hover)] active:bg-[var(--color-primary-active)]',
  secondary:
    'bg-[var(--color-primary-soft)] text-[var(--color-primary-text)] border-[var(--color-primary-border)]/25 hover:bg-[var(--color-primary-soft-hover)] hover:border-[var(--color-primary-border)]/45',
  lime:
    'bg-[var(--color-accent)] text-[var(--color-accent-foreground)] border-transparent shadow-[0_6px_16px_rgba(164,198,57,0.22)] hover:bg-[var(--color-accent-hover)]',
  outline:
    'bg-[var(--color-surface)] text-[var(--color-primary-text)] border-[var(--color-border)] hover:border-[var(--color-primary-border)] hover:bg-[var(--color-hover-bg)]',
  ghost:
    'bg-transparent text-[var(--color-text-secondary)] border-transparent hover:bg-[var(--color-hover-bg)] hover:text-[var(--color-primary-text)]',
  danger:
    'bg-[var(--color-error)] text-[var(--color-text-inverse)] border-transparent hover:bg-[var(--color-error-hover)]',
  darkGlass:
    'bg-white/10 text-white border-white/25 hover:bg-white hover:text-[#006D67] hover:border-white',
};

const SIZE_CLASSES = {
  xs: 'min-h-[32px] px-3 text-xs rounded-lg gap-1.5',
  sm: 'min-h-[36px] px-4 text-xs sm:text-sm rounded-xl gap-2',
  md: 'min-h-[42px] px-5 text-sm rounded-xl gap-2',
  lg: 'min-h-[46px] px-6 text-[15px] rounded-xl gap-2.5',
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  href,
  to,
  loading = false,
  disabled = false,
  fullWidth = false,
  className = '',
  type = 'button',
  ...rest
}) {
  const isDisabled = disabled || loading;
  const usesSheen = variant === 'primary' || variant === 'lime' || variant === 'darkGlass';

  const classes = [
    usesSheen
      ? 'meshwari-btn-sheen active:scale-[0.985]'
      : 'transition-[transform,background-color,border-color,color,box-shadow] duration-200 active:scale-[0.985]',
    'group inline-flex items-center justify-center border font-semibold tracking-[var(--tracking-button)] cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-background)]',
    isDisabled ? 'opacity-60 pointer-events-none cursor-not-allowed' : '',
    fullWidth ? 'w-full' : '',
    VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary,
    SIZE_CLASSES[size] || SIZE_CLASSES.md,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  if (to && !isDisabled) {
    return (
      <Link to={to} className={classes} {...rest}>
        {children}
      </Link>
    );
  }

  if (href && !isDisabled) {
    return (
      <a href={href} className={classes} {...rest}>
        {children}
      </a>
    );
  }

  return (
    <button type={type} disabled={isDisabled} className={classes} {...rest}>
      {loading && <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />}
      {children}
    </button>
  );
}

export default Button;
