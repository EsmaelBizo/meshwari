import { useTranslation } from 'react-i18next';

/**
 * Skill tags displayed beneath the service cards.
 */
export function SkillTagList({
  skills = [],
  selectedServiceId = null,
  onSkillClick,
}) {
  const { t } = useTranslation(['services', 'common']);

  if (!skills.length) return null;

  return (
    <div
      className="mt-4 flex flex-wrap gap-2"
      role="list"
      aria-label={t('assistantProfile.overview.skillsAria')}
    >
      {skills.map((skill) => {
        const isHighlighted = selectedServiceId
          ? skill.serviceId === selectedServiceId
          : skill.featured;

        return (
          <button
            key={skill.id}
            type="button"
            role="listitem"
            onClick={() => onSkillClick?.(skill)}
            className={`min-h-[34px] rounded-xl px-3.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] focus-visible:ring-offset-1 cursor-pointer ${
              isHighlighted
                ? 'bg-[var(--color-primary-soft)] text-[var(--color-primary-text)] ring-1 ring-inset ring-[var(--color-focus-ring)]/20'
                : 'bg-[var(--color-background-secondary)] text-[var(--color-text-secondary)] hover:bg-[var(--color-primary-soft-hover)] hover:text-[var(--color-text-primary)]'
            }`}
          >
            {t(`assistantProfile.mockData.skills.${skill.id}`, {
              defaultValue: skill.label,
            })}
          </button>
        );
      })}
    </div>
  );
}

export default SkillTagList;
