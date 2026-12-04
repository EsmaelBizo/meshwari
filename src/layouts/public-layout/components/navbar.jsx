import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import BrandLogo from '../../../components/shared/brand-logo';
import LanguageSwitcher from '../../../components/shared/language-switcher';
import ThemeToggle from '../../../components/shared/theme-toggle';
import Button from '../../../components/ui/button';
import { LANDING_ANCHORS, LANDING_SECTIONS, ROUTES } from '../../../constants/route-name';
import { useActiveSection } from '../../../hooks/use-active-section';

const NAV_LINKS = [
  { id: LANDING_SECTIONS.SERVICES, labelKey: 'nav.services', href: LANDING_ANCHORS.SERVICES },
  { id: LANDING_SECTIONS.HOW_IT_WORKS, labelKey: 'nav.howItWorks', href: LANDING_ANCHORS.HOW_IT_WORKS },
  { id: LANDING_SECTIONS.TRUST, labelKey: 'nav.trustSafety', href: LANDING_ANCHORS.TRUST },
  { id: LANDING_SECTIONS.RUNNER, labelKey: 'nav.becomeAssistant', href: LANDING_ANCHORS.RUNNER },
];

const OBSERVED_SECTION_IDS = NAV_LINKS.filter((l) => l.href).map((link) => link.id);

export function Navbar({ isScrolled = false }) {
  const { t } = useTranslation('common');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { pathname } = useLocation();
  const isLanding = pathname === ROUTES.LANDING;
  const activeSection = useActiveSection(isLanding ? OBSERVED_SECTION_IDS : []);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsMobileMenuOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const closeMenu = () => setIsMobileMenuOpen(false);

  return (
    <header
      className={`sticky top-0 z-50 h-16 md:h-[68px] border-b transition-all duration-300 backdrop-blur-md ${
        isScrolled
          ? 'bg-[var(--color-surface-glass-scrolled)] border-[var(--color-border)] shadow-[var(--shadow-sm)]'
          : 'bg-[var(--color-surface-glass)] border-[var(--color-divider)]'
      }`}
    >
      <div className="msw-container flex h-full items-center justify-between gap-3 lg:gap-4">
        <BrandLogo to={ROUTES.LANDING} />

        <nav aria-label={t('nav.mainLabel')} className="hidden md:flex items-center gap-5 lg:gap-7">
          {NAV_LINKS.map((item) => {
            const label = t(item.labelKey);
            const isActive = isLanding && activeSection === item.id;
            const linkClass = `meshwari-nav-link whitespace-nowrap text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] focus-visible:ring-offset-4 focus-visible:ring-offset-[var(--color-background)] rounded ${
              isActive
                ? 'text-[var(--color-primary-text)]'
                : 'text-[var(--color-text-primary)] hover:text-[var(--color-primary-text)]'
            }`;

            if (item.to) {
              return (
                <Link key={item.id} to={item.to} className={linkClass}>
                  {label}
                </Link>
              );
            }

            if (!isLanding) {
              return (
                <Link key={item.id} to={`${ROUTES.LANDING}${item.href}`} className={linkClass}>
                  {label}
                </Link>
              );
            }

            return (
              <a
                key={item.id}
                href={item.href}
                data-active={isActive ? 'true' : 'false'}
                className={linkClass}
              >
                {label}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 lg:gap-2.5">
          <LanguageSwitcher size="sm" className="hidden md:inline-flex" />
          <ThemeToggle size="sm" className="hidden md:inline-flex" />

          <Link
            to={ROUTES.LOGIN}
            className="hidden md:inline-block whitespace-nowrap text-sm font-semibold text-[var(--color-text-primary)] transition-colors hover:text-[var(--color-primary-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] focus-visible:ring-offset-4 focus-visible:ring-offset-[var(--color-background)] rounded"
          >
            {t('nav.logIn')}
          </Link>

          <Button
            to={ROUTES.SIGNUP}
            variant="primary"
            size="sm"
            className="hidden md:inline-flex whitespace-nowrap px-4 lg:px-5"
          >
            {t('nav.getStarted')}
          </Button>

          <button
            type="button"
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            aria-label={isMobileMenuOpen ? t('nav.closeMenu') : t('nav.openMenu')}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-site-nav"
            className="inline-flex md:hidden items-center justify-center rounded-lg p-2 text-[var(--color-primary-text)] hover:bg-[var(--color-primary-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)]"
          >
            {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      <div
        id="mobile-site-nav"
        className={`md:hidden absolute inset-x-4 top-[72px] rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-elevated)] p-3 shadow-[var(--shadow-lg)] backdrop-blur-md transition-all duration-200 ${
          isMobileMenuOpen
            ? 'pointer-events-auto translate-y-0 opacity-100'
            : 'pointer-events-none -translate-y-2 opacity-0'
        }`}
      >
        <nav aria-label={t('nav.mobileLabel')} className="flex flex-col gap-1">
          {NAV_LINKS.map((item) => {
            const label = t(item.labelKey);
            const isActive = isLanding && activeSection === item.id;
            const mobileClass = `rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
              isActive
                ? 'bg-[var(--color-primary-soft)] text-[var(--color-primary-text)]'
                : 'text-[var(--color-text-primary)] hover:bg-[var(--color-hover-bg)] hover:text-[var(--color-primary-text)]'
            }`;

            if (item.to) {
              return (
                <Link key={item.id} to={item.to} onClick={closeMenu} className={mobileClass}>
                  {label}
                </Link>
              );
            }

            if (!isLanding) {
              return (
                <Link
                  key={item.id}
                  to={`${ROUTES.LANDING}${item.href}`}
                  onClick={closeMenu}
                  className={mobileClass}
                >
                  {label}
                </Link>
              );
            }

            return (
              <a key={item.id} href={item.href} onClick={closeMenu} className={mobileClass}>
                {label}
              </a>
            );
          })}

          <div className="mt-1.5 flex items-center justify-between gap-2 border-t border-[var(--color-divider)] px-2 pt-2.5">
            <span className="text-xs font-semibold text-[var(--color-text-muted)]">
              {t('language.label')}
            </span>
            <LanguageSwitcher variant="segmented" size="sm" />
          </div>

          <div className="mt-1.5 flex items-center justify-between gap-2 border-t border-[var(--color-divider)] px-2 pt-2.5">
            <span className="text-xs font-semibold text-[var(--color-text-muted)]">
              {t('theme.label')}
            </span>
            <ThemeToggle showLabels size="sm" />
          </div>

          <div className="mt-2 flex items-center gap-2.5 border-t border-[var(--color-divider)] pt-3">
            <Link
              to={ROUTES.LOGIN}
              onClick={closeMenu}
              className="flex-1 rounded-xl border border-[var(--color-border)] py-2 text-center text-sm font-semibold text-[var(--color-text-primary)] hover:border-[var(--color-primary-border)] hover:text-[var(--color-primary-text)]"
            >
              {t('nav.logIn')}
            </Link>
            <Button
              to={ROUTES.SIGNUP}
              onClick={closeMenu}
              variant="primary"
              size="sm"
              className="flex-1"
            >
              {t('nav.getStarted')}
            </Button>
          </div>
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
