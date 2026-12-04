export function PageHeader({
  eyebrow,
  title,
  subtitle,
  action,
  className = '',
}) {
  return (
    <div
      className={`flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between ${className}`}
    >
      <div className="min-w-0">
        {eyebrow && <p className="msw-eyebrow mb-1">{eyebrow}</p>}
        <h1 className="msw-page-title">{title}</h1>
        {subtitle && (
          <p className="mt-1 max-w-2xl text-sm text-[var(--meshwari-ink-soft)]">
            {subtitle}
          </p>
        )}
      </div>
      {action && <div className="flex shrink-0 items-center gap-2.5">{action}</div>}
    </div>
  );
}

export function SectionHeader({
  eyebrow,
  title,
  subtitle,
  action,
  align = 'left',
  className = '',
}) {
  if (align === 'center') {
    return (
      <div className={`mx-auto max-w-2xl text-center ${className}`}>
        {eyebrow && <p className="msw-eyebrow mb-1.5">{eyebrow}</p>}
        <h2 className="msw-section-title text-2xl sm:text-3xl font-bold leading-[var(--leading-section-title)] tracking-[var(--tracking-display)] text-[var(--meshwari-ink)]">
          {title}
        </h2>
        {subtitle && (
          <p className="mx-auto mt-2.5 max-w-xl text-sm sm:text-[15px] leading-relaxed text-[var(--meshwari-ink-soft)]">
            {subtitle}
          </p>
        )}
      </div>
    );
  }

  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-3 ${className}`}
    >
      <div className="min-w-0">
        {eyebrow && <p className="msw-eyebrow mb-0.5">{eyebrow}</p>}
        <h2 className="msw-section-title">{title}</h2>
        {subtitle && (
          <p className="mt-0.5 text-xs sm:text-sm text-[var(--meshwari-ink-muted)]">
            {subtitle}
          </p>
        )}
      </div>
      {action && <div className="flex shrink-0 items-center gap-2">{action}</div>}
    </div>
  );
}

export default SectionHeader;
