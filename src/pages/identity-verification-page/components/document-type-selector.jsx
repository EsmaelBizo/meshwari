import { useTranslation } from 'react-i18next';
import { BookOpen, Car, CreditCard } from 'lucide-react';

const DOC_TYPE_ICONS = {
  national_id: CreditCard,
  drivers_license: Car,
  passport: BookOpen,
};

/**
 * Segmented selector allowing assistants to specify their ID type so the
 * "Back of document" requirement adapts automatically (optional for passports).
 */
export function DocumentTypeSelector({ options, selectedId, onChange }) {
  const { t } = useTranslation(['onboarding', 'common']);

  return (
    <fieldset className="mb-6">
      <legend className="mb-2.5 block text-sm font-medium text-[var(--color-text-primary)]">
        {t('identityVerification.form.documentTypeLegend')}
      </legend>

      <div
        role="radiogroup"
        aria-label={t('identityVerification.form.documentTypeAria')}
        className="grid grid-cols-1 gap-2 rounded-2xl bg-[var(--color-background-secondary)] p-1.5 sm:grid-cols-3"
      >
        {options.map((option) => {
          const isSelected = option.id === selectedId;
          const Icon = DOC_TYPE_ICONS[option.id] || CreditCard;

          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onChange(option.id)}
              className={`flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] focus-visible:ring-offset-1 ${
                isSelected
                  ? 'bg-[var(--color-surface)] text-[var(--color-primary-text)] shadow-[0_2px_10px_rgba(0,60,57,0.08)]'
                  : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-glass)] hover:text-[var(--color-text-primary)]'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">
                {t(`identityVerification.documentTypes.${option.id}.label`)}
              </span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

export default DocumentTypeSelector;
