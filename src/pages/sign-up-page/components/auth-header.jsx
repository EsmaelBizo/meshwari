import BrandLogo from '../../../components/shared/brand-logo';
import LanguageSwitcher from '../../../components/shared/language-switcher';
import ThemeToggle from '../../../components/shared/theme-toggle';
import { ROUTES } from '../../../constants/route-name';

/**
 * Minimal authentication header.
 * Reuses the existing shared BrandLogo, LanguageSwitcher, and ThemeToggle components.
 */
export function AuthHeader() {
  return (
    <header className="w-full px-4 pt-5 pb-2 sm:px-8 sm:pt-7">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4">
        <BrandLogo href={ROUTES.LANDING} />
        <div className="flex items-center gap-2 sm:gap-3">
          <LanguageSwitcher size="sm" />
          <ThemeToggle size="sm" />
        </div>
      </div>
    </header>
  );
}

export default AuthHeader;
