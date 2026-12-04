import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Bell, ChevronDown, Menu, X } from 'lucide-react';
import { BrandLogo } from '../../../components/shared/brand-logo';
import { formatCurrency } from '../../../i18n/formatters';
import { ASSISTANT_PROFILE, DASHBOARD_NAV_ITEMS } from '../data/assistant-dashboard-data';

/**
 * Page-specific top navigation bar for the Assistant Dashboard.
 * Preserves the official Meshwari visual identity and reuses BrandLogo.
 */
export function DashboardHeader({
  activeNav,
  onSelectNav,
  notifications,
  unreadCount,
  onMarkAllRead,
}) {
  const { t, i18n } = useTranslation(['dashboard', 'common']);
  const language = i18n.resolvedLanguage || i18n.language;
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const displayName = t('assistantDashboard.header.profile.displayName', {
    defaultValue: ASSISTANT_PROFILE.displayName,
  });

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--color-divider)] bg-[var(--color-surface-glass-scrolled)] backdrop-blur-sm">
      <div className="mx-auto flex h-20 max-w-[1280px] items-center justify-between gap-4 px-4 sm:px-6 lg:h-[92px] lg:px-8">
        <div className="flex items-center gap-3">
          <BrandLogo href="#dashboard-top" />
        </div>

        {/* Desktop navigation */}
        <nav aria-label={t('assistantDashboard.header.navAria')} className="hidden items-center gap-7 lg:flex">
          {DASHBOARD_NAV_ITEMS.map((item) => {
            const isActive = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectNav(item.id)}
                data-active={isActive ? 'true' : 'false'}
                className={`meshwari-nav-link cursor-pointer py-1 text-[15px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] focus-visible:ring-offset-2 rounded ${
                  isActive
                    ? 'font-semibold text-[var(--color-primary-text)]'
                    : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
                }`}
              >
                {t(`assistantDashboard.header.nav.${item.id}`, {
                  defaultValue: item.label,
                })}
              </button>
            );
          })}
        </nav>

        {/* End utility controls */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          {/* Notification button + dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setNotificationsOpen((prev) => !prev)}
              aria-label={t('assistantDashboard.header.notificationsAria', {
                count: unreadCount,
              })}
              aria-expanded={notificationsOpen}
              className="relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[var(--meshwari-border-subtle)] bg-[var(--meshwari-surface-subtle)] text-[var(--color-text-primary)] transition-colors hover:border-[var(--color-primary-border)]/40 hover:bg-[var(--color-primary-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)]"
            >
              <Bell className="h-[18px] w-[18px]" aria-hidden="true" />
              {unreadCount > 0 && (
                <span className="absolute -end-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[var(--color-primary)] px-1 text-[11px] font-bold text-white shadow-sm">
                  {unreadCount}
                </span>
              )}
            </button>

            {notificationsOpen && (
              <div
                role="dialog"
                aria-label={t('assistantDashboard.header.recentNotificationsAria')}
                className="absolute end-0 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-[var(--meshwari-border-subtle)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-lg)]"
              >
                <div className="mb-3 flex items-center justify-between">
                  <span className="font-display text-sm font-bold text-[var(--color-text-primary)]">
                    {t('assistantDashboard.header.notificationsTitle')}
                  </span>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={onMarkAllRead}
                      className="cursor-pointer text-xs font-semibold text-[var(--color-primary-text)] hover:underline"
                    >
                      {t('assistantDashboard.header.markAllRead')}
                    </button>
                  )}
                </div>
                <ul className="space-y-2.5">
                  {notifications.map((item) => (
                    <li
                      key={item.id}
                      className={`rounded-xl p-2.5 text-start text-xs ${
                        item.unread ? 'bg-[var(--color-primary-soft)] border border-[var(--color-primary-border)]/15' : 'bg-[var(--color-background)]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-semibold text-[var(--color-text-primary)]">
                          {t(`assistantDashboard.header.notifications.${item.id}.title`, {
                            defaultValue: item.title,
                          })}
                        </p>
                        <span className="shrink-0 text-[11px] text-[var(--color-text-subtle)]">
                          {t(`assistantDashboard.header.notifications.${item.id}.time`, {
                            defaultValue: item.time,
                          })}
                        </span>
                      </div>
                      <p className="mt-1 leading-relaxed text-[var(--color-text-secondary)]">
                        {t(`assistantDashboard.header.notifications.${item.id}.description`, {
                          amount: formatCurrency(135, { language }),
                          defaultValue: item.description,
                        })}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Profile pill */}
          <div className="hidden items-center gap-2.5 rounded-full border border-[var(--meshwari-border-subtle)] bg-[var(--color-surface)] py-1.5 ps-1.5 pe-3.5 sm:flex">
            <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[var(--color-primary-border)]/20 bg-[var(--color-success-bg)] text-xs font-bold text-[var(--color-primary-text)]">
              {ASSISTANT_PROFILE.initials}
            </span>
            <span className="text-sm font-semibold text-[var(--color-text-primary)]">
              {displayName}
            </span>
            <ChevronDown className="h-3.5 w-3.5 text-[var(--color-text-subtle)]" aria-hidden="true" />
          </div>

          {/* Mobile menu toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={
              mobileMenuOpen
                ? t('assistantDashboard.header.closeMenuAria')
                : t('assistantDashboard.header.openMenuAria')
            }
            aria-expanded={mobileMenuOpen}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-[var(--meshwari-border-subtle)] bg-[var(--color-surface)] text-[var(--color-text-primary)] lg:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)]"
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
          aria-label={t('assistantDashboard.header.mobileNavAria')}
          className="border-t border-[var(--color-divider)] bg-[var(--color-surface)] px-4 py-3 lg:hidden"
        >
          <div className="flex flex-col gap-1">
            {DASHBOARD_NAV_ITEMS.map((item) => {
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectNav(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full cursor-pointer rounded-xl px-3.5 py-2.5 text-start text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[var(--color-primary-soft)] font-semibold text-[var(--color-primary-text)]'
                      : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-background-secondary)]'
                  }`}
                >
                  {t(`assistantDashboard.header.nav.${item.id}`, {
                    defaultValue: item.label,
                  })}
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
