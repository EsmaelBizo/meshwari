import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Bell, ChevronDown, Menu, X } from 'lucide-react';
import BrandLogo from '../../../components/shared/brand-logo';
import { ROUTES } from '../../../constants/route-name';
import { formatCurrency } from '../../../i18n/formatters';
import { CUSTOMER_PROFILE } from '../data/booking-tracking-data';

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
  notifications = [],
  unreadCount = 0,
  onMarkAllRead,
  onOpenSupport,
}) {
  const { t, i18n } = useTranslation(['dashboard', 'common']);
  const language = i18n.resolvedLanguage || i18n.language;
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const notificationsRef = useRef(null);
  const profileRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        notificationsRef.current &&
        !notificationsRef.current.contains(event.target)
      ) {
        setNotificationsOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileMenuOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setNotificationsOpen(false);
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

  const displayName = t('bookingTracking.header.profile.displayName', {
    defaultValue: CUSTOMER_PROFILE.displayName,
  });
  const fullName = t('bookingTracking.header.profile.fullName', {
    defaultValue: CUSTOMER_PROFILE.fullName,
  });
  const roleLabel = t('bookingTracking.header.profile.role', {
    defaultValue: CUSTOMER_PROFILE.role,
  });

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
          {/* Notifications dropdown */}
          <div className="relative" ref={notificationsRef}>
            <button
              type="button"
              onClick={() => {
                setNotificationsOpen((prev) => !prev);
                setProfileMenuOpen(false);
              }}
              aria-label={
                unreadCount > 0
                  ? t('bookingTracking.header.notificationsAriaUnread', {
                      count: unreadCount,
                    })
                  : t('bookingTracking.header.notificationsAria')
              }
              aria-expanded={notificationsOpen}
              aria-haspopup="true"
              className="relative inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--color-divider)] bg-[var(--color-surface)] text-[var(--color-text-primary)] transition-colors hover:border-[var(--color-primary-border)]/40 hover:bg-[var(--color-primary-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] focus-visible:ring-offset-2 cursor-pointer"
            >
              <Bell className="h-[18px] w-[18px]" aria-hidden="true" />
              {unreadCount > 0 && (
                <span className="absolute -end-0.5 -top-0.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[var(--color-primary)] px-1 text-[11px] font-bold text-white shadow-sm">
                  {unreadCount}
                </span>
              )}
            </button>

            {notificationsOpen && (
              <div
                role="region"
                aria-label={t('bookingTracking.header.recentNotificationsAria')}
                className="absolute end-0 mt-2.5 w-[300px] sm:w-[340px] rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3 shadow-[var(--shadow-lg)]"
              >
                <div className="mb-2 flex items-center justify-between px-1">
                  <span className="font-display text-sm font-bold text-[var(--color-text-primary)]">
                    {t('bookingTracking.header.notificationsTitle')}
                  </span>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={onMarkAllRead}
                      className="text-xs font-semibold text-[var(--color-primary-text)] hover:underline cursor-pointer"
                    >
                      {t('bookingTracking.header.markAllRead')}
                    </button>
                  )}
                </div>
                <ul className="space-y-1.5">
                  {notifications.map((item) => (
                    <li
                      key={item.id}
                      className={`rounded-xl px-3 py-2.5 text-start transition-colors ${
                        item.unread ? 'bg-[var(--color-primary-soft)]/80' : 'bg-[var(--color-background)]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-semibold text-[var(--color-text-primary)]">
                          {t(`bookingTracking.header.notifications.${item.id}.title`, {
                            defaultValue: item.title,
                          })}
                        </p>
                        {item.unread && (
                          <span
                            className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[var(--color-primary)]"
                            aria-hidden="true"
                          />
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-[var(--color-text-secondary)]">
                        {t(`bookingTracking.header.notifications.${item.id}.description`, {
                          amount: formatCurrency(60, { language }),
                          defaultValue: item.description,
                        })}
                      </p>
                      <p className="mt-1 text-[11px] text-[var(--color-text-subtle)]">
                        {t(`bookingTracking.header.notifications.${item.id}.time`, {
                          defaultValue: item.time,
                        })}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Profile pill */}
          <div className="relative" ref={profileRef}>
            <button
              type="button"
              onClick={() => {
                setProfileMenuOpen((prev) => !prev);
                setNotificationsOpen(false);
              }}
              aria-expanded={profileMenuOpen}
              aria-haspopup="menu"
              aria-label={t('bookingTracking.header.accountMenuAria', {
                name: displayName,
              })}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] py-1.5 ps-1.5 pe-3 text-sm font-medium text-[var(--color-text-primary)] transition-colors hover:border-[var(--color-primary-border)]/50 hover:bg-[var(--color-background)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] focus-visible:ring-offset-2 cursor-pointer"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--color-primary-soft)] text-xs font-bold text-[var(--color-primary-text)]">
                {CUSTOMER_PROFILE.initials}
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
