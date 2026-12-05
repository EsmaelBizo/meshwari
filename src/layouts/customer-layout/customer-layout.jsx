import { Link, Outlet } from 'react-router-dom';
import { Bell, HelpCircle, User } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  getShortName,
  getUserInitials,
} from '../../components/auth/auth-navigation';
import BrandLogo from '../../components/shared/brand-logo';
import WorkspaceHeader from '../components/workspace-header';
import { ROUTES } from '../../constants/route-name';
import { formatDate } from '../../i18n/formatters';
import { resolveNotificationTarget } from '../../utils/notification-navigation';
import {
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotificationsList,
  useUnreadNotificationCount,
} from '../../hooks/notifications/use-notifications-api';
import { useMyProfile } from '../../hooks/users/use-my-profile';
import { useAuthStore } from '../../store/auth-store';

export function CustomerLayout() {
  const { t, i18n } = useTranslation('common');
  const authUser = useAuthStore((state) => state.user);
  const { data: myProfile } = useMyProfile();
  const { data: notifData } = useNotificationsList({ page: 1, limit: 5 });
  const { data: unreadCount = 0 } = useUnreadNotificationCount();
  const markReadMutation = useMarkNotificationRead();
  const markAllReadMutation = useMarkAllNotificationsRead();

  const currentYear = new Date().getFullYear();
  const lang = i18n.resolvedLanguage || i18n.language;

  const fullName =
    [myProfile?.firstName, myProfile?.lastName].filter(Boolean).join(' ') ||
    authUser?.fullName ||
    '';
  const headerUser = {
    initials: getUserInitials(fullName),
    shortName: getShortName(fullName),
    fullName,
    roleLabel: t('nav.customerRoleLabel'),
  };

  const customerNavItems = [
    { label: t('nav.home'), to: ROUTES.CUSTOMER_DASHBOARD, end: true },
    { label: t('nav.services'), to: ROUTES.FIND_ASSISTANTS, end: false },
    { label: t('nav.myBookings'), to: ROUTES.CUSTOMER_BOOKINGS, end: false },
    { label: t('nav.support'), to: ROUTES.CUSTOMER_PROFILE_SUPPORT, end: false },
  ];

  const liveNotifications = (notifData?.items || []).map((item) => {
    const target = resolveNotificationTarget(item, 'CLIENT');
    return {
      id: item.id,
      title: item.title || item.body || item.message || '',
      time: item.createdAt ? formatDate(item.createdAt, { language: lang }) : '',
      unread: item.readAt == null,
      to: target?.to || ROUTES.CUSTOMER_NOTIFICATIONS,
      state: target?.state,
    };
  });

  const customerProfileLinks = [
    { label: t('notifications.title'), to: ROUTES.CUSTOMER_NOTIFICATIONS, icon: Bell },
    { label: t('nav.profileSupport'), to: ROUTES.CUSTOMER_PROFILE_SUPPORT, icon: User },
    { label: t('nav.publicHome'), to: ROUTES.LANDING, icon: HelpCircle },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[var(--meshwari-paper)] text-[var(--meshwari-ink)]">
      <WorkspaceHeader
        homeRoute={ROUTES.CUSTOMER_DASHBOARD}
        navLabel={t('nav.customerNav')}
        navItems={customerNavItems}
        notifications={liveNotifications}
        unreadCount={unreadCount}
        onMarkAllRead={() => markAllReadMutation.mutate()}
        onMarkNotificationRead={(id) => markReadMutation.mutate(id)}
        user={headerUser}
        profileLinks={customerProfileLinks}
        mobileFooterAction={{
          label: t('nav.createNewRequest'),
          to: ROUTES.CREATE_REQUEST,
          primary: true,
        }}
        notificationsFooterLink={{
          label: t('notifications.viewAll'),
          to: ROUTES.CUSTOMER_NOTIFICATIONS,
        }}
        desktopBreakpoint="md"
      />

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="mt-auto border-t border-[var(--meshwari-border)]/40 bg-[var(--meshwari-teal-deepest)] text-white">
        <div className="msw-container flex flex-col items-center justify-between gap-3 py-5 text-center sm:flex-row sm:text-start">
          <BrandLogo to={ROUTES.CUSTOMER_DASHBOARD} size="sm" tone="light" />
          <p className="text-xs text-white/70">
            {t('brand.copyright', { year: currentYear, tagline: t('brand.taglineCustomer') })}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-medium text-white/80">
            <Link to={ROUTES.FIND_ASSISTANTS} className="transition-colors hover:text-[var(--meshwari-lime)]">
              {t('nav.findAssistants')}
            </Link>
            <Link to={ROUTES.CUSTOMER_BOOKINGS} className="transition-colors hover:text-[var(--meshwari-lime)]">
              {t('nav.myBookings')}
            </Link>
            <Link to={ROUTES.CUSTOMER_PROFILE_SUPPORT} className="transition-colors hover:text-[var(--meshwari-lime)]">
              {t('nav.support')}
            </Link>
            <Link to={ROUTES.ASSISTANT_REGISTRATION} className="transition-colors hover:text-[var(--meshwari-lime)]">
              {t('nav.becomeAssistant')}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default CustomerLayout;
