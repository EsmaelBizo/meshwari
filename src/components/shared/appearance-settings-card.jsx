import { Globe, Palette } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../context/theme-context';
import LanguageSwitcher from './language-switcher';
import ThemeToggle from './theme-toggle';

/**
 * Reusable Appearance & Language preference card for Settings & Profile pages.
 */
export function AppearanceSettingsCard({ className = '' }) {
  const { t } = useTranslation('common');
  const { themeMode, resolvedTheme } = useTheme();
  const description = t(`theme.descriptions.${themeMode}`, {
    defaultValue: t('theme.descriptions.system'),
  });
  const resolvedLabel = resolvedTheme === 'dark' ? t('theme.dark') : t('theme.light');

  return (
    <section
      aria-labelledby="appearance-settings-heading"
      className={`rounded-2xl border border-[var(--color-divider)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-xs)] ${className}`}
    >
      <div className="flex items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary-text)]">
          <Palette className="h-4.5 w-4.5" aria-hidden="true" />
        </div>
        <div className="min-w-0 flex-1">
          <h2
            id="appearance-settings-heading"
            className="font-display text-base font-bold tracking-[-0.015em] text-[var(--color-text-primary)]"
          >
            {t('theme.label')}
          </h2>
          <p className="mt-0.5 text-xs leading-relaxed text-[var(--color-text-muted)]">
            {description}
            {themeMode === 'system' && (
              <span> {t('theme.currentlyUsing', { mode: resolvedLabel })}</span>
            )}
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-divider)] pt-4">
        <span className="text-xs font-semibold text-[var(--color-text-secondary)]">
          {t('theme.modeLabel')}
        </span>
        <ThemeToggle showLabels size="sm" />
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-divider)] pt-4">
        <div className="flex items-center gap-2">
          <Globe className="h-3.5 w-3.5 text-[var(--color-primary-text)]" aria-hidden="true" />
          <span className="text-xs font-semibold text-[var(--color-text-secondary)]">
            {t('language.label')}
          </span>
        </div>
        <LanguageSwitcher variant="segmented" size="sm" />
      </div>
    </section>
  );
}

export default AppearanceSettingsCard;
