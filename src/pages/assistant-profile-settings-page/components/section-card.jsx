/**
 * Page-specific surface card container matching Meshwari's visual identity.
 * Candidate for promotion to src/components/ui/section-card.jsx (see INTEGRATION.md).
 */
export function SectionCard({
  title,
  description,
  icon,
  iconBgClass = 'bg-[var(--color-primary-soft)] text-[var(--color-primary-text)]',
  children,
  className = '',
  headingId,
}) {
  return (
    <section
      aria-labelledby={headingId}
      className={`rounded-2xl border border-[var(--color-border)]/80 bg-[var(--color-surface)] p-5 sm:p-6 lg:p-7 shadow-[var(--shadow-sm)] ${className}`}
    >
      {(title || description || icon) && (
        <div className="mb-5 flex items-start justify-between gap-4">
          <div className="min-w-0">
            {title && (
              <h2
                id={headingId}
                className="font-display text-lg sm:text-[19px] font-semibold tracking-[-0.015em] text-[var(--color-text-primary)]"
              >
                {title}
              </h2>
            )}
            {description && (
              <p className="mt-1 text-sm leading-relaxed text-[var(--color-text-muted)]">
                {description}
              </p>
            )}
          </div>
          {icon && (
            <div
              aria-hidden="true"
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconBgClass}`}
            >
              {icon}
            </div>
          )}
        </div>
      )}
      {children}
    </section>
  );
}

export default SectionCard;
