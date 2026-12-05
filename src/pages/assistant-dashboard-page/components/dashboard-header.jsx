import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Menu, X } from 'lucide-react';
import { BrandLogo } from '../../../components/shared/brand-logo';
import { DASHBOARD_NAV_ITEMS } from '../data/assistant-dashboard-data';

/**
 * Page-specific top navigation bar for the Assistant Dashboard.
 * Preserves the official Meshwari visual identity and reuses BrandLogo.
 */
export function DashboardHeader({
  activeNav,
  onSelectNav,
  profile,
}) {
  const { t } = useTranslation(['dashboard', 'common']);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const displayName =
    profile?.displayName || t('common:roles.assistant', { defaultValue: 'Assistant' });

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
          {/* Profile pill */}
          <div className="hidden items-center gap-2.5 rounded-full border border-[var(--meshwari-border-subtle)] bg-[var(--color-surface)] py-1.5 ps-1.5 pe-3.5 sm:flex">
            <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[var(--color-primary-border)]/20 bg-[var(--color-success-bg)] text-xs font-bold text-[var(--color-primary-text)]">
              {profile?.initials || 'A'}
            </span>
            <span className="text-sm font-semibold text-[var(--color-text-primary)]">
              {displayName}
            </span>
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
