import { Globe } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { changeAppLanguage } from '../../i18n';
import {
  SUPPORTED_LANGUAGES,
  getOppositeLanguage,
  normalizeLanguage,
} from '../../i18n/language-config';

/**
 * Reusable, accessible one-click LanguageSwitcher component.
 * Displays the target language to switch to (العربية when English is active;
 * English when Arabic is active) without country flags, aligned with Meshwari's
 * design system, Light/Dark themes, and keyboard/screen-reader accessibility.
 */
export function LanguageSwitcher({
  size = 'sm',
  variant = 'pill',
  className = '',
}) {
  const { t, i18n } = useTranslation('common');
  const currentCode = normalizeLanguage(i18n.resolvedLanguage || i18n.language);
  const nextCode = getOppositeLanguage(currentCode);
  const nextConfig = SUPPORTED_LANGUAGES[nextCode];

  const handleToggle = () => {
    changeAppLanguage(nextCode);
  };

  if (variant === 'segmented') {
    return (
      <div
        role="group"
        aria-label={t('language.switcherLabel')}
        className={`inline-flex items-center rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-0.5 ${className}`}
      >
        {Object.values(SUPPORTED_LANGUAGES).map((lang) => {
          const isActive = currentCode === lang.code;
          return (
            <button
              key={lang.code}
              type="button"
              lang={lang.code}
              aria-pressed={isActive}
              onClick={() => changeAppLanguage(lang.code)}
              className={`inline-flex cursor-pointer items-center justify-center rounded-[10px] px-2.5 py-1.5 text-xs font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] focus-visible:ring-offset-1 focus-visible:ring-offset-[var(--color-surface)] ${
                isActive
                  ? 'bg-[var(--color-surface-elevated)] text-[var(--color-primary-text)] shadow-[var(--shadow-xs)] ring-1 ring-[var(--color-border)]'
                  : 'text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]'
              }`}
            >
              {lang.nativeName}
            </button>
          );
        })}
      </div>
    );
  }

  const sizeClasses =
    size === 'md'
      ? 'h-9 px-3 text-xs gap-1.5'
      : 'h-8 px-2.5 text-xs gap-1.5';

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={t('language.switchTo', { language: nextConfig.nativeName })}
      title={t('language.switchTo', { language: nextConfig.nativeName })}
      className={`inline-flex shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] font-semibold text-[var(--color-text-primary)] transition-colors duration-150 hover:border-[var(--color-primary-border)]/50 hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-primary-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] focus-visible:ring-offset-1 focus-visible:ring-offset-[var(--color-background)] ${sizeClasses} ${className}`}
    >
      <Globe className="h-3.5 w-3.5 shrink-0 text-[var(--color-primary-text)]" aria-hidden="true" />
      <span lang={nextConfig.code} className="leading-none">
        {nextConfig.nativeName}
      </span>
    </button>
  );
}

export default LanguageSwitcher;
