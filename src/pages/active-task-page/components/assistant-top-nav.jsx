import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Bell, CheckCheck, ChevronDown, Menu, User, X } from 'lucide-react';
import BrandLogo from '../../../components/shared/brand-logo';

/**
 * Page-local Assistant top navigation bar.
 *
 * Ownership note (CONTRIBUTING.md Section 5):
 * AssistantLayout does not yet exist in src/layouts/. This header is kept
 * strictly local to active-task-page/ and reuses the shared BrandLogo component.
 * It can be promoted to src/layouts/assistant-layout/ by the Frontend Lead later.
 */
export function AssistantTopNav({
  navItems = [],
  activeNavId = 'active-tasks',
  onSelectNav,
  notifications = [],
  onMarkAllNotificationsRead,
  profile,
}) {
  const { t } = useTranslation(['dashboard', 'common']);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const navContainerRef = useRef(null);
  const unreadCount = notifications.filter((item) => item.unread).length;

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsMobileMenuOpen(false);
        setIsNotificationsOpen(false);
        setIsProfileOpen(false);
      }
    };

    const handleClickOutside = (event) => {
      if (navContainerRef.current && !navContainerRef.current.contains(event.target)) {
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

  const handleNavClick = (event, item) => {
    event.preventDefault();
    onSelectNav?.(item.id);
    setIsMobileMenuOpen(false);
  };

  const toggleNotifications = () => {
    setIsNotificationsOpen((prev) => !prev);
    setIsProfileOpen(false);
    setIsMobileMenuOpen(false);
  };

  const toggleProfile = () => {
    setIsProfileOpen((prev) => !prev);
    setIsNotificationsOpen(false);
    setIsMobileMenuOpen(false);
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen((prev) => !prev);
    setIsNotificationsOpen(false);
    setIsProfileOpen(false);
  };

  const profileName = t('activeTask.nav.profile.name', {
    defaultValue: profile.name,
  });
  const profileRole = t('activeTask.nav.profile.role', {
    defaultValue: profile.role,
  });

  return (
    <header
      ref={navContainerRef}
      className="sticky top-0 z-40 border-b border-[var(--color-divider)] bg-[var(--color-surface-glass-scrolled)] backdrop-blur-md"
    >
      <div className="mx-auto flex h-16 sm:h-20 lg:h-[88px] max-w-[1280px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
        {/* Start: Shared BrandLogo */}
        <BrandLogo href="#active-tasks" className="shrink-0" />

        {/* Center: Desktop Navigation */}
        <nav aria-label={t('activeTask.nav.navAria')} className="hidden lg:flex items-center gap-8 xl:gap-10">
          {navItems.map((item) => {
            const isActive = item.id === activeNavId;
            return (
              <a
                key={item.id}
                href={item.href}
                onClick={(event) => handleNavClick(event, item)}
                data-active={isActive ? 'true' : 'false'}
                aria-current={isActive ? 'page' : undefined}
                className={`meshwari-nav-link rounded py-1 text-[15px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] focus-visible:ring-offset-4 ${
                  isActive
                    ? 'font-semibold text-[var(--color-primary-text)]'
                    : 'text-[var(--color-text-primary)] hover:text-[var(--color-primary-text)]'
                }`}
              >
                {t(`activeTask.nav.items.${item.id}`, {
                  defaultValue: item.label,
                })}
              </a>
            );
          })}
        </nav>

        {/* End: Notifications, Profile Pill, and Mobile Menu Button */}
        <div className="relative flex items-center gap-2 sm:gap-3">
          {/* Notification Bell */}
          <div className="relative">
            <button
              type="button"
              onClick={toggleNotifications}
              aria-label={
                unreadCount > 0
                  ? t('activeTask.nav.notificationsAriaUnread', {
                      count: unreadCount,
                    })
                  : t('activeTask.nav.notificationsAriaEmpty')
              }
              aria-expanded={isNotificationsOpen}
              aria-haspopup="true"
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--color-divider)] bg-[var(--color-background)] text-[var(--color-text-primary)] transition-colors hover:border-[var(--color-primary-border)]/40 hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-primary-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] focus-visible:ring-offset-2 cursor-pointer"
            >
              <Bell className="h-[18px] w-[18px]" aria-hidden="true" />
              {unreadCount > 0 && (
                <span className="absolute -end-0.5 -top-0.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[var(--color-primary)] px-1 text-[11px] font-bold leading-none text-white ring-2 ring-[var(--color-surface)]">
                  {unreadCount}
                </span>
              )}
            </button>

            {isNotificationsOpen && (
              <div
                role="region"
                aria-label={t('activeTask.nav.recentNotificationsAria')}
                className="fixed inset-x-4 top-[72px] sm:absolute sm:inset-x-auto sm:end-0 sm:top-12 sm:w-80 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3 shadow-[var(--shadow-lg)] z-50"
              >
                <div className="flex items-center justify-between border-b border-[var(--color-divider)] px-2 pb-2.5">
                  <span className="font-display text-sm font-bold text-[var(--color-text-primary)]">
                    {t('activeTask.nav.notificationsTitle')}
                  </span>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={onMarkAllNotificationsRead}
                      className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-[var(--color-primary-text)] hover:bg-[var(--color-primary-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
                    >
                      <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      {t('activeTask.nav.markAllRead')}
                    </button>
                  )}
                </div>

                <ul className="mt-2 max-h-72 space-y-1.5 overflow-y-auto">
                  {notifications.map((notif) => (
                    <li
                      key={notif.id}
                      className={`rounded-xl px-3 py-2.5 text-start transition-colors ${
                        notif.unread ? 'bg-[var(--color-primary-soft)]/70' : 'bg-[var(--color-surface)]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-semibold text-[var(--color-text-primary)]">
                          {t(`activeTask.nav.notifications.${notif.id}.title`, {
                            defaultValue: notif.title,
                          })}
                        </p>
                        <span className="shrink-0 text-[11px] text-[var(--color-text-muted)]">
                          {t(`activeTask.nav.notifications.${notif.id}.timeAgo`, {
                            defaultValue: notif.timeAgo,
                          })}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs leading-relaxed text-[var(--color-text-secondary)]">
                        {t(`activeTask.nav.notifications.${notif.id}.description`, {
                          defaultValue: notif.description,
                        })}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Assistant Profile Pill */}
          <div className="relative">
            <button
              type="button"
              onClick={toggleProfile}
              aria-expanded={isProfileOpen}
              aria-haspopup="menu"
              aria-label={t('activeTask.nav.profileMenuAria', {
                name: profileName,
              })}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-[var(--color-divider)] bg-[var(--color-background)] py-1 ps-1.5 pe-2.5 sm:pe-3 text-sm font-medium text-[var(--color-text-primary)] transition-colors hover:border-[var(--color-primary-border)]/40 hover:bg-[var(--color-primary-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] focus-visible:ring-offset-2 cursor-pointer"
            >
              <span
                aria-hidden="true"
                className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--color-primary-soft)] text-xs font-bold text-[var(--color-primary-text)]"
              >
                {profile.initials}
              </span>
              <span className="hidden sm:inline max-w-[110px] truncate font-medium text-[var(--color-text-primary)]">
                {profileName}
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
                className="absolute end-0 top-12 z-50 w-56 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-2 shadow-[var(--shadow-lg)]"
              >
                <div className="border-b border-[var(--color-divider)] px-3 py-2.5">
                  <p className="font-display text-sm font-bold text-[var(--color-text-primary)]">
                    {profileName}
                  </p>
                  <p className="text-xs text-[var(--color-text-muted)]">
                    {profileRole} · <span className="text-[#F5B400]">★</span> {profile.rating}
                  </p>
                </div>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setIsProfileOpen(false);
                    onSelectNav?.('profile');
                  }}
                  className="mt-1 flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-start text-sm font-medium text-[var(--color-text-primary)] hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-primary-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
                >
                  <User className="h-4 w-4" aria-hidden="true" />
                  {t('activeTask.nav.assistantProfile')}
                </button>
              </div>
            )}
          </div>

          {/* Mobile Hamburger Trigger */}
          <button
            type="button"
            onClick={toggleMobileMenu}
            aria-label={
              isMobileMenuOpen
                ? t('activeTask.nav.closeMenuAria')
                : t('activeTask.nav.openMenuAria')
            }
            aria-expanded={isMobileMenuOpen}
            aria-controls="assistant-mobile-nav"
            className="inline-flex lg:hidden h-10 w-10 items-center justify-center rounded-xl border border-[var(--color-divider)] bg-[var(--color-surface)] text-[var(--color-primary-text)] transition-colors hover:bg-[var(--color-primary-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
          >
            {isMobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <div
        id="assistant-mobile-nav"
        hidden={!isMobileMenuOpen}
        className="lg:hidden border-t border-[var(--color-divider)] bg-[var(--color-surface)] px-4 py-3 shadow-[var(--shadow-md)]"
      >
        <nav aria-label={t('activeTask.nav.mobileNavAria')} className="flex flex-col gap-1">
          {navItems.map((item) => {
            const isActive = item.id === activeNavId;
            return (
              <a
                key={item.id}
                href={item.href}
                onClick={(event) => handleNavClick(event, item)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex min-h-[44px] items-center justify-between rounded-xl px-4 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] ${
                  isActive
                    ? 'bg-[var(--color-primary-soft)] font-semibold text-[var(--color-primary-text)]'
                    : 'text-[var(--color-text-primary)] hover:bg-[var(--color-background-secondary)] hover:text-[var(--color-primary-text)]'
                }`}
              >
                <span>
                  {t(`activeTask.nav.items.${item.id}`, {
                    defaultValue: item.label,
                  })}
                </span>
                {isActive && (
                  <span
                    className="h-2 w-2 rounded-full bg-[var(--color-accent)]"
                    aria-hidden="true"
                  />
                )}
              </a>
            );
          })}
        </nav>
      </div>
    </header>
  );
}

export default AssistantTopNav;
