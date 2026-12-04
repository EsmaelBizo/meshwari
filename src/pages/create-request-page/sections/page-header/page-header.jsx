import { useEffect, useRef, useState } from 'react';
import {
  Bell,
  CalendarCheck,
  CheckCheck,
  ChevronDown,
  HelpCircle,
  LayoutDashboard,
  MapPin,
  Menu,
  X,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import BrandLogo from '../../../../components/shared/brand-logo';
import StatusDot from '../../../../components/ui/status-dot';
import { ROUTES } from '../../../../constants/route-name';
import { formatCurrency, formatNumber } from '../../../../i18n/formatters';
import { MOCK_CUSTOMER, MOCK_NOTIFICATIONS } from '../../data/create-request-data';

const CUSTOMER_NAV_ITEMS = [
  { id: 'home', labelKey: 'common:nav.home', href: ROUTES.CUSTOMER_DASHBOARD },
  { id: 'services', labelKey: 'common:nav.services', href: ROUTES.CREATE_REQUEST, active: true },
  { id: 'bookings', labelKey: 'common:nav.myBookings', href: '#my-bookings' },
  { id: 'support', labelKey: 'common:nav.support', href: '#support' },
];

export function PageHeader({ onNavigateNotice }) {
  const { t, i18n } = useTranslation(['services', 'common']);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [notifications, setNotifications] = useState(MOCK_NOTIFICATIONS);
  const headerRef = useRef(null);

  const unreadCount = notifications.filter((item) => item.unread).length;
  const formattedUnread = formatNumber(unreadCount, { language: i18n.language });

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsMobileMenuOpen(false);
        setIsNotificationsOpen(false);
        setIsProfileOpen(false);
      }
    };

    const handleClickOutside = (event) => {
      if (headerRef.current && !headerRef.current.contains(event.target)) {
        setIsNotificationsOpen(false);
        setIsProfileOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((item) => ({ ...item, unread: false })));
  };

  const handleMarkSingleRead = (id) => {
    setNotifications((prev) =>
      prev.map((item) => (item.id === id ? { ...item, unread: false } : item))
    );
  };

  const handleNavClick = (event, item) => {
    if (item.active) {
      event.preventDefault();
      setIsMobileMenuOpen(false);
      return;
    }
    if (onNavigateNotice) {
      event.preventDefault();
      onNavigateNotice(
        t('createRequest.header.navDemoNotice', { label: t(item.labelKey) })
      );
    }
    setIsMobileMenuOpen(false);
  };

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 border-b border-[var(--color-divider)] bg-[var(--color-surface-glass-scrolled)] backdrop-blur-md"
    >
      <div className="mx-auto flex h-[76px] md:h-[88px] max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <BrandLogo href={ROUTES.CUSTOMER_DASHBOARD} />

        {/* Desktop navigation */}
        <nav aria-label={t('createRequest.header.navLabel')} className="hidden md:flex items-center gap-8 lg:gap-10">
          {CUSTOMER_NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={item.href}
              onClick={(event) => handleNavClick(event, item)}
              data-active={item.active ? 'true' : 'false'}
              aria-current={item.active ? 'page' : undefined}
              className={`meshwari-nav-link rounded text-[15px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] focus-visible:ring-offset-4 ${
                item.active
                  ? 'text-[var(--color-primary-text)] font-semibold'
                  : 'text-[var(--color-text-secondary)] hover:text-[var(--color-primary-text)]'
              }`}
            >
              {t(item.labelKey)}
            </a>
          ))}
        </nav>

        {/* Trailing utility controls */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          {/* Notifications dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setIsNotificationsOpen((prev) => !prev);
                setIsProfileOpen(false);
              }}
              aria-label={
                unreadCount > 0
                  ? t('createRequest.header.notificationsUnreadAria', {
                      count: formattedUnread,
                    })
                  : t('createRequest.header.notificationsEmptyAria')
              }
              aria-expanded={isNotificationsOpen}
              aria-haspopup="true"
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--meshwari-border-subtle)] bg-[var(--meshwari-surface-subtle)] text-[var(--color-text-primary)] transition-colors hover:border-[var(--color-primary-border)]/40 hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-primary-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] focus-visible:ring-offset-2 cursor-pointer"
            >
              <Bell className="h-[18px] w-[18px]" aria-hidden="true" />
              {unreadCount > 0 && (
                <span className="absolute -end-0.5 -top-0.5 inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[var(--color-primary)] px-1 text-[11px] font-bold leading-none text-white shadow-sm">
                  {formattedUnread}
                </span>
              )}
            </button>

            {isNotificationsOpen && (
              <div
                role="region"
                aria-label={t('createRequest.header.recentNotifications')}
                className="absolute end-0 mt-2.5 w-[min(340px,calc(100vw-2rem))] rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3 shadow-[var(--shadow-lg)]"
              >
                <div className="flex items-center justify-between border-b border-[var(--color-divider)] px-2 pb-2.5">
                  <div className="flex items-center gap-2">
                    <span className="font-display text-sm font-bold text-[var(--color-text-primary)]">
                      {t('createRequest.header.notifications')}
                    </span>
                    {unreadCount > 0 && (
                      <span className="rounded-full bg-[var(--color-primary-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--color-primary-text)]">
                        {t('createRequest.header.newCount', {
                          count: formattedUnread,
                        })}
                      </span>
                    )}
                  </div>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={handleMarkAllRead}
                      className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-xs font-medium text-[var(--color-primary-text)] hover:bg-[var(--color-primary-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
                    >
                      <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      {t('createRequest.header.markAllRead')}
                    </button>
                  )}
                </div>

                <ul className="mt-2 max-h-72 space-y-1 overflow-y-auto">
                  {notifications.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => handleMarkSingleRead(item.id)}
                        className={`w-full rounded-xl px-2.5 py-2.5 text-start transition-colors hover:bg-[var(--color-background-secondary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer ${
                          item.unread ? 'bg-[var(--color-primary-soft)]/60' : 'bg-transparent'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="flex items-center gap-2 text-xs font-semibold text-[var(--color-text-primary)]">
                            {item.unread && <StatusDot size="sm" />}
                            {t(`createRequest.header.notificationsList.${item.id}.title`, {
                              defaultValue: item.title,
                            })}
                          </span>
                          <span className="shrink-0 text-[11px] text-[var(--color-text-muted)]">
                            {t(`createRequest.header.notificationsList.${item.id}.time`, {
                              defaultValue: item.time,
                            })}
                          </span>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-[var(--color-text-secondary)]">
                          {t(`createRequest.header.notificationsList.${item.id}.message`, {
                            amount: item.amount
                              ? formatCurrency(item.amount, { language: i18n.language })
                              : '',
                            defaultValue: item.message,
                          })}
                        </p>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Profile pill dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setIsProfileOpen((prev) => !prev);
                setIsNotificationsOpen(false);
              }}
              aria-expanded={isProfileOpen}
              aria-haspopup="menu"
              aria-label={t('createRequest.header.accountMenuAria', {
                name: MOCK_CUSTOMER.fullName,
              })}
              className="inline-flex h-10 items-center gap-2 rounded-full border border-[var(--meshwari-border-subtle)] bg-[var(--color-surface)] ps-1.5 pe-3 text-sm font-medium text-[var(--color-text-primary)] transition-colors hover:border-[var(--color-primary-border)]/40 hover:bg-[var(--color-background)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] focus-visible:ring-offset-2 cursor-pointer"
            >
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[var(--color-primary-border)]/20 bg-[var(--color-primary-soft)] text-xs font-bold text-[var(--color-primary-text)]">
                {MOCK_CUSTOMER.initials}
              </span>
              <span className="hidden sm:inline text-sm font-medium text-[var(--color-text-primary)]">
                {MOCK_CUSTOMER.name}
              </span>
              <ChevronDown
                className={`h-4 w-4 text-[var(--color-text-muted)] transition-transform duration-200 ${
                  isProfileOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {isProfileOpen && (
              <div
                role="menu"
                aria-label={t('createRequest.header.accountOptionsAria')}
                className="absolute end-0 mt-2.5 w-60 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-2 shadow-[var(--shadow-lg)]"
              >
                <div className="border-b border-[var(--color-divider)] px-3 py-2.5">
                  <p className="font-display text-sm font-bold text-[var(--color-text-primary)]">
                    {MOCK_CUSTOMER.fullName}
                  </p>
                  <p className="msw-ltr-isolate truncate text-xs text-[var(--color-text-muted)]">
                    {MOCK_CUSTOMER.email}
                  </p>
                </div>
                <div className="mt-1.5 flex flex-col gap-0.5">
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setIsProfileOpen(false);
                      onNavigateNotice?.(t('createRequest.header.dashboardNotice'));
                    }}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-start text-sm text-[var(--color-text-primary)] hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-primary-text)] cursor-pointer"
                  >
                    <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                    {t('createRequest.header.customerDashboard')}
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setIsProfileOpen(false);
                      onNavigateNotice?.(t('createRequest.header.bookingsNotice'));
                    }}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-start text-sm text-[var(--color-text-primary)] hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-primary-text)] cursor-pointer"
                  >
                    <CalendarCheck className="h-4 w-4" aria-hidden="true" />
                    {t('createRequest.header.myBookings')}
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setIsProfileOpen(false);
                      onNavigateNotice?.(
                        t('createRequest.header.savedAddressNotice', {
                          address: t('createRequest.shopping.savedAddress', {
                            defaultValue: MOCK_CUSTOMER.savedAddress,
                          }),
                        })
                      );
                    }}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-start text-sm text-[var(--color-text-primary)] hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-primary-text)] cursor-pointer"
                  >
                    <MapPin className="h-4 w-4" aria-hidden="true" />
                    {t('createRequest.header.savedAddresses')}
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setIsProfileOpen(false);
                      onNavigateNotice?.(t('createRequest.header.supportNotice'));
                    }}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-start text-sm text-[var(--color-text-primary)] hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-primary-text)] cursor-pointer"
                  >
                    <HelpCircle className="h-4 w-4" aria-hidden="true" />
                    {t('createRequest.header.helpSupport')}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            aria-label={
              isMobileMenuOpen
                ? t('createRequest.header.closeMenu')
                : t('createRequest.header.openMenu')
            }
            aria-expanded={isMobileMenuOpen}
            aria-controls="create-request-mobile-nav"
            className="inline-flex md:hidden h-10 w-10 items-center justify-center rounded-xl text-[var(--color-primary-text)] hover:bg-[var(--color-primary-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
          >
            {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {isMobileMenuOpen && (
        <div
          id="create-request-mobile-nav"
          className="md:hidden border-t border-[var(--color-divider)] bg-[var(--color-surface)] px-4 py-3 shadow-[var(--shadow-md)]"
        >
          <nav aria-label={t('createRequest.header.mobileNavLabel')} className="flex flex-col gap-1">
            {CUSTOMER_NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={item.href}
                onClick={(event) => handleNavClick(event, item)}
                aria-current={item.active ? 'page' : undefined}
                className={`rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  item.active
                    ? 'bg-[var(--color-primary-soft)] text-[var(--color-primary-text)] font-semibold'
                    : 'text-[var(--color-text-primary)] hover:bg-[var(--color-background-secondary)] hover:text-[var(--color-primary-text)]'
                }`}
              >
                {t(item.labelKey)}
              </a>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}

export default PageHeader;
