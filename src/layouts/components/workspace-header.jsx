import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Bell, Check, ChevronDown, Loader2, LogOut, Menu, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import BrandLogo from '../../components/shared/brand-logo';
import LanguageSwitcher from '../../components/shared/language-switcher';
import ThemeToggle from '../../components/shared/theme-toggle';
import Badge from '../../components/ui/badge';
import { ROUTES } from '../../constants/route-name';
import { useLogout } from '../../hooks/auth/use-logout';
import { useScrollProgress } from '../../hooks/use-scroll-progress';

/**
 * Shared compact workspace navigation header used by CustomerLayout and AssistantLayout.
 * Enforces uniform 64px (h-16) height, 1200px container, language switcher, theme switcher,
 * notification popover, profile menu, and accessible RTL-ready mobile drawer.
 */
export function WorkspaceHeader({
  homeRoute,
  roleBadge,
  navLabel,
  navItems,
  initialNotifications = [],
  notifications: controlledNotifications,
  unreadCount: controlledUnreadCount,
  onMarkAllRead,
  onMarkNotificationRead,
  user,
  profileLinks,
  mobileFooterAction,
  notificationsFooterLink,
  desktopBreakpoint = 'md',
}) {
  const { t } = useTranslation('common');
  const { isScrolled } = useScrollProgress(12);
  const navigate = useNavigate();
  const logoutMutation = useLogout();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [readIds, setReadIds] = useState(() => new Set());

  const notifRef = useRef(null);
  const profileRef = useRef(null);

  const isControlled = Array.isArray(controlledNotifications);
  const notifications = isControlled
    ? controlledNotifications
    : initialNotifications.map((item) => ({
        ...item,
        unread: item.unread && !readIds.has(item.id),
      }));

  const unreadCount =
    typeof controlledUnreadCount === 'number'
      ? controlledUnreadCount
      : notifications.filter((n) => n.unread).length;
  const showDesktopNavClass = desktopBreakpoint === 'lg' ? 'hidden lg:flex' : 'hidden md:flex';
  const hideMobileTriggerClass = desktopBreakpoint === 'lg' ? 'lg:hidden' : 'md:hidden';

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsMobileMenuOpen(false);
        setIsNotifOpen(false);
        setIsProfileOpen(false);
      }
    };

    const handleClickOutside = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setIsNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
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

  const markAllRead = () => {
    if (typeof onMarkAllRead === 'function') {
      onMarkAllRead();
      return;
    }
    setReadIds(new Set(initialNotifications.map((n) => n.id)));
  };

  const handleNotificationClick = (item) => {
    if (typeof onMarkNotificationRead === 'function') {
      if (item.unread) onMarkNotificationRead(item.id);
    } else {
      setReadIds((prev) => {
        const next = new Set(prev);
        next.add(item.id);
        return next;
      });
    }
    setIsNotifOpen(false);
    if (item.to) {
      navigate(item.to, item.state ? { state: item.state } : undefined);
    }
  };

  const handleSignOut = async () => {
    if (logoutMutation.isPending) return;
    const result = await logoutMutation.mutateAsync();
    setIsProfileOpen(false);
    setIsMobileMenuOpen(false);
    navigate(ROUTES.LOGIN, {
      replace: true,
      state: result?.serverLoggedOut === false ? { logoutWarning: true } : undefined,
    });
  };

  return (
    <header
      className={`sticky top-0 z-50 h-16 border-b backdrop-blur-md transition-all duration-300 ${
        isScrolled
          ? 'border-[var(--color-border)] bg-[var(--color-surface-glass-scrolled)] shadow-[var(--shadow-sm)]'
          : 'border-[var(--color-divider)] bg-[var(--color-surface-glass)]'
      }`}
    >
      <div className="msw-container flex h-full items-center justify-between gap-2 sm:gap-4">
        <div className="flex items-center gap-2.5">
          <BrandLogo to={homeRoute} size="sm" />
          {roleBadge && (
            <Badge intent="primary" size="sm" className="hidden sm:inline-flex">
              {roleBadge}
            </Badge>
          )}
        </div>

        <nav aria-label={navLabel} className={`${showDesktopNavClass} items-center gap-5 lg:gap-7`}>
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `meshwari-nav-link whitespace-nowrap rounded text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] focus-visible:ring-offset-4 focus-visible:ring-offset-[var(--color-background)] ${
                  isActive
                    ? 'text-[var(--color-primary-text)] font-semibold'
                    : 'text-[var(--color-text-primary)] hover:text-[var(--color-primary-text)]'
                }`
              }
            >
              {({ isActive }) => (
                <span data-active={isActive ? 'true' : 'false'}>{item.label}</span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Desktop Language & Theme Controls */}
          <div className="hidden items-center gap-1.5 sm:flex">
            <LanguageSwitcher size="sm" />
            <ThemeToggle size="sm" />
          </div>

          {/* Notifications */}
          <div ref={notifRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setIsNotifOpen((prev) => !prev);
                setIsProfileOpen(false);
              }}
              aria-label={t('notifications.title')}
              aria-expanded={isNotifOpen}
              className="relative inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-[var(--color-divider)] bg-[var(--color-surface)] text-[var(--color-text-primary)] transition-colors hover:border-[var(--color-primary-border)]/40 hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-primary-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)]"
            >
              <Bell className="h-[17px] w-[17px]" aria-hidden="true" />
              {unreadCount > 0 && (
                <span className="absolute -end-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--color-primary)] px-1 text-[10px] font-bold text-[var(--color-primary-foreground)] ring-2 ring-[var(--color-surface)] msw-num">
                  {unreadCount}
                </span>
              )}
            </button>

            {isNotifOpen && (
              <div className="absolute end-0 top-11 z-50 w-[min(320px,calc(100vw-2rem))] rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-elevated)] p-3 shadow-[var(--shadow-lg)]">
                <div className="flex items-center justify-between border-b border-[var(--color-divider)] px-1.5 pb-2">
                  <span className="font-display text-sm font-bold text-[var(--color-text-primary)]">
                    {t('notifications.title')}
                  </span>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllRead}
                      className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[var(--color-primary-text)] hover:underline"
                    >
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      {t('notifications.markAllRead')}
                    </button>
                  )}
                </div>
                <ul className="mt-1.5 space-y-1">
                  {notifications.length === 0 ? (
                    <li className="px-2.5 py-4 text-center text-xs text-[var(--color-text-muted)]">
                      {t('notifications.empty', { defaultValue: 'No notifications yet' })}
                    </li>
                  ) : (
                    notifications.map((item) => (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => handleNotificationClick(item)}
                          className={`flex w-full cursor-pointer items-start gap-2.5 rounded-xl px-2.5 py-2 text-start transition-colors hover:bg-[var(--color-hover-bg)] ${
                            item.unread ? 'bg-[var(--color-primary-soft)]/70' : ''
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                              item.unread ? 'bg-[var(--color-accent)]' : 'bg-[var(--color-border)]'
                            }`}
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold leading-snug text-[var(--color-text-primary)]">
                              {item.title}
                            </p>
                            <p className="mt-0.5 text-[11px] text-[var(--color-text-subtle)]">
                              {item.time}
                            </p>
                          </div>
                        </button>
                      </li>
                    ))
                  )}
                </ul>
                {notificationsFooterLink && (
                  <div className="mt-2 border-t border-[var(--color-divider)] pt-2">
                    <Link
                      to={notificationsFooterLink.to}
                      onClick={() => setIsNotifOpen(false)}
                      className="flex w-full items-center justify-center rounded-xl px-3 py-1.5 text-xs font-semibold text-[var(--color-primary-text)] transition-colors hover:bg-[var(--color-primary-soft)]"
                    >
                      {notificationsFooterLink.label}
                    </Link>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Profile Menu */}
          <div ref={profileRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setIsProfileOpen((prev) => !prev);
                setIsNotifOpen(false);
              }}
              aria-expanded={isProfileOpen}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] py-1 ps-1.5 pe-2.5 text-xs font-semibold text-[var(--color-text-primary)] transition-colors hover:border-[var(--color-primary-border)]/45 hover:bg-[var(--color-primary-soft)]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)]"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--color-primary)] text-[11px] font-bold text-[var(--color-primary-foreground)]">
                {user.initials}
              </span>
              <span className="hidden sm:inline">{user.shortName}</span>
              <ChevronDown className="h-3.5 w-3.5 text-[var(--color-text-subtle)]" aria-hidden="true" />
            </button>

            {isProfileOpen && (
              <div className="absolute end-0 top-11 z-50 w-56 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-elevated)] p-2 shadow-[var(--shadow-lg)]">
                <div className="border-b border-[var(--color-divider)] px-3 py-2">
                  <p className="font-display text-sm font-bold text-[var(--color-text-primary)]">
                    {user.fullName}
                  </p>
                  <p className="text-xs text-[var(--color-text-muted)]">{user.roleLabel}</p>
                </div>
                <div className="mt-1 space-y-0.5">
                  {profileLinks.map((link) => {
                    const Icon = link.icon;
                    return (
                      <Link
                        key={link.to}
                        to={link.to}
                        onClick={() => setIsProfileOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[var(--color-text-primary)] transition-colors hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-primary-text)]"
                      >
                        <Icon className="h-4 w-4 text-[var(--color-primary-text)]" aria-hidden="true" />
                        {link.label}
                      </Link>
                    );
                  })}
                  <button
                    type="button"
                    onClick={handleSignOut}
                    disabled={logoutMutation.isPending}
                    className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[var(--color-error)] transition-colors hover:bg-[var(--color-error-bg)] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {logoutMutation.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <LogOut className="h-4 w-4 msw-rtl-flip" aria-hidden="true" />
                    )}
                    {t('nav.signOut')}
                  </button>
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            aria-label={isMobileMenuOpen ? t('nav.closeMenu') : t('nav.openMenu')}
            aria-expanded={isMobileMenuOpen}
            className={`inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-[var(--color-divider)] bg-[var(--color-surface)] text-[var(--color-text-primary)] ${hideMobileTriggerClass}`}
          >
            {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {isMobileMenuOpen && (
        <div
          className={`border-b border-[var(--color-border)] bg-[var(--color-surface)] px-4 pb-4 pt-3 shadow-[var(--shadow-lg)] ${hideMobileTriggerClass}`}
        >
          <nav aria-label={t('nav.mobileLabel')} className="space-y-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setIsMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `block rounded-xl px-3 py-2.5 text-sm font-medium ${
                    isActive
                      ? 'bg-[var(--color-primary-soft)] font-semibold text-[var(--color-primary-text)]'
                      : 'text-[var(--color-text-primary)] hover:bg-[var(--color-hover-bg)]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            {mobileFooterAction && (
              <Link
                to={mobileFooterAction.to}
                onClick={() => setIsMobileMenuOpen(false)}
                className={
                  mobileFooterAction.primary
                    ? 'mt-2 flex items-center justify-center rounded-xl bg-[var(--color-primary)] px-3 py-2.5 text-sm font-semibold text-[var(--color-primary-foreground)]'
                    : 'block rounded-xl px-3 py-2.5 text-sm font-medium text-[var(--color-text-primary)] hover:bg-[var(--color-hover-bg)]'
                }
              >
                {mobileFooterAction.label}
              </Link>
            )}
          </nav>

          {/* Mobile Language & Theme Switchers */}
          <div className="mt-3 space-y-2.5 border-t border-[var(--color-divider)] pt-3">
            <div className="flex items-center justify-between px-1">
              <span className="text-xs font-medium text-[var(--color-text-muted)]">
                {t('language.label')}
              </span>
              <LanguageSwitcher variant="segmented" size="sm" />
            </div>
            <div className="flex items-center justify-between px-1">
              <span className="text-xs font-medium text-[var(--color-text-muted)]">
                {t('theme.label')}
              </span>
              <ThemeToggle size="sm" />
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

export default WorkspaceHeader;
