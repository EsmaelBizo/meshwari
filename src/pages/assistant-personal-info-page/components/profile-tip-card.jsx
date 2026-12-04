import { useTranslation } from 'react-i18next';
import { Lightbulb } from 'lucide-react';

/**
 * Contextual guidance card highlighting what helps assistant applications get approved faster.
 */
export function ProfileTipCard({
  title,
  description,
  className = '',
}) {
  const { t } = useTranslation(['onboarding', 'common']);
  const resolvedTitle = title ?? t('personalInfo.tip.title');
  const resolvedDescription = description ?? t('personalInfo.tip.description');

  return (
    <aside
      aria-label={resolvedTitle}
      className={`rounded-[24px] border border-[var(--color-primary-border)]/12 bg-[var(--color-success-bg)]/85 p-5 sm:p-6 ${className}`}
    >
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--color-primary-active)] text-white shadow-[0_4px_12px_rgba(0,78,74,0.2)]"
        >
          <Lightbulb className="h-4 w-4" />
        </span>
        <h2 className="font-display text-base font-semibold tracking-[-0.01em] text-[var(--color-primary-text)]">
          {resolvedTitle}
        </h2>
      </div>

      <p className="mt-3 text-sm leading-relaxed text-[var(--color-text-secondary)]">
        {resolvedDescription}
      </p>
    </aside>
  );
}

export default ProfileTipCard;
