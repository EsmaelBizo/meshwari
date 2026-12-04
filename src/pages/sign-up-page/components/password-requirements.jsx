import { Check, Circle } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const STRENGTH_META = {
  empty: {
    labelKey: '',
    barClass: 'bg-[var(--color-surface-muted)]',
    textClass: 'text-[var(--color-text-muted)]',
    segments: 0,
  },
  weak: {
    labelKey: 'signup.passwordStrength.weak',
    barClass: 'bg-[var(--color-error)]',
    textClass: 'text-[var(--color-error)]',
    segments: 1,
  },
  fair: {
    labelKey: 'signup.passwordStrength.fair',
    barClass: 'bg-[var(--color-accent)]',
    textClass: 'text-[var(--color-text-secondary)]',
    segments: 2,
  },
  strong: {
    labelKey: 'signup.passwordStrength.strong',
    barClass: 'bg-[var(--color-primary)]',
    textClass: 'text-[var(--color-primary-text)]',
    segments: 3,
  },
};

/**
 * Live password requirements checklist & strength indicator.
 * Uses icons + text labels (never color alone) per WCAG & CONTRIBUTING.md Section 12.
 */
export function PasswordRequirements({ passwordStatus, showLiveChecklist }) {
  const { t } = useTranslation('auth');
  const { results, strength } = passwordStatus;
  const strengthMeta = STRENGTH_META[strength] || STRENGTH_META.empty;

  if (!showLiveChecklist) {
    return (
      <p id="password-requirements" className="mt-2 text-xs leading-relaxed text-[var(--color-text-muted)]">
        {t('signup.passwordHint')}
      </p>
    );
  }

  return (
    <div
      id="password-requirements"
      className="mt-2.5 rounded-lg border border-[var(--color-divider)] bg-[var(--color-background)] p-3"
      aria-live="polite"
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="flex flex-1 items-center gap-1.5" aria-hidden="true">
          {[1, 2, 3].map((segment) => (
            <span
              key={segment}
              className={`h-1.5 flex-1 rounded-full transition-colors duration-200 ${
                segment <= strengthMeta.segments
                  ? strengthMeta.barClass
                  : 'bg-[var(--color-surface-muted)]'
              }`}
            />
          ))}
        </div>
        {strengthMeta.labelKey ? (
          <span className={`text-[11px] font-semibold ${strengthMeta.textClass}`}>
            {t(strengthMeta.labelKey)}
          </span>
        ) : null}
      </div>

      <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
        {results.map((rule) => (
          <li
            key={rule.id}
            className={`flex items-center gap-1.5 text-xs transition-colors ${
              rule.passed ? 'font-medium text-[var(--color-primary-text)]' : 'text-[var(--color-text-muted)]'
            }`}
          >
            {rule.passed ? (
              <Check className="h-3.5 w-3.5 shrink-0 text-[var(--color-primary-text)]" aria-hidden="true" />
            ) : (
              <Circle className="h-3.5 w-3.5 shrink-0 text-[var(--meshwari-ink-subtle)]" aria-hidden="true" />
            )}
            <span>{t(rule.labelKey)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default PasswordRequirements;
