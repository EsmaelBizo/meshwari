import { useId } from 'react';

const SIZE_CLASSES = {
  sm: 'min-h-[38px] text-xs px-3 py-1.5',
  md: 'min-h-[42px] text-sm px-3.5 py-2',
};

export function Input({
  id,
  label,
  hint,
  error,
  size = 'md',
  leadingIcon: LeadingIcon,
  trailingSlot,
  className = '',
  containerClassName = '',
  required = false,
  ...rest
}) {
  const autoId = useId();
  const fieldId = id || autoId;
  const errorId = `${fieldId}-error`;
  const hintId = `${fieldId}-hint`;

  const inputClasses = [
    'msw-input',
    SIZE_CLASSES[size] || SIZE_CLASSES.md,
    LeadingIcon ? 'ps-9' : '',
    trailingSlot ? 'pe-10' : '',
    error ? 'msw-input--error' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={`space-y-1.5 ${containerClassName}`}>
      {label && (
        <label
          htmlFor={fieldId}
          className="block text-xs font-semibold text-[var(--meshwari-ink-strong)]"
        >
          {label}
          {required && (
            <span className="ms-0.5 text-[var(--meshwari-error)]" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}

      <div className="relative">
        {LeadingIcon && (
          <LeadingIcon
            className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--meshwari-ink-subtle)]"
            aria-hidden="true"
          />
        )}

        <input
          id={fieldId}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : hint ? hintId : undefined}
          required={required}
          className={inputClasses}
          {...rest}
        />

        {trailingSlot && (
          <div className="absolute end-2.5 top-1/2 -translate-y-1/2">
            {trailingSlot}
          </div>
        )}
      </div>

      {error ? (
        <p id={errorId} role="alert" className="text-xs font-medium text-[var(--meshwari-error)]">
          {error}
        </p>
      ) : hint ? (
        <p id={hintId} className="text-xs text-[var(--meshwari-ink-muted)]">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function Select({
  id,
  label,
  hint,
  error,
  size = 'md',
  className = '',
  containerClassName = '',
  required = false,
  children,
  ...rest
}) {
  const autoId = useId();
  const fieldId = id || autoId;
  const errorId = `${fieldId}-error`;
  const hintId = `${fieldId}-hint`;

  const selectClasses = [
    'msw-input cursor-pointer',
    SIZE_CLASSES[size] || SIZE_CLASSES.md,
    error ? 'msw-input--error' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={`space-y-1.5 ${containerClassName}`}>
      {label && (
        <label
          htmlFor={fieldId}
          className="block text-xs font-semibold text-[var(--meshwari-ink-strong)]"
        >
          {label}
          {required && (
            <span className="ms-0.5 text-[var(--meshwari-error)]" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}

      <select
        id={fieldId}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : hint ? hintId : undefined}
        required={required}
        className={selectClasses}
        {...rest}
      >
        {children}
      </select>

      {error ? (
        <p id={errorId} role="alert" className="text-xs font-medium text-[var(--meshwari-error)]">
          {error}
        </p>
      ) : hint ? (
        <p id={hintId} className="text-xs text-[var(--meshwari-ink-muted)]">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export default Input;
