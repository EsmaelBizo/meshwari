import { useTranslation } from 'react-i18next';
import { AlertCircle, Search, X } from 'lucide-react';

export function ErrandHeroSection({
  query,
  selectedPresetId,
  presets,
  validationError,
  onQueryChange,
  onClearQuery,
  onSelectPreset,
  onSubmitSearch,
}) {
  const { t } = useTranslation(['dashboard', 'common']);

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmitSearch();
  };

  return (
    <section
      id="customer-home"
      aria-labelledby="customer-hero-heading"
      className="relative px-4 pb-6 pt-6 sm:px-6 sm:pb-8 sm:pt-8 lg:px-8 lg:pb-10 lg:pt-10"
    >
      <div className="mx-auto max-w-[820px] text-center meshwari-rise-in">
        <h1
          id="customer-hero-heading"
          className="msw-display-title text-[32px] font-extrabold leading-[var(--leading-display)] tracking-[var(--tracking-display)] text-[var(--color-text-primary)] sm:text-[44px] lg:text-[56px]"
        >
          {t('customerDashboard.hero.titlePrefix')}
          <span className="msw-display-highlight text-[var(--color-primary-text)]">
            {t('customerDashboard.hero.titleHighlight')}
          </span>
        </h1>

        <p className="mx-auto mt-5 max-w-[600px] text-[15px] leading-relaxed text-[var(--color-text-secondary)] sm:text-base lg:text-[17px]">
          {t('customerDashboard.hero.subtitle')}
        </p>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="mx-auto mt-8 max-w-[740px]"
          role="search"
          aria-label={t('customerDashboard.hero.searchFormAria')}
        >
          <div
            className={`flex items-center gap-2 rounded-full border bg-[var(--color-surface)] p-1.5 ps-4 shadow-[var(--shadow-md)] transition-all sm:p-2 sm:ps-6 ${
              validationError
                ? 'border-[var(--color-error)] ring-2 ring-[var(--color-error)]/30'
                : 'border-[var(--color-border)] focus-within:border-[var(--color-primary-border)] focus-within:ring-4 focus-within:ring-[var(--color-focus-ring)]/12'
            }`}
          >
            <label htmlFor="errand-search-input" className="sr-only">
              {t('customerDashboard.hero.searchInputLabel')}
            </label>
            <input
              id="errand-search-input"
              type="text"
              value={query}
              onChange={(event) => onQueryChange(event.target.value)}
              placeholder={t('customerDashboard.hero.searchPlaceholder')}
              aria-invalid={validationError ? 'true' : 'false'}
              aria-describedby={validationError ? 'errand-search-error' : undefined}
              className="min-h-[44px] w-full min-w-0 bg-transparent text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:outline-none sm:text-[15px]"
            />

            {query.trim().length > 0 && (
              <button
                type="button"
                onClick={onClearQuery}
                aria-label={t('customerDashboard.hero.clearAria')}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-background-secondary)] hover:text-[var(--color-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}

            <button
              type="submit"
              aria-label={t('customerDashboard.hero.submitAria')}
              className="meshwari-btn-sheen inline-flex h-11 min-w-[44px] shrink-0 items-center justify-center gap-2 rounded-full bg-[var(--color-primary)] px-4 text-sm font-semibold text-white shadow-[var(--shadow-brand)] hover:bg-[var(--color-primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] focus-visible:ring-offset-2 sm:h-12 sm:px-6 cursor-pointer"
            >
              <Search className="h-4 w-4 sm:h-[18px] sm:w-[18px]" aria-hidden="true" />
              <span className="hidden sm:inline">{t('customerDashboard.hero.planButton')}</span>
            </button>
          </div>

          {validationError && (
            <p
              id="errand-search-error"
              role="alert"
              className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-error)]"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {validationError}
            </p>
          )}
        </form>

        <div
          className="mt-5 flex flex-wrap items-center justify-center gap-2.5"
          role="group"
          aria-label={t('customerDashboard.hero.presetsGroupAria')}
        >
          {presets.map((preset) => {
            const isSelected = selectedPresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onSelectPreset(preset)}
                aria-pressed={isSelected}
                className={`min-h-[40px] rounded-full border px-4 py-2 text-xs font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] focus-visible:ring-offset-2 sm:text-[13px] cursor-pointer ${
                  isSelected
                    ? 'border-[var(--color-primary-border)] bg-[var(--color-primary-soft)] text-[var(--color-primary-text)] shadow-[0_4px_12px_rgba(0,109,103,0.1)]'
                    : 'border-[var(--meshwari-border-subtle)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:border-[var(--color-primary-border)]/60 hover:bg-[var(--meshwari-surface-subtle)] hover:text-[var(--color-primary-text)]'
                }`}
              >
                {t(`customerDashboard.hero.presets.${preset.id}.label`, {
                  defaultValue: preset.label,
                })}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default ErrandHeroSection;
