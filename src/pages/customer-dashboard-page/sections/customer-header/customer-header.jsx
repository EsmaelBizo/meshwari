import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { MapPin, Menu, X } from 'lucide-react';
import BrandLogo from '../../../../components/shared/brand-logo';
import { CUSTOMER_NAV_ITEMS } from '../../data/customer-dashboard-data';
import NotificationsMenu from './components/notifications-menu';
import UserProfileMenu from './components/user-profile-menu';

export function CustomerHeader({
  profile,
  notifications,
  activeNavId,
  isScrolled = false,
  onSelectNav,
  onMarkAllNotificationsRead,
  onMarkNotificationRead,
}) {
  const { t } = useTranslation(['dashboard', 'common']);
  const [openMenu, setOpenMenu] = useState(null); // 'notifications' | 'profile' | 'mobile' | null

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpenMenu(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const toggleMenu = (name) => {
    setOpenMenu((prev) => (prev === name ? null : name));
  };

  const handleNavClick = (item) => {
    onSelectNav(item.id);
    setOpenMenu(null);
  };

  const fullName = t('customerDashboard.header.profile.fullName', {
    defaultValue: profile.fullName,
  });
  const neighborhood = t('customerDashboard.header.profile.neighborhood', {
    defaultValue: profile.neighborhood,
  });

  return (
    <header
      className={`sticky top-0 z-50 h-20 md:h-[88px] border-b transition-all duration-300 backdrop-blur-md ${
        isScrolled
          ? 'bg-[var(--color-surface-glass-scrolled)] border-[var(--color-border)]/80 shadow-[var(--shadow-md)]'
          : 'bg-[var(--color-surface-glass-scrolled)] border-[var(--color-divider)]'
      }`}
    >
      <div className="mx-auto flex h-full max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-8">
        <BrandLogo href="#customer-home" />

        <nav
          aria-label={t('customerDashboard.header.navAria')}
          className="hidden md:flex items-center gap-8 lg:gap-10"
        >
          {CUSTOMER_NAV_ITEMS.map((item) => {
            const isActive = activeNavId === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                onClick={() => handleNavClick(item)}
                data-active={isActive ? 'true' : 'false'}
                className={`meshwari-nav-link text-[15px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] focus-visible:ring-offset-4 rounded ${
                  isActive
                    ? 'text-[var(--color-primary-text)] font-semibold'
                    : 'text-[var(--color-text-secondary)] hover:text-[var(--color-primary-text)]'
                }`}
              >
                {t(`customerDashboard.header.nav.${item.id}`, {
                  defaultValue: item.label,
                })}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5 sm:gap-3">
          <NotificationsMenu
            notifications={notifications}
            isOpen={openMenu === 'notifications'}
            onToggle={() => toggleMenu('notifications')}
            onClose={() => setOpenMenu(null)}
            onMarkAllRead={onMarkAllNotificationsRead}
            onMarkRead={onMarkNotificationRead}
          />

          <div className="hidden sm:block">
            <UserProfileMenu
              profile={profile}
              isOpen={openMenu === 'profile'}
              onToggle={() => toggleMenu('profile')}
              onClose={() => setOpenMenu(null)}
              onNavigateSection={onSelectNav}
            />
          </div>

          <button
            type="button"
            onClick={() => toggleMenu('mobile')}
            aria-label={
              openMenu === 'mobile'
                ? t('customerDashboard.header.closeMenuAria')
                : t('customerDashboard.header.openMenuAria')
            }
            aria-expanded={openMenu === 'mobile'}
            aria-controls="customer-mobile-nav"
            className="inline-flex h-11 w-11 md:hidden items-center justify-center rounded-xl border border-[var(--color-border)]/80 bg-[var(--color-surface)] text-[var(--color-primary-text)] transition-colors hover:bg-[var(--color-primary-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
          >
            {openMenu === 'mobile' ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      <div
        id="customer-mobile-nav"
        className={`md:hidden absolute inset-x-3 top-[84px] rounded-2xl border border-[var(--color-border)]/80 bg-[var(--color-surface-glass-scrolled)] p-3.5 shadow-[var(--shadow-lg)] backdrop-blur-md transition-all duration-200 ${
          openMenu === 'mobile'
            ? 'pointer-events-auto translate-y-0 opacity-100'
            : 'pointer-events-none -translate-y-2 opacity-0'
        }`}
      >
        <div className="flex items-center gap-3 rounded-xl bg-[var(--color-background-secondary)] px-3.5 py-3 sm:hidden">
          <span
            aria-hidden="true"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--color-success-bg)] text-xs font-bold text-[var(--color-primary-text)]"
          >
            {profile.initials}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate font-display text-sm font-bold text-[var(--color-text-primary)]">
              {fullName}
            </p>
            <p className="flex items-center gap-1 truncate text-xs text-[var(--color-text-muted)]">
              <MapPin className="h-3 w-3 shrink-0 text-[var(--color-primary-text)]" aria-hidden="true" />
              {neighborhood}
            </p>
          </div>
        </div>

        <nav
          aria-label={t('customerDashboard.header.mobileNavAria')}
          className="mt-2 flex flex-col gap-1 sm:mt-0"
        >
          {CUSTOMER_NAV_ITEMS.map((item) => {
            const isActive = activeNavId === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                onClick={() => handleNavClick(item)}
                className={`min-h-[44px] flex items-center rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[var(--color-primary-soft)] font-semibold text-[var(--color-primary-text)]'
                    : 'text-[var(--color-text-primary)] hover:bg-[var(--color-background-secondary)] hover:text-[var(--color-primary-text)]'
                }`}
              >
                {t(`customerDashboard.header.nav.${item.id}`, {
                  defaultValue: item.label,
                })}
              </a>
            );
          })}
        </nav>
      </div>
    </header>
  );
}

export default CustomerHeader;
