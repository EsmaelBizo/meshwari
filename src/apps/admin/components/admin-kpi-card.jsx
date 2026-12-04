import Card from '../../../components/ui/card';
import AnimatedNumber from './animated-number';

const TONE_MAP = {
  teal: {
    iconBg: 'bg-[var(--color-primary-soft)] text-[var(--color-primary-text)]',
    wash: 'bg-[var(--color-primary-soft)]/70',
    dot: 'bg-[var(--color-primary)]',
  },
  lime: {
    iconBg: 'bg-[var(--color-accent-soft)] text-[var(--color-accent-text)]',
    wash: 'bg-[var(--color-accent-soft)]/80',
    dot: 'bg-[var(--color-accent)]',
  },
  info: {
    iconBg: 'bg-[var(--color-info-bg)] text-[var(--color-info)]',
    wash: 'bg-[var(--color-info-bg)]/80',
    dot: 'bg-[var(--color-info)]',
  },
  warning: {
    iconBg: 'bg-[var(--color-warning-bg)] text-[var(--color-warning)]',
    wash: 'bg-[var(--color-warning-bg)]/80',
    dot: 'bg-[var(--color-warning)]',
  },
  purple: {
    iconBg: 'bg-purple-500/10 text-purple-600 dark:text-purple-300',
    wash: 'bg-purple-500/10',
    dot: 'bg-purple-500',
  },
};

export function AdminKpiCard({
  label,
  value,
  delta,
  deltaTone = 'success',
  footer,
  footerDot = false,
  icon: Icon,
  tone = 'teal',
  layout = 'overview',
  showCornerWash = true,
  animateIndex,
  animateValue = false,
}) {
  const styles = TONE_MAP[tone] || TONE_MAP.teal;

  const deltaClasses =
    deltaTone === 'purple'
      ? 'bg-purple-500/10 text-purple-700 dark:text-purple-300'
      : deltaTone === 'info'
        ? 'bg-[var(--color-info-bg)] text-[var(--color-info)]'
        : 'bg-[var(--color-success-bg)] text-[var(--color-success)]';

  const staggerStyle =
    typeof animateIndex === 'number'
      ? { '--msw-stagger-idx': animateIndex }
      : undefined;

  return (
    <Card
      variant="default"
      padding="md"
      style={staggerStyle}
      className={`group relative overflow-hidden msw-admin-card ${
        typeof animateIndex === 'number' ? 'msw-admin-card-enter' : ''
      }`}
    >
      {/* Decorative soft corner wash (scoped via showCornerWash) */}
      {showCornerWash && (
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute -end-6 -top-6 h-24 w-24 rounded-full ${styles.wash}`}
        />
      )}

      <div className="relative flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          {layout === 'operations' && Icon && (
            <div className="mb-3 flex items-center gap-2.5">
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105 ${styles.iconBg}`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="truncate text-xs font-medium text-[var(--color-text-muted)]">
                {label}
              </span>
            </div>
          )}

          {layout !== 'operations' && (
            <p className="truncate text-xs font-medium text-[var(--color-text-muted)]">
              {label}
            </p>
          )}

          <div className="mt-1.5 flex flex-wrap items-baseline gap-2">
            <span className="font-display text-2xl sm:text-[26px] font-bold tracking-tight text-[var(--color-text-primary)] msw-num">
              {animateValue ? <AnimatedNumber value={value} /> : value}
            </span>
            {delta && (
              <span
                className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold msw-num ${deltaClasses}`}
              >
                {delta}
              </span>
            )}
          </div>
        </div>

        {layout !== 'operations' && Icon && (
          <span
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105 group-hover:-translate-y-0.5 ${styles.iconBg}`}
          >
            <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
          </span>
        )}
      </div>

      {footer && (
        <div className="relative mt-3 flex items-center gap-1.5 text-xs text-[var(--color-text-muted)]">
          {footerDot && (
            <span
              aria-hidden="true"
              className={`h-1.5 w-1.5 shrink-0 rounded-full ${styles.dot}`}
            />
          )}
          <span className="truncate">{footer}</span>
        </div>
      )}
    </Card>
  );
}

export default AdminKpiCard;
