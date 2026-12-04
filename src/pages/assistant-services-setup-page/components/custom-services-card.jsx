import { useTranslation } from 'react-i18next';
import { Plus, X } from 'lucide-react';

/**
 * Custom services input card matching the "Add your services" section in the SVG design.
 * Users can type a service (e.g. "Shopping") and press Enter or click Add to append chips.
 */
export function CustomServicesCard({
  value,
  customServices,
  onInputChange,
  onAddService,
  onRemoveService,
}) {
  const { t } = useTranslation(['onboarding', 'common']);

  const handleKeyDown = (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      onAddService();
    }
  };

  return (
    <section
      aria-labelledby="custom-services-card-heading"
      className="flex h-full min-h-[130px] flex-col justify-between rounded-2xl border border-[var(--color-border)]/90 bg-[var(--color-surface)] p-5 sm:p-6 shadow-[var(--shadow-sm)]"
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <label
            id="custom-services-card-heading"
            htmlFor="assistant-custom-services-input"
            className="block font-display text-[16px] sm:text-[17px] font-bold text-[var(--color-text-primary)]"
          >
            {t('servicesSetup.customServices.heading')}
          </label>

          {customServices.length > 0 && (
            <span className="inline-flex items-center rounded-full bg-[var(--color-primary-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--color-primary-text)]">
              {t('servicesSetup.customServices.count', {
                count: customServices.length,
              })}
            </span>
          )}
        </div>

        <div className="mt-3.5 flex min-h-[52px] items-center gap-2 rounded-xl border border-transparent bg-[var(--color-background-secondary)] px-4 py-1.5 transition-colors focus-within:border-[var(--color-primary-border)] focus-within:bg-[var(--color-surface)] focus-within:ring-2 focus-within:ring-[var(--color-focus-ring)]/20">
          <input
            id="assistant-custom-services-input"
            name="customService"
            type="text"
            value={value}
            onChange={(event) => onInputChange(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={t('servicesSetup.customServices.placeholder')}
            aria-label={t('servicesSetup.customServices.inputAria')}
            className="min-w-0 flex-1 bg-transparent py-1.5 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-subtle)] focus:outline-none"
          />

          {value.trim() && (
            <button
              type="button"
              onClick={() => onAddService()}
              className="inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-lg bg-[var(--color-primary)] px-3 py-1 text-xs font-semibold text-white transition-colors hover:bg-[var(--color-primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('servicesSetup.customServices.addButton')}</span>
            </button>
          )}
        </div>

        {customServices.length > 0 && (
          <ul
            aria-label={t('servicesSetup.customServices.heading')}
            className="mt-3 flex flex-wrap gap-2"
          >
            {customServices.map((serviceLabel) => (
              <li
                key={serviceLabel}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-primary-border)]/25 bg-[var(--color-primary-soft)] py-1 ps-3 pe-2 text-xs font-semibold text-[var(--color-primary-text)]"
              >
                <span>{serviceLabel}</span>
                <button
                  type="button"
                  onClick={() => onRemoveService(serviceLabel)}
                  aria-label={t('servicesSetup.customServices.removeAria', {
                    service: serviceLabel,
                  })}
                  className="inline-flex h-4 w-4 items-center justify-center rounded-full text-[var(--color-primary-text)] transition-colors hover:bg-[var(--color-primary)] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
                >
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

export default CustomServicesCard;
