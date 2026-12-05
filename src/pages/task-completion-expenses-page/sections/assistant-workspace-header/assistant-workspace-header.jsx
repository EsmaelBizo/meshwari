import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Bell, CheckCheck, ChevronDown, Menu, Star, User, X } from 'lucide-react';
import BrandLogo from '../../../../components/shared/brand-logo';
import { getPersonDisplayName, getShortName, getUserInitials } from '../../../../components/auth/auth-navigation';
import { ROUTES } from '../../../../constants/route-name';
import { useMyProfile } from '../../../../hooks/users/use-my-profile';
import { useAuthStore } from '../../../../store/auth-store';
import { ASSISTANT_NAV_ITEMS } from '../../data/task-completion-data';

/**
 * Page-local Assistant Workspace Header matching the Figma design.
 * Kept inside TaskCompletionExpenses to respect strict shared/layout ownership rules;
 * recommended for promotion to src/layouts/assistant-layout/ during app integration.
 */
export function AssistantWorkspaceHeader({
  notifications = [],
  unreadCount = 0,
  onMarkAllRead,
  activeNavId = 'completion-expenses',
  onNavigate,
}) {
  const { t } = useTranslation(['dashboard', 'common']);
  const profileQuery = useMyProfile();
  const authUser = useAuthStore((state) => state.user);
  const person = profileQuery.data || authUser;
  const fullName = getPersonDisplayName(
    person,
    t('common:roles.assistant', { defaultValue: 'Assistant' })
  );
  const shortName = getShortName(fullName);
  const initials = getUserInitials(fullName);
  const rating = Number(person?.assistantProfile?.ratingAvg);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const notificationsRef = useRef(null);
  const profileRef = useRef(null);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsMobileMenuOpen(false);
        setIsNotificationsOpen(false);
        setIsProfileOpen(false);
      }
    };

    const handleClickOutside = (event) => {
      if (
        notificationsRef.current &&
        !notificationsRef.current.contains(event.target)
      ) {
        setIsNotificationsOpen(false);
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

  const handleNavSelect = (itemId) => {
    setIsMobileMenuOpen(false);
    if (onNavigate) {
      onNavigate(itemId);
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--meshwari-mint)] bg-[var(--color-surface-glass-scrolled)] backdrop-blur-md">
      <div className="mx-auto flex h-16 sm:h-20 lg:h-[88px] max-w-[1240px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <BrandLogo href={ROUTES.ASSISTANT_DASHBOARD} className="shrink-0" />

        {/* Desktop navigation */}
        <nav
          aria-label={t('taskCompletion.header.navAria')}
          className="hidden lg:flex items-center gap-7 xl:gap-9"
        >
          {ASSISTANT_NAV_ITEMS.map((item) => {
            const isActive = item.id === activeNavId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavSelect(item.id)}
                data-active={isActive ? 'true' : 'false'}
                aria-current={isActive ? 'page' : undefined}
                className={`meshwari-nav-link cursor-pointer rounded text-[15px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] focus-visible:ring-offset-4 ${
                  isActive
                    ? 'font-semibold text-[var(--color-primary-text)]'
                    : 'text-[var(--meshwari-ink-soft)] hover:text-[var(--color-primary-text)]'
                }`}
              >
                {t(`taskCompletion.header.nav.${item.id}`, {
                  defaultValue: item.label,
                })}
              </button>
            );
          })}
        </nav>

        {/* End utility controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Notifications dropdown */}
          <div ref={notificationsRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setIsNotificationsOpen((prev) => !prev);
                setIsProfileOpen(false);
              }}
              aria-label={
                unreadCount > 0
                  ? t('taskCompletion.header.notificationsAriaUnread', {
                      count: unreadCount,
                    })
                  : t('taskCompletion.header.notificationsAria')
              }
              aria-expanded={isNotificationsOpen}
              aria-haspopup="true"
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--meshwari-border)] bg-[var(--meshwari-surface)] text-[var(--meshwari-pine)] transition-colors hover:border-[var(--meshwari-teal)] hover:bg-[var(--meshwari-mist)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] focus-visible:ring-offset-2 cursor-pointer"
            >
              <Bell className="h-[18px] w-[18px]" aria-hidden="true" />
              {unreadCount > 0 && (
                <span className="absolute -end-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--meshwari-teal)] px-1 text-[11px] font-bold text-white ring-2 ring-[var(--color-surface)]">
                  {unreadCount}
                </span>
              )}
            </button>

            {isNotificationsOpen && (
              <div
                role="region"
                aria-label={t('taskCompletion.header.recentNotificationsAria')}
                className="absolute end-0 mt-2 w-[calc(100vw-2rem)] max-w-[320px] rounded-2xl border border-[var(--meshwari-border)] bg-[var(--color-surface)] p-3 shadow-[var(--shadow-lg)]"
              >
                <div className="mb-2 flex items-center justify-between border-b border-[var(--meshwari-mint)] px-2 pb-2">
                  <span className="font-display text-sm font-bold text-[var(--meshwari-pine)]">
                    {t('taskCompletion.header.notificationsTitle')}
                  </span>
                  {unreadCount > 0 && onMarkAllRead && (
                    <button
                      type="button"
                      onClick={onMarkAllRead}
                      className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-[var(--color-primary-text)] hover:bg-[var(--meshwari-mist)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
                    >
                      <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      {t('taskCompletion.header.markAllRead')}
                    </button>
                  )}
                </div>
                <ul className="max-h-64 space-y-1.5 overflow-y-auto">
                  {notifications.map((item) => (
                    <li
                      key={item.id}
                      className={`rounded-xl p-2.5 text-start transition-colors ${
                        item.unread
                          ? 'bg-[var(--meshwari-mist)]'
                          : 'bg-[var(--meshwari-paper)]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-semibold text-[var(--meshwari-pine)]">
                          {t(`taskCompletion.header.notifications.${item.id}.title`, {
                            defaultValue: item.title,
                          })}
                        </p>
                        <span className="shrink-0 text-[11px] text-[var(--meshwari-ink-subtle)]">
                          {t(`taskCompletion.header.notifications.${item.id}.time`, {
                            defaultValue: item.time,
                          })}
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-[var(--meshwari-ink-soft)]">
                        {t(`taskCompletion.header.notifications.${item.id}.message`, {
                          defaultValue: item.message,
                        })}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Assistant profile pill */}
          <div ref={profileRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setIsProfileOpen((prev) => !prev);
                setIsNotificationsOpen(false);
              }}
              aria-expanded={isProfileOpen}
              aria-haspopup="true"
              aria-label={t('taskCompletion.header.profileMenuAria', {
                name: shortName,
              })}
              className="inline-flex h-10 items-center gap-2 rounded-full border border-[var(--meshwari-border)] bg-[var(--color-surface)] ps-1.5 pe-2.5 sm:pe-3 transition-colors hover:border-[var(--meshwari-teal)] hover:bg-[var(--meshwari-surface)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] focus-visible:ring-offset-2 cursor-pointer"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--meshwari-mist)] text-xs font-bold text-[var(--color-primary-text)]">
                {initials}
              </span>
              <span className="hidden sm:inline text-sm font-medium text-[var(--meshwari-pine)]">
                {shortName}
              </span>
              <ChevronDown
                className={`h-4 w-4 text-[var(--meshwari-ink-muted)] transition-transform duration-200 ${
                  isProfileOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {isProfileOpen && (
              <div
                role="region"
                aria-label={t('taskCompletion.header.profileSummaryAria')}
                className="absolute end-0 mt-2 w-60 rounded-2xl border border-[var(--meshwari-border)] bg-[var(--color-surface)] p-3 shadow-[var(--shadow-lg)]"
              >
                <div className="flex items-center gap-3 border-b border-[var(--meshwari-mint)] pb-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--meshwari-teal)] text-sm font-bold text-white">
                    {initials}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-display text-sm font-bold text-[var(--meshwari-pine)]">
                      {fullName}
                    </p>
                    <p className="flex items-center gap-1 text-xs text-[var(--meshwari-ink-muted)]">
                      <Star
                        className="h-3.5 w-3.5 fill-[var(--meshwari-lime)] text-[var(--meshwari-lime)]"
                        aria-hidden="true"
                      />
                      {Number.isFinite(rating) && rating > 0 && (
                        <>
                          <span>{rating.toFixed(1)}</span>
                          <span>·</span>
                        </>
                      )}
                      <span className="truncate">{t('common:roles.assistant')}</span>
                    </p>
                  </div>
                </div>
                <div className="mt-2 flex flex-col gap-1">
                  <button
                    type="button"
                    onClick={() => setIsProfileOpen(false)}
                    className="flex items-center gap-2 rounded-xl px-3 py-2 text-start text-xs font-medium text-[var(--meshwari-ink-soft)] hover:bg-[var(--meshwari-mist)] hover:text-[var(--color-primary-text)] cursor-pointer"
                  >
                    <User className="h-3.5 w-3.5" aria-hidden="true" />
                    {t('taskCompletion.header.profilePending')}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Mobile/tablet menu toggle */}
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            aria-label={
              isMobileMenuOpen
                ? t('taskCompletion.header.closeMenuAria')
                : t('taskCompletion.header.openMenuAria')
            }
            aria-expanded={isMobileMenuOpen}
            aria-controls="assistant-mobile-nav"
            className="inline-flex lg:hidden h-10 w-10 items-center justify-center rounded-xl border border-[var(--meshwari-border)] bg-[var(--color-surface)] text-[var(--color-primary-text)] transition-colors hover:bg-[var(--meshwari-mist)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
          >
            {isMobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile/tablet navigation drawer */}
      {isMobileMenuOpen && (
        <div
          id="assistant-mobile-nav"
          className="lg:hidden border-t border-[var(--meshwari-mint)] bg-[var(--color-surface)] px-4 py-3 shadow-[var(--shadow-md)]"
        >
          <nav
            aria-label={t('taskCompletion.header.mobileNavAria')}
            className="mx-auto flex max-w-[1240px] flex-col gap-1"
          >
            {ASSISTANT_NAV_ITEMS.map((item) => {
              const isActive = item.id === activeNavId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavSelect(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`rounded-xl px-4 py-2.5 text-start text-sm font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[var(--meshwari-mist)] font-semibold text-[var(--color-primary-text)]'
                      : 'text-[var(--meshwari-ink-soft)] hover:bg-[var(--meshwari-surface)] hover:text-[var(--color-primary-text)]'
                  }`}
                >
                  {t(`taskCompletion.header.nav.${item.id}`, {
                    defaultValue: item.label,
                  })}
                </button>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}

export default AssistantWorkspaceHeader;
