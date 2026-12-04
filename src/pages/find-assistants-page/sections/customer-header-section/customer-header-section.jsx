import { useEffect, useRef, useState } from 'react';
import { Bell, Check, ChevronDown, Menu, User, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import BrandLogo from '../../../../components/shared/brand-logo';
import { ROUTES } from '../../../../constants/route-name';
import { formatNumber } from '../../../../i18n/formatters';
import { DEMO_CUSTOMER, DEMO_NOTIFICATIONS } from '../../data/assistants-data';

const NAV_ITEMS = [
  { id: 'home', labelKey: 'common:nav.home', href: ROUTES.CUSTOMER_DASHBOARD },
  { id: 'services', labelKey: 'common:nav.services', href: '#find-assistants-main', active: true },
  { id: 'bookings', labelKey: 'common:nav.myBookings', href: '#bookings-demo' },
  { id: 'support', labelKey: 'common:nav.support', href: '#support-demo' },
];

/**
 * Page-local customer header matching the Figma design.
 */
export function CustomerHeaderSection({ onDemoNavigate }) {
  const { t, i18n } = useTranslation(['services', 'common']);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [notifications, setNotifications] = useState(DEMO_NOTIFICATIONS);
  const headerRef = useRef(null);

  const unreadCount = notifications.filter((item) => item.unread).length;
  const formattedUnread = formatNumber(unreadCount, { language: i18n.language });

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsMobileMenuOpen(false);
        setIsNotifOpen(false);
        setIsProfileOpen(false);
      }
    };

    const handleClickOutside = (event) => {
      if (headerRef.current && !headerRef.current.contains(event.target)) {
        setIsNotifOpen(false);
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

  const handleNavClick = (event, item) => {
    if (!item.active) {
      event.preventDefault();
      if (onDemoNavigate) {
        onDemoNavigate(
          t('findAssistants.header.demoNavNotice', { label: t(item.labelKey) })
        );
      }
    }
    setIsMobileMenuOpen(false);
  };

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 h-20 border-b border-[var(--color-divider)] bg-[var(--color-surface-glass-scrolled)] backdrop-blur-md lg:h-[92px]"
    >
      <div className="mx-auto flex h-full max-w-[1280px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <BrandLogo href="#find-assistants-main" />

        <nav aria-label={t('findAssistants.header.navLabel')} className="hidden md:flex items-center gap-7 lg:gap-10">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={item.href}
              data-active={item.active ? 'true' : 'false'}
              aria-current={item.active ? 'page' : undefined}
              onClick={(event) => handleNavClick(event, item)}
              className={`meshwari-nav-link rounded text-[15px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] focus-visible:ring-offset-4 ${
                item.active
                  ? 'text-[var(--color-primary-text)] font-semibold'
                  : 'text-[var(--color-text-primary)] hover:text-[var(--color-primary-text)]'
              }`}
            >
              {t(item.labelKey)}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2.5 sm:gap-3.5">
          {/* Notifications trigger + popover */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setIsNotifOpen((prev) => !prev);
                setIsProfileOpen(false);
              }}
              aria-label={
                unreadCount > 0
                  ? t('findAssistants.header.notificationsAriaUnread', {
                      count: formattedUnread,
                    })
                  : t('findAssistants.header.notificationsAria')
              }
              aria-expanded={isNotifOpen}
              className="relative inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--color-divider)] bg-[var(--color-background)] text-[var(--color-text-primary)] transition-colors hover:border-[var(--color-primary-border)]/40 hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-primary-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] focus-visible:ring-offset-2 cursor-pointer"
            >
              <Bell className="h-[18px] w-[18px]" />
              {unreadCount > 0 && (
                <span className="absolute -end-0.5 -top-0.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[var(--color-primary)] px-1 text-[11px] font-bold text-white shadow-sm">
                  {formattedUnread}
                </span>
              )}
            </button>

            {isNotifOpen && (
              <div
                role="dialog"
                aria-label={t('findAssistants.header.recentNotifications')}
                className="absolute end-0 mt-2.5 w-[min(320px,calc(100vw-2rem))] rounded-2xl border border-[var(--color-border)]/80 bg-[var(--color-surface)] p-4 shadow-[var(--shadow-lg)]"
              >
                <div className="mb-3 flex items-center justify-between">
                  <span className="font-display text-sm font-bold text-[var(--color-text-primary)]">
                    {t('findAssistants.header.notifications')}
                  </span>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={handleMarkAllRead}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-primary-text)] hover:underline cursor-pointer"
                    >
                      <Check className="h-3.5 w-3.5" />
                      {t('findAssistants.header.markAllRead')}
                    </button>
                  )}
                </div>
                <ul className="space-y-2.5">
                  {notifications.map((notif) => (
                    <li
                      key={notif.id}
                      className={`rounded-xl border p-3 text-xs transition-colors ${
                        notif.unread
                          ? 'border-[var(--color-primary-border)]/20 bg-[var(--color-primary-soft)]/60'
                          : 'border-[var(--color-divider)] bg-[var(--color-background)]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[var(--color-text-primary)]">
                          {t(`findAssistants.header.demoNotifications.${notif.id}.title`, {
                            defaultValue: notif.title,
                          })}
                        </span>
                        <span className="shrink-0 text-[11px] text-[var(--color-text-subtle)]">
                          {t(`findAssistants.header.demoNotifications.${notif.id}.time`, {
                            defaultValue: notif.time,
                          })}
                        </span>
                      </div>
                      <p className="mt-1 leading-relaxed text-[var(--color-text-secondary)]">
                        {t(`findAssistants.header.demoNotifications.${notif.id}.message`, {
                          defaultValue: notif.message,
                        })}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Customer profile pill + dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setIsProfileOpen((prev) => !prev);
                setIsNotifOpen(false);
              }}
              aria-expanded={isProfileOpen}
              aria-label={t('findAssistants.header.accountMenuAria', {
                name: DEMO_CUSTOMER.name,
              })}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[var(--color-border)]/80 bg-[var(--color-surface)] py-1.5 ps-1.5 pe-3 text-sm font-medium text-[var(--color-text-primary)] transition-colors hover:border-[var(--color-primary-border)]/50 hover:bg-[var(--color-background)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] focus-visible:ring-offset-2 cursor-pointer"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--color-primary-soft)] font-display text-xs font-bold text-[var(--color-primary-text)]">
                {DEMO_CUSTOMER.initials}
              </span>
              <span className="hidden sm:inline">{DEMO_CUSTOMER.name}</span>
              <ChevronDown
                className={`h-4 w-4 text-[var(--color-text-muted)] transition-transform duration-200 ${
                  isProfileOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {isProfileOpen && (
              <div
                role="menu"
                aria-label={t('findAssistants.header.accountOptionsAria')}
                className="absolute end-0 mt-2.5 w-56 rounded-2xl border border-[var(--color-border)]/80 bg-[var(--color-surface)] p-2 shadow-[var(--shadow-lg)]"
              >
                <div className="border-b border-[var(--color-divider)] px-3 py-2.5">
                  <p className="text-sm font-semibold text-[var(--color-text-primary)]">{DEMO_CUSTOMER.name}</p>
                  <p className="msw-ltr-isolate truncate text-xs text-[var(--color-text-muted)]">{DEMO_CUSTOMER.email}</p>
                </div>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setIsProfileOpen(false);
                    if (onDemoNavigate) {
                      onDemoNavigate(t('findAssistants.header.demoProfileNotice'));
                    }
                  }}
                  className="mt-1 flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-start text-sm text-[var(--color-text-primary)] hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-primary-text)] cursor-pointer"
                >
                  <User className="h-4 w-4" />
                  {t('findAssistants.header.profileSettings')}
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
                ? t('findAssistants.header.closeMenu')
                : t('findAssistants.header.openMenu')
            }
            aria-expanded={isMobileMenuOpen}
            aria-controls="customer-mobile-nav"
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-[var(--color-primary-text)] hover:bg-[var(--color-primary-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] md:hidden cursor-pointer"
          >
            {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {isMobileMenuOpen && (
        <div
          id="customer-mobile-nav"
          className="absolute inset-x-4 top-[84px] rounded-2xl border border-[var(--color-border)]/80 bg-[var(--color-surface)] p-3 shadow-[var(--shadow-lg)] md:hidden"
        >
          <nav aria-label={t('findAssistants.header.mobileNavLabel')} className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={item.href}
                aria-current={item.active ? 'page' : undefined}
                onClick={(event) => handleNavClick(event, item)}
                className={`rounded-xl px-4 py-3 text-sm font-medium transition-colors ${
                  item.active
                    ? 'bg-[var(--color-primary-soft)] font-semibold text-[var(--color-primary-text)]'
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

export default CustomerHeaderSection;
