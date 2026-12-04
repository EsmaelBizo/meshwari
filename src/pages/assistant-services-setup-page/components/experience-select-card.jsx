import { useTranslation } from 'react-i18next';
import { ChevronDown } from 'lucide-react';

/**
 * Compact Experience selector card matching the SVG layout alongside "Add your services".
 */
export function ExperienceSelectCard({
  experienceLevels,
  value,
  onChange,
}) {
  const { t } = useTranslation(['onboarding', 'common']);

  return (
    <section
      aria-labelledby="experience-card-heading"
      className="flex h-full min-h-[130px] flex-col justify-between rounded-2xl border border-[var(--color-border)]/90 bg-[var(--color-surface)] p-5 sm:p-6 shadow-[var(--shadow-sm)]"
    >
      <div>
        <label
          id="experience-card-heading"
          htmlFor="assistant-experience-level"
          className="block font-display text-[16px] sm:text-[17px] font-bold text-[var(--color-text-primary)]"
        >
          {t('servicesSetup.experience.heading')}
        </label>

        <div className="relative mt-3.5">
          <select
            id="assistant-experience-level"
            name="experienceLevel"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            className="w-full min-h-[46px] appearance-none rounded-xl border border-[var(--color-border)] bg-[var(--color-background-secondary)]/70 py-2.5 ps-4 pe-10 text-sm font-medium text-[var(--color-text-primary)] transition-colors hover:border-[var(--color-primary-border)]/60 focus:border-[var(--color-primary-border)] focus:bg-[var(--color-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--color-focus-ring)]/20 cursor-pointer"
          >
            {experienceLevels.map((option) => (
              <option key={option.value} value={option.value}>
                {t(`servicesSetup.experience.levels.${option.value}.label`)}
              </option>
            ))}
          </select>

          <ChevronDown
            className="pointer-events-none absolute end-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]"
            aria-hidden="true"
          />
        </div>
      </div>
    </section>
  );
}

export default ExperienceSelectCard;
