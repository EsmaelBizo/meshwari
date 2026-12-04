import { HelpCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import BrandLogo from './brand-logo';
import LanguageSwitcher from './language-switcher';
import ThemeToggle from './theme-toggle';
import { ROUTES } from '../../constants/route-name';

/**
 * Unified distraction-free header for all 6 Assistant Onboarding steps.
 * Standardizes height (h-16), container width (1200px), language switcher,
 * theme selector, and help trigger styling.
 */
export function OnboardingHeader({
  onOpenHelp,
  onHelpClick,
  homeHref = ROUTES.LANDING,
}) {
  const { t } = useTranslation('common');
  const handleHelp = onOpenHelp || onHelpClick;

  return (
    <header className="sticky top-0 z-40 h-16 border-b border-[var(--color-divider)] bg-[var(--color-surface-glass-scrolled)] backdrop-blur-md">
      <div className="msw-container flex h-full items-center justify-between gap-2 sm:gap-3">
        <BrandLogo to={homeHref} />

        <div className="flex items-center gap-1.5 sm:gap-2.5">
          <LanguageSwitcher size="sm" />
          <ThemeToggle size="sm" />

          {handleHelp && (
            <button
              type="button"
              onClick={handleHelp}
              className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-xl px-2 sm:px-3 py-1.5 text-sm font-medium text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-primary-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-background)]"
            >
              <HelpCircle
                className="h-4 w-4 shrink-0 text-[var(--color-primary-text)]"
                aria-hidden="true"
              />
              <span className="hidden sm:inline">{t('nav.needHelp')}</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}

export default OnboardingHeader;
