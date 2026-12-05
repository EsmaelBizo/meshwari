import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronDown, Menu, X } from 'lucide-react';
import BrandLogo from '../../../components/shared/brand-logo';
import { ROUTES } from '../../../constants/route-name';
import {
  getPersonDisplayName,
  getShortName,
  getUserInitials,
} from '../../../components/auth/auth-navigation';
import { useMyProfile } from '../../../hooks/users/use-my-profile';
import { useAuthStore } from '../../../store/auth-store';

const NAV_ITEMS = [
  { id: 'home', href: ROUTES.CUSTOMER_DASHBOARD, active: false },
  { id: 'services', href: ROUTES.CREATE_REQUEST, active: false },
  { id: 'bookings', href: '#my-bookings', active: true },
  { id: 'support', href: '#task-support', active: false },
];

/**
 * Page-local standalone header matching the Figma customer top bar.
 * Rendered only when BookingTrackingPage receives showHeader={true} (default).
 * Pass showHeader={false} when integrating inside a shared CustomerLayout.
 */
export function BookingTrackingHeader({
  onOpenSupport,
}) {
  const { t } = useTranslation(['dashboard', 'common']);
  const profileQuery = useMyProfile();
  const authUser = useAuthStore((state) => state.user);
  const profile = profileQuery.data || authUser;
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const profileRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileMenuOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setProfileMenuOpen(false);
        setMobileMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const handleNavClick = (event, item) => {
    if (item.id === 'support' && onOpenSupport) {
      event.preventDefault();
      setMobileMenuOpen(false);
      onOpenSupport();
      return;
    }
    if (item.href.startsWith('#')) {
      event.preventDefault();
      setMobileMenuOpen(false);
    }
  };

  const fullName = getPersonDisplayName(
    profile,
    t('common:roles.client', { defaultValue: 'Customer' })
  );
  const displayName = getShortName(fullName);
  const initials = getUserInitials(fullName);
  const roleLabel = t('common:roles.client', { defaultValue: 'Customer' });

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--color-divider)] bg-[var(--color-surface-glass-scrolled)] backdrop-blur-md">
      <div className="mx-auto flex h-[76px] max-w-[1240px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <BrandLogo href={ROUTES.LANDING} />

        {/* Desktop navigation */}
        <nav aria-label={t('bookingTracking.header.navAria')} className="hidden items-center gap-8 md:flex">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={item.href}
              data-active={item.active ? 'true' : 'false'}
              aria-current={item.active ? 'page' : undefined}
              onClick={(event) => handleNavClick(event, item)}
              className={`meshwari-nav-link text-[15px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] focus-visible:ring-offset-2 rounded-md px-1 py-0.5 ${
                item.active
                  ? 'font-semibold text-[var(--color-primary-text)]'
                  : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
              }`}
            >
              {t(`bookingTracking.header.nav.${item.id}`)}
            </a>
          ))}
        </nav>

        {/* End utility controls */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          {/* Profile pill */}
          <div className="relative" ref={profileRef}>
            <button
              type="button"
              onClick={() => setProfileMenuOpen((prev) => !prev)}
              aria-expanded={profileMenuOpen}
              aria-haspopup="menu"
              aria-label={t('bookingTracking.header.accountMenuAria', {
                name: displayName,
              })}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] py-1.5 ps-1.5 pe-3 text-sm font-medium text-[var(--color-text-primary)] transition-colors hover:border-[var(--color-primary-border)]/50 hover:bg-[var(--color-background)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] focus-visible:ring-offset-2 cursor-pointer"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--color-primary-soft)] text-xs font-bold text-[var(--color-primary-text)]">
                {initials}
              </span>
              <span className="hidden sm:inline">{displayName}</span>
              <ChevronDown
                className={`h-4 w-4 text-[var(--color-text-muted)] transition-transform duration-200 ${
                  profileMenuOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {profileMenuOpen && (
              <div
                role="menu"
                className="absolute end-0 mt-2.5 w-52 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-2 shadow-[var(--shadow-lg)]"
              >
                <div className="border-b border-[var(--color-divider)] px-3 py-2">
                  <p className="text-sm font-semibold text-[var(--color-text-primary)]">
                    {fullName}
                  </p>
                  <p className="text-xs text-[var(--color-text-muted)]">
                    {t('bookingTracking.header.accountRole', { role: roleLabel })}
                  </p>
                </div>
                <div className="pt-1.5">
                  <a
                    href={ROUTES.CUSTOMER_DASHBOARD}
                    role="menuitem"
                    className="block rounded-xl px-3 py-2 text-start text-sm text-[var(--color-text-secondary)] hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-primary-text)]"
                  >
                    {t('bookingTracking.header.customerDashboard')}
                  </a>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      onOpenSupport?.();
                    }}
                    className="block w-full rounded-xl px-3 py-2 text-start text-sm text-[var(--color-text-secondary)] hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-primary-text)] cursor-pointer"
                  >
                    {t('bookingTracking.header.contactSupport')}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={
              mobileMenuOpen
                ? t('bookingTracking.header.closeMenuAria')
                : t('bookingTracking.header.openMenuAria')
            }
            aria-expanded={mobileMenuOpen}
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-primary)] transition-colors hover:bg-[var(--color-primary-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] md:hidden cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label={t('bookingTracking.header.mobileNavAria')}
          className="border-t border-[var(--color-divider)] bg-[var(--color-surface)] px-4 py-3 md:hidden"
        >
          <ul className="space-y-1">
            {NAV_ITEMS.map((item) => (
              <li key={item.id}>
                <a
                  href={item.href}
                  aria-current={item.active ? 'page' : undefined}
                  onClick={(event) => handleNavClick(event, item)}
                  className={`block rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                    item.active
                      ? 'bg-[var(--color-primary-soft)] font-semibold text-[var(--color-primary-text)]'
                      : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-background-secondary)] hover:text-[var(--color-text-primary)]'
                  }`}
                >
                  {t(`bookingTracking.header.nav.${item.id}`)}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}

export default BookingTrackingHeader;
