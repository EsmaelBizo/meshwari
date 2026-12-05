import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Menu, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import BrandLogo from '../../../components/shared/brand-logo';
import {
  getPersonDisplayName,
  getShortName,
  getUserInitials,
} from '../../../components/auth/auth-navigation';
import { useMyProfile } from '../../../hooks/users/use-my-profile';
import { useAuthStore } from '../../../store/auth-store';
import { CUSTOMER_NAV_ITEMS } from '../data/assistant-profile-data';

const NAV_LABEL_KEYS = {
  home: 'common:nav.home',
  services: 'common:nav.services',
  'my-bookings': 'common:nav.myBookings',
  support: 'common:nav.support',
};

/**
 * Isolated page-local customer navigation bar matching the Figma frame.
 */
export function CustomerTopBar({
  navItems = CUSTOMER_NAV_ITEMS,
  onSupportClick,
}) {
  const { t } = useTranslation(['services', 'common']);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false);
  const profileQuery = useMyProfile();
  const authUser = useAuthStore((state) => state.user);
  const profile = profileQuery.data || authUser;
  const headerRef = useRef(null);
  const fullName = getPersonDisplayName(
    profile,
    t('common:roles.client', { defaultValue: 'Customer' })
  );
  const displayName = getShortName(fullName);
  const initials = getUserInitials(fullName);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsMobileMenuOpen(false);
        setIsAccountMenuOpen(false);
      }
    };

    const handleClickOutside = (event) => {
      if (headerRef.current && !headerRef.current.contains(event.target)) {
        setIsAccountMenuOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleNavClick = (event, item) => {
    event.preventDefault();
    setIsMobileMenuOpen(false);
    if (item.id === 'support' && onSupportClick) {
      onSupportClick();
    }
  };

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 h-20 border-b border-[var(--color-divider)] bg-[var(--color-surface-glass-scrolled)] backdrop-blur-md md:h-[88px]"
    >
      <div className="mx-auto flex h-full max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <BrandLogo href="#assistant-profile-top" />

        {/* Desktop navigation */}
        <nav
          aria-label={t('assistantProfile.topBar.navLabel')}
          className="hidden items-center gap-7 md:flex lg:gap-9"
        >
          {navItems.map((item) => (
            <a
              key={item.id}
              href={item.href}
              data-active={item.active ? 'true' : 'false'}
              onClick={(event) => handleNavClick(event, item)}
              className={`meshwari-nav-link rounded text-[15px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] focus-visible:ring-offset-4 ${
                item.active
                  ? 'text-[var(--color-primary-text)]'
                  : 'text-[var(--color-text-secondary)] hover:text-[var(--color-primary-text)]'
              }`}
            >
              {NAV_LABEL_KEYS[item.id] ? t(NAV_LABEL_KEYS[item.id]) : item.label}
            </a>
          ))}
        </nav>

        {/* Trailing controls */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          {/* Account pill */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsAccountMenuOpen((prev) => !prev)}
              aria-expanded={isAccountMenuOpen}
              aria-label={t('assistantProfile.topBar.accountMenuAria', {
                name: displayName,
              })}
              className="inline-flex h-10 items-center gap-2 rounded-full border border-[var(--color-divider)] bg-[var(--color-background)] ps-1.5 pe-3 text-sm font-medium text-[var(--color-text-primary)] transition-colors hover:border-[var(--color-primary-border)]/40 hover:bg-[var(--color-primary-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--color-primary-soft-hover)] text-xs font-bold text-[var(--color-primary-text)]">
                {initials}
              </span>
              <span className="hidden sm:inline">{displayName}</span>
              <ChevronDown
                className={`h-4 w-4 text-[var(--color-text-muted)] transition-transform duration-200 ${
                  isAccountMenuOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {isAccountMenuOpen && (
              <div
                role="menu"
                aria-label={t('assistantProfile.topBar.accountOptionsAria')}
                className="absolute end-0 mt-2.5 w-48 rounded-2xl border border-[var(--color-border)]/80 bg-[var(--color-surface)] p-1.5 shadow-[var(--shadow-lg)]"
              >
                <div className="border-b border-[var(--color-divider)] px-3 py-2">
                  <p className="text-xs font-semibold text-[var(--color-text-primary)]">
                    {fullName}
                  </p>
                  <p className="text-[11px] text-[var(--color-text-muted)]">
                    {t('assistantProfile.topBar.customerAccount')}
                  </p>
                </div>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => setIsAccountMenuOpen(false)}
                  className="mt-1 w-full rounded-xl px-3 py-2 text-start text-xs font-medium text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-primary-text)] cursor-pointer"
                >
                  {t('assistantProfile.topBar.myBookings')}
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => setIsAccountMenuOpen(false)}
                  className="w-full rounded-xl px-3 py-2 text-start text-xs font-medium text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-primary-text)] cursor-pointer"
                >
                  {t('assistantProfile.topBar.savedAssistants')}
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => setIsAccountMenuOpen(false)}
                  className="w-full rounded-xl px-3 py-2 text-start text-xs font-medium text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-primary-text)] cursor-pointer"
                >
                  {t('assistantProfile.topBar.accountSettings')}
                </button>
              </div>
            )}
          </div>

          {/* Mobile menu toggle */}
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            aria-label={
              isMobileMenuOpen
                ? t('assistantProfile.topBar.closeMenu')
                : t('assistantProfile.topBar.openMenu')
            }
            aria-expanded={isMobileMenuOpen}
            aria-controls="customer-mobile-nav"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[var(--color-primary-text)] hover:bg-[var(--color-primary-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] md:hidden cursor-pointer"
          >
            {isMobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {isMobileMenuOpen && (
        <div
          id="customer-mobile-nav"
          className="border-t border-[var(--color-divider)] bg-[var(--color-surface)] px-4 pb-4 pt-2 shadow-[var(--shadow-lg)] md:hidden"
        >
          <nav aria-label={t('assistantProfile.topBar.mobileNavLabel')} className="flex flex-col gap-1">
            {navItems.map((item) => (
              <a
                key={item.id}
                href={item.href}
                onClick={(event) => handleNavClick(event, item)}
                className={`rounded-xl px-4 py-3 text-sm font-medium transition-colors ${
                  item.active
                    ? 'bg-[var(--color-primary-soft)] text-[var(--color-primary-text)]'
                    : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-background-secondary)] hover:text-[var(--color-primary-text)]'
                }`}
              >
                {NAV_LABEL_KEYS[item.id] ? t(NAV_LABEL_KEYS[item.id]) : item.label}
              </a>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}

export default CustomerTopBar;
