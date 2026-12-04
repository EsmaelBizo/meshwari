import { useEffect, useRef, useState } from 'react';
import { Bell, ChevronDown, Menu, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import BrandLogo from '../../../components/shared/brand-logo';
import { formatNumber } from '../../../i18n/formatters';
import {
  CUSTOMER_NAV_ITEMS,
  CUSTOMER_SESSION_PREVIEW,
} from '../data/assistant-profile-data';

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
  user = CUSTOMER_SESSION_PREVIEW,
  navItems = CUSTOMER_NAV_ITEMS,
  onSupportClick,
}) {
  const { t, i18n } = useTranslation(['services', 'common']);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false);
  const [readIds, setReadIds] = useState([]);

  const headerRef = useRef(null);

  const unreadCount = user.notifications.filter(
    (item) => item.unread && !readIds.includes(item.id)
  ).length;
  const formattedUnread = formatNumber(unreadCount, { language: i18n.language });

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsMobileMenuOpen(false);
        setIsNotificationsOpen(false);
        setIsAccountMenuOpen(false);
      }
    };

    const handleClickOutside = (event) => {
      if (headerRef.current && !headerRef.current.contains(event.target)) {
        setIsNotificationsOpen(false);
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

  const handleMarkAllRead = () => {
    setReadIds(user.notifications.map((item) => item.id));
  };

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
          {/* Notifications popover trigger */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setIsNotificationsOpen((prev) => !prev);
                setIsAccountMenuOpen(false);
              }}
              aria-label={
                unreadCount > 0
                  ? t('assistantProfile.topBar.notificationsAriaUnread', {
                      count: formattedUnread,
                    })
                  : t('assistantProfile.topBar.notificationsAria')
              }
              aria-expanded={isNotificationsOpen}
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--color-divider)] bg-[var(--color-background)] text-[var(--color-text-primary)] transition-colors hover:border-[var(--color-primary-border)]/40 hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-primary-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
            >
              <Bell className="h-[18px] w-[18px]" aria-hidden="true" />
              {unreadCount > 0 && (
                <span className="absolute -end-0.5 -top-0.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[var(--color-primary)] px-1 text-[11px] font-bold text-white ring-2 ring-[var(--color-surface)]">
                  {formattedUnread}
                </span>
              )}
            </button>

            {isNotificationsOpen && (
              <div
                role="region"
                aria-label={t('assistantProfile.topBar.recentNotifications')}
                className="absolute end-0 mt-2.5 w-[290px] max-w-[calc(100vw-2rem)] rounded-2xl border border-[var(--color-border)]/80 bg-[var(--color-surface)] p-3 shadow-[var(--shadow-lg)] sm:w-80"
              >
                <div className="mb-2 flex items-center justify-between px-1">
                  <span className="font-display text-sm font-semibold text-[var(--color-text-primary)]">
                    {t('assistantProfile.topBar.notifications')}
                  </span>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={handleMarkAllRead}
                      className="text-xs font-semibold text-[var(--color-primary-text)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] rounded cursor-pointer"
                    >
                      {t('assistantProfile.topBar.markAllRead')}
                    </button>
                  )}
                </div>
                <ul className="divide-y divide-[var(--color-divider)]">
                  {user.notifications.map((item) => {
                    const isUnread = item.unread && !readIds.includes(item.id);
                    return (
                      <li key={item.id} className="py-2.5 px-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-xs font-semibold text-[var(--color-text-primary)]">
                            {t(`assistantProfile.topBar.notificationsList.${item.id}.title`, {
                              defaultValue: item.title,
                            })}
                          </p>
                          <span className="shrink-0 text-[11px] text-[var(--color-text-muted)]">
                            {t(`assistantProfile.topBar.notificationsList.${item.id}.time`, {
                              defaultValue: item.time,
                            })}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs leading-relaxed text-[var(--color-text-secondary)]">
                          {t(`assistantProfile.topBar.notificationsList.${item.id}.description`, {
                            defaultValue: item.description,
                          })}
                        </p>
                        {isUnread && (
                          <span className="mt-1 inline-block text-[10px] font-semibold uppercase tracking-wide text-[var(--color-primary-text)]">
                            {t('assistantProfile.topBar.newBadge')}
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>

          {/* Account pill */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setIsAccountMenuOpen((prev) => !prev);
                setIsNotificationsOpen(false);
              }}
              aria-expanded={isAccountMenuOpen}
              aria-label={t('assistantProfile.topBar.accountMenuAria', {
                name: user.displayName,
              })}
              className="inline-flex h-10 items-center gap-2 rounded-full border border-[var(--color-divider)] bg-[var(--color-background)] ps-1.5 pe-3 text-sm font-medium text-[var(--color-text-primary)] transition-colors hover:border-[var(--color-primary-border)]/40 hover:bg-[var(--color-primary-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--color-primary-soft-hover)] text-xs font-bold text-[var(--color-primary-text)]">
                {user.initials}
              </span>
              <span className="hidden sm:inline">{user.displayName}</span>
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
                    {user.displayName}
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
