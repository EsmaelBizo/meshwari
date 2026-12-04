import { useEffect, useRef, useState } from 'react';
import { Bell, Check, ChevronDown, Menu, User, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import BrandLogo from '../../../components/shared/brand-logo';
import { useReducedMotion } from '../../../hooks/use-reduced-motion';
import { CUSTOMER_NAV_ITEMS, formatCompactName, getInitials } from '../data/profile-support-data';

/**
 * Page-local customer navigation header.
 * Can be hidden via `showHeader={false}` on CustomerProfileSupportPage once
 * the shared CustomerLayout is integrated by the Frontend Lead.
 */
export function CustomerHeader({
  fullName,
  notifications,
  onMarkAllRead,
  onMarkNotificationRead,
  activeNavId = 'support',
  isScrolled = false,
}) {
  const { t } = useTranslation(['profile', 'common']);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [activeNavLabelKey, setActiveNavLabelKey] = useState('');

  const notificationsRef = useRef(null);
  const profileRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();

  const unreadCount = notifications.filter((item) => item.unread).length;
  const initials = getInitials(fullName);
  const customerFallback = t('customer.header.customerFallback');
  const compactName = formatCompactName(fullName, customerFallback);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsMobileMenuOpen(false);
        setIsNotificationsOpen(false);
        setIsProfileMenuOpen(false);
      }
    };

    const handleClickOutside = (event) => {
      if (notificationsRef.current && !notificationsRef.current.contains(event.target)) {
        setIsNotificationsOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setIsProfileMenuOpen(false);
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
    if (item.id === activeNavId) {
      setActiveNavLabelKey('');
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      return;
    }
    setActiveNavLabelKey(item.labelKey);
  };

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-all duration-300 backdrop-blur-md ${
        isScrolled
          ? 'bg-[var(--color-surface-glass-scrolled)] border-[var(--color-border)]/80 shadow-[var(--shadow-md)]'
          : 'bg-[var(--color-surface)] border-[var(--color-divider)]'
      }`}
    >
      <div className="mx-auto flex h-20 md:h-[88px] max-w-[1200px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <BrandLogo href="#top" className="shrink-0" />

        {/* Desktop center navigation */}
        <nav aria-label={t('common:nav.customerNav')} className="hidden md:flex items-center gap-7 lg:gap-10">
          {CUSTOMER_NAV_ITEMS.map((item) => {
            const isActive = item.id === activeNavId;
            return (
              <a
                key={item.id}
                href={item.href}
                onClick={(event) => handleNavClick(event, item)}
                aria-current={isActive ? 'page' : undefined}
                data-active={isActive ? 'true' : 'false'}
                className={`meshwari-nav-link rounded text-[15px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] focus-visible:ring-offset-4 ${
                  isActive ? 'text-[var(--color-primary-text)] font-semibold' : 'text-[var(--color-text-secondary)] hover:text-[var(--color-primary-text)]'
                }`}
              >
                {t(item.labelKey)}
              </a>
            );
          })}
        </nav>

        {/* Utility controls */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Notifications trigger + popover */}
          <div className="relative" ref={notificationsRef}>
            <button
              type="button"
              onClick={() => {
                setIsNotificationsOpen((prev) => !prev);
                setIsProfileMenuOpen(false);
                setIsMobileMenuOpen(false);
              }}
              aria-label={
                unreadCount > 0
                  ? t('customer.header.notificationsUnreadAria', { count: unreadCount })
                  : t('common:notifications.title')
              }
              aria-expanded={isNotificationsOpen}
              aria-haspopup="dialog"
              className="relative inline-flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-background-secondary)] text-[var(--color-text-primary)] transition-colors hover:border-[var(--color-primary-border)]/50 hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-primary-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] focus-visible:ring-offset-2 cursor-pointer"
            >
              <Bell className="h-[18px] w-[18px]" aria-hidden="true" />
              {unreadCount > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute -end-0.5 -top-0.5 inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[var(--color-primary)] px-1 text-[11px] font-semibold leading-none text-white ring-2 ring-[var(--color-surface)]"
                >
                  {unreadCount}
                </span>
              )}
            </button>

            {isNotificationsOpen && (
              <div
                role="dialog"
                aria-label={t('customer.header.recentNotificationsAria')}
                className="absolute end-0 mt-2.5 w-[min(320px,calc(100vw-2rem))] rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3 shadow-[var(--shadow-lg)]"
              >
                <div className="flex items-center justify-between gap-2 border-b border-[var(--color-divider)] px-1 pb-2.5">
                  <span className="font-display text-sm font-semibold text-[var(--color-text-primary)]">
                    {t('common:notifications.title')}
                  </span>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={onMarkAllRead}
                      className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-[var(--color-primary-text)] transition-colors hover:bg-[var(--color-primary-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
                    >
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      {t('common:notifications.markAllRead')}
                    </button>
                  )}
                </div>

                <ul className="mt-2 max-h-64 space-y-1 overflow-y-auto">
                  {notifications.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => onMarkNotificationRead(item.id)}
                        className={`w-full rounded-xl px-2.5 py-2 text-start transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer ${
                          item.unread ? 'bg-[var(--color-primary-soft)]/70 hover:bg-[var(--color-primary-soft)]' : 'hover:bg-[var(--color-background-secondary)]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[var(--color-text-primary)]">
                            {t(item.titleKey)}
                          </span>
                          <span className="text-[11px] text-[var(--color-text-muted)] shrink-0">
                            {t(item.timeKey)}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs leading-relaxed text-[var(--color-text-secondary)]">
                          {t(item.messageKey)}
                        </p>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Profile pill + menu */}
          <div className="relative" ref={profileRef}>
            <button
              type="button"
              onClick={() => {
                setIsProfileMenuOpen((prev) => !prev);
                setIsNotificationsOpen(false);
                setIsMobileMenuOpen(false);
              }}
              aria-expanded={isProfileMenuOpen}
              aria-haspopup="menu"
              aria-label={t('customer.header.accountMenuAria', { name: fullName || customerFallback })}
              className="inline-flex min-h-[40px] sm:min-h-[44px] items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] py-1 ps-1.5 pe-2.5 sm:pe-3.5 text-sm font-medium text-[var(--color-text-primary)] transition-colors hover:border-[var(--color-primary-border)]/50 hover:bg-[var(--color-background-secondary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] focus-visible:ring-offset-2 cursor-pointer"
            >
              <span
                aria-hidden="true"
                className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[var(--color-primary-border)]/20 bg-[var(--color-primary-soft)] font-display text-xs font-bold text-[var(--color-primary-text)]"
              >
                {initials}
              </span>
              <span className="hidden sm:inline max-w-[110px] truncate text-sm font-medium text-[var(--color-text-primary)]">
                {compactName}
              </span>
              <ChevronDown
                className={`h-4 w-4 text-[var(--color-text-muted)] transition-transform duration-200 ${
                  isProfileMenuOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {isProfileMenuOpen && (
              <div
                role="menu"
                className="absolute end-0 mt-2.5 w-52 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-2 shadow-[var(--shadow-lg)]"
              >
                <div className="border-b border-[var(--color-divider)] px-3 py-2">
                  <p className="truncate text-sm font-semibold text-[var(--color-text-primary)]">
                    {fullName || customerFallback}
                  </p>
                  <p className="text-xs text-[var(--color-text-muted)]">
                    {t('common:nav.customerRoleLabel')}
                  </p>
                </div>
                <a
                  href="#personal-information"
                  role="menuitem"
                  onClick={() => setIsProfileMenuOpen(false)}
                  className="mt-1 flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-[var(--color-text-primary)] transition-colors hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-primary-text)]"
                >
                  <User className="h-4 w-4" aria-hidden="true" />
                  {t('customer.personalInfo.title')}
                </a>
                <a
                  href="#contact-support"
                  role="menuitem"
                  onClick={() => setIsProfileMenuOpen(false)}
                  className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-[var(--color-text-primary)] transition-colors hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-primary-text)]"
                >
                  <Bell className="h-4 w-4" aria-hidden="true" />
                  {t('customer.contactSupport.title')}
                </a>
              </div>
            )}
          </div>

          {/* Mobile menu toggle */}
          <button
            type="button"
            onClick={() => {
              setIsMobileMenuOpen((prev) => !prev);
              setIsNotificationsOpen(false);
              setIsProfileMenuOpen(false);
            }}
            aria-label={isMobileMenuOpen ? t('common:nav.closeMenu') : t('common:nav.openMenu')}
            aria-expanded={isMobileMenuOpen}
            aria-controls="customer-mobile-nav"
            className="inline-flex md:hidden h-10 w-10 items-center justify-center rounded-xl text-[var(--color-primary-text)] transition-colors hover:bg-[var(--color-primary-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
          >
            {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Standalone preview notice when clicking unintegrated nav links */}
      {activeNavLabelKey && (
        <div className="border-t border-[var(--color-divider)] bg-[var(--color-primary-soft)]/80 px-4 py-2 text-center text-xs text-[var(--color-text-primary)]">
          <span>{t('customer.header.navNotice', { label: t(activeNavLabelKey) })}</span>
          <button
            type="button"
            onClick={() => setActiveNavLabelKey('')}
            className="ms-2 font-semibold text-[var(--color-primary-text)] underline underline-offset-2 hover:text-[var(--color-primary-text)] cursor-pointer"
          >
            {t('customer.header.dismiss')}
          </button>
        </div>
      )}

      {/* Mobile navigation drawer */}
      <div
        id="customer-mobile-nav"
        className={`md:hidden overflow-hidden border-t border-[var(--color-divider)] bg-[var(--color-surface)] transition-all duration-200 ${
          isMobileMenuOpen ? 'max-h-80 opacity-100' : 'max-h-0 opacity-0 pointer-events-none border-t-0'
        }`}
      >
        <nav aria-label={t('customer.header.mobileNavAria')} className="mx-auto flex max-w-[1200px] flex-col gap-1 px-4 py-3">
          {CUSTOMER_NAV_ITEMS.map((item) => {
            const isActive = item.id === activeNavId;
            return (
              <a
                key={item.id}
                href={item.href}
                onClick={(event) => handleNavClick(event, item)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex min-h-[44px] items-center justify-between rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[var(--color-primary-soft)] text-[var(--color-primary-text)] font-semibold'
                    : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-background-secondary)] hover:text-[var(--color-primary-text)]'
                }`}
              >
                <span>{t(item.labelKey)}</span>
                {isActive && (
                  <span className="rounded-full bg-[var(--color-primary)] px-2 py-0.5 text-[11px] font-medium text-white">
                    {t('customer.header.currentBadge')}
                  </span>
                )}
              </a>
            );
          })}
        </nav>
      </div>
    </header>
  );
}

export default CustomerHeader;
