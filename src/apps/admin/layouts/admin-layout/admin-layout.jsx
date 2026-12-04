import { useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  ChevronRight,
  DollarSign,
  LayoutGrid,
  Laptop,
  LogOut,
  Menu,
  MoreHorizontal,
  TrendingUp,
  X,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import BrandLogo from '../../../../components/shared/brand-logo';
import LanguageSwitcher from '../../../../components/shared/language-switcher';
import ThemeToggle from '../../../../components/shared/theme-toggle';
import { getUserInitials } from '../../../../components/auth/auth-navigation';
import { ROUTES } from '../../../../constants/route-name';
import { useLogout } from '../../../../hooks/auth/use-logout';
import { useAuthStore } from '../../../../store/auth-store';
import AdminSessionsModal from '../../components/admin-sessions-modal';
import { AdminHeaderProvider } from './admin-header-context';
import { useAdminHeader } from './admin-header-store';

function AdminLayoutShell() {
  const { t } = useTranslation('admin');
  const location = useLocation();
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const logoutMutation = useLogout();
  const { breadcrumb, actions } = useAdminHeader();

  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false);
  const [isSessionsOpen, setIsSessionsOpen] = useState(false);
  const accountMenuRef = useRef(null);

  const isOperationsActive =
    location.pathname.startsWith(ROUTES.ADMIN_REQUESTS) ||
    location.pathname.startsWith(ROUTES.ADMIN_USERS) ||
    location.pathname.startsWith(ROUTES.ADMIN_CATEGORIES_SUPPORT);

  const navItems = [
    {
      to: ROUTES.ADMIN_OVERVIEW,
      label: t('nav.overview'),
      icon: LayoutGrid,
      isActiveOverride: location.pathname === ROUTES.ADMIN_OVERVIEW,
    },
    {
      to: ROUTES.ADMIN_REQUESTS,
      label: t('nav.operations'),
      icon: TrendingUp,
      isActiveOverride: isOperationsActive,
    },
    {
      to: ROUTES.ADMIN_FINANCE_QUALITY,
      label: t('nav.financeQuality'),
      icon: DollarSign,
      isActiveOverride: location.pathname === ROUTES.ADMIN_FINANCE_QUALITY,
    },
  ];

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsMobileSidebarOpen(false);
        setIsAccountMenuOpen(false);
      }
    };
    const onClickOutside = (e) => {
      if (accountMenuRef.current && !accountMenuRef.current.contains(e.target)) {
        setIsAccountMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, []);

  const handleSignOut = async () => {
    if (logoutMutation.isPending) return;
    await logoutMutation.mutateAsync();
    navigate(ROUTES.ADMIN_LOGIN, { replace: true });
  };

  const initials = getUserInitials(user?.fullName || 'Admin');
  const displayName = user?.fullName || t('brand.console');
  const displaySub = user?.phone || t('roles.ADMIN');

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[var(--color-surface)] px-4 py-5">
      <div>
        <div className="flex items-center justify-between px-2 pb-6">
          <BrandLogo to={ROUTES.ADMIN_OVERVIEW} size="md" />
          <button
            type="button"
            onClick={() => setIsMobileSidebarOpen(false)}
            aria-label={t('nav.closeSidebar')}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--color-text-muted)] hover:bg-[var(--color-hover-bg)] lg:hidden cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <p className="px-3 pb-2 text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--color-text-subtle)]">
          {t('brand.workspaceSection')}
        </p>

        <nav aria-label={t('brand.console')} className="space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = item.isActiveOverride;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => {
                  setIsMobileSidebarOpen(false);
                  setIsAccountMenuOpen(false);
                }}
                className={`group flex items-center justify-between gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-[background-color,color,box-shadow,transform] duration-200 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] ${
                  active
                    ? 'bg-[var(--color-primary)] text-[var(--color-primary-foreground)] shadow-[var(--shadow-sm)] font-semibold'
                    : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-hover-bg)] hover:text-[var(--color-text-primary)]'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon
                    className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                      active ? 'scale-105' : 'group-hover:scale-105'
                    }`}
                    aria-hidden="true"
                  />
                  <span className="truncate transition-transform duration-200 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5">
                    {item.label}
                  </span>
                </span>
                {item.badge && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold msw-num transition-colors duration-200 ${
                      active
                        ? 'bg-white/20 text-white'
                        : 'bg-[var(--color-primary-soft)] text-[var(--color-primary-text)] group-hover:bg-[var(--color-primary-soft-hover)]'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Bottom Admin Profile Card */}
      <div ref={accountMenuRef} className="relative border-t border-[var(--color-divider)] pt-4">
        <div className="flex items-center justify-between gap-2 rounded-xl px-2 py-1.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--color-primary)] font-display text-xs font-bold text-[var(--color-primary-foreground)]">
              {initials}
              <span
                aria-hidden="true"
                className="absolute -bottom-0.5 -end-0.5 h-2.5 w-2.5 rounded-full bg-[var(--color-accent)] ring-2 ring-[var(--color-surface)]"
              />
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-[var(--color-text-primary)]">
                {displayName}
              </p>
              <p className="truncate text-[11px] text-[var(--color-text-muted)]" dir="ltr">
                {displaySub}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsAccountMenuOpen((prev) => !prev)}
            aria-label={t('nav.accountMenu')}
            aria-expanded={isAccountMenuOpen}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[var(--color-text-muted)] hover:bg-[var(--color-hover-bg)] hover:text-[var(--color-text-primary)] cursor-pointer"
          >
            <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {isAccountMenuOpen && (
          <div className="msw-dropdown-enter absolute bottom-14 start-0 end-0 z-50 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-elevated)] p-1.5 shadow-[var(--shadow-lg)]">
            <button
              type="button"
              onClick={() => {
                setIsAccountMenuOpen(false);
                setIsSessionsOpen(true);
              }}
              className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-start text-xs font-medium text-[var(--color-text-primary)] hover:bg-[var(--color-hover-bg)]"
            >
              <Laptop className="h-3.5 w-3.5 text-[var(--color-primary-text)]" aria-hidden="true" />
              <span>{t('nav.sessions')}</span>
            </button>
            <div className="my-1 border-t border-[var(--color-divider)]" />
            <button
              type="button"
              onClick={handleSignOut}
              disabled={logoutMutation.isPending}
              className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-start text-xs font-semibold text-[var(--color-error)] hover:bg-[var(--color-error-bg)] disabled:opacity-60"
            >
              <LogOut className="h-3.5 w-3.5 msw-rtl-flip" aria-hidden="true" />
              <span>{t('nav.signOut')}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[var(--color-background-secondary)] text-[var(--color-text-primary)] flex">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-e border-[var(--color-divider)] bg-[var(--color-surface)] sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {isMobileSidebarOpen && (
        <div
          className="msw-overlay-fade fixed inset-0 z-50 bg-[var(--color-modal-backdrop)] backdrop-blur-[1px] lg:hidden"
          onClick={() => setIsMobileSidebarOpen(false)}
        >
          <aside
            className="msw-drawer-slide-in h-full w-64 border-e border-[var(--color-divider)] bg-[var(--color-surface)] shadow-[var(--shadow-lg)]"
            onClick={(e) => e.stopPropagation()}
          >
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Header */}
        <header className="sticky top-0 z-30 border-b border-[var(--color-divider)] bg-[var(--color-surface-glass-scrolled)] backdrop-blur-md">
          <div className="flex min-h-16 flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={() => setIsMobileSidebarOpen(true)}
                aria-label={t('nav.openSidebar')}
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--color-divider)] bg-[var(--color-surface)] text-[var(--color-text-primary)] hover:bg-[var(--color-hover-bg)] lg:hidden cursor-pointer"
              >
                <Menu className="h-4 w-4" aria-hidden="true" />
              </button>

              <nav aria-label={t('common.breadcrumbAria')} className="flex items-center gap-1.5 text-xs sm:text-sm min-w-0">
                <span className="truncate text-[var(--color-text-muted)]">
                  {t('brand.cloud')}
                </span>
                <ChevronRight
                  className="h-3.5 w-3.5 shrink-0 text-[var(--color-text-subtle)] msw-rtl-flip"
                  aria-hidden="true"
                />
                <span className="truncate font-semibold text-[var(--color-text-primary)]">
                  {breadcrumb || t('nav.overview')}
                </span>
              </nav>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {actions}
              <LanguageSwitcher size="sm" />
              <ThemeToggle size="sm" />
              <button
                type="button"
                onClick={handleSignOut}
                disabled={logoutMutation.isPending}
                aria-label={t('nav.signOut')}
                title={t('nav.signOut')}
                className="inline-flex h-8 items-center gap-1.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 text-xs font-semibold text-[var(--color-text-secondary)] transition-colors hover:border-[var(--color-error-border)] hover:bg-[var(--color-error-bg)] hover:text-[var(--color-error)] cursor-pointer disabled:opacity-60"
              >
                <LogOut className="h-3.5 w-3.5 msw-rtl-flip" aria-hidden="true" />
                <span className="hidden xl:inline">{t('nav.signOut')}</span>
              </button>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 px-4 py-5 sm:px-6 lg:px-8 lg:py-6">
          <div key={location.pathname} className="mx-auto max-w-[1200px] msw-admin-page-enter">
            <Outlet />
          </div>
        </main>
      </div>

      <AdminSessionsModal
        isOpen={isSessionsOpen}
        onClose={() => setIsSessionsOpen(false)}
      />
    </div>
  );
}

export function AdminLayout() {
  return (
    <AdminHeaderProvider>
      <AdminLayoutShell />
    </AdminHeaderProvider>
  );
}

export default AdminLayout;
