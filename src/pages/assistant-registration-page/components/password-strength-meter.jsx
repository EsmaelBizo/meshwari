import { useTranslation } from 'react-i18next';

const STRENGTH_BAR_COLORS = [
  'bg-[var(--meshwari-border)]',
  'bg-red-500',
  'bg-amber-500',
  'bg-[var(--meshwari-lime)]',
  'bg-[var(--meshwari-teal)]',
];

const STRENGTH_TEXT_COLORS = [
  'text-[var(--meshwari-ink-muted)]',
  'text-[var(--color-error)]',
  'text-[var(--color-warning)]',
  'text-[var(--color-accent-text)]',
  'text-[var(--color-primary-text)]',
];

export function PasswordStrengthMeter({ strength, visible }) {
  const { t } = useTranslation(['onboarding', 'common']);

  if (!visible || !strength.labelKey) {
    return null;
  }

  const activeColor = STRENGTH_BAR_COLORS[strength.score] ?? STRENGTH_BAR_COLORS[0];
  const labelColor = STRENGTH_TEXT_COLORS[strength.score] ?? STRENGTH_TEXT_COLORS[0];

  return (
    <div className="mt-2" aria-live="polite">
      <div className="flex items-center justify-between gap-2">
        <div className="grid flex-1 grid-cols-4 gap-1.5" aria-hidden="true">
          {[1, 2, 3, 4].map((segment) => (
            <span
              key={segment}
              className={[
                'h-1 rounded-full transition-colors duration-200',
                strength.score >= segment
                  ? activeColor
                  : 'bg-[var(--meshwari-border)]/70',
              ].join(' ')}
            />
          ))}
        </div>
        <span className={['text-[11px] font-medium', labelColor].join(' ')}>
          {t(`registration.passwordStrength.${strength.labelKey}`)}
        </span>
      </div>
    </div>
  );
}

export default PasswordStrengthMeter;
