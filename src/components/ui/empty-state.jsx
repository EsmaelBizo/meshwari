export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className = '',
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--meshwari-border)] bg-[var(--meshwari-surface-subtle)] px-5 py-8 text-center ${className}`}
    >
      {Icon && (
        <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--meshwari-mist)] text-[var(--color-primary-text)]">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>
      )}
      <h3 className="font-display text-base font-bold text-[var(--meshwari-ink)]">
        {title}
      </h3>
      {description && (
        <p className="mt-1 max-w-sm text-xs sm:text-sm text-[var(--meshwari-ink-muted)]">
          {description}
        </p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export default EmptyState;
