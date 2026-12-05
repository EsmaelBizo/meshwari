import { Outlet } from 'react-router-dom';
import { Settings } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  getShortName,
  getUserInitials,
} from '../../components/auth/auth-navigation';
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

export function AssistantLayout() {
  const { t, i18n } = useTranslation('common');
  const authUser = useAuthStore((state) => state.user);
  const { data: myProfile } = useMyProfile();
  const { data: notifData } = useNotificationsList({ page: 1, limit: 5 });
  const { data: unreadCount = 0 } = useUnreadNotificationCount();
  const markReadMutation = useMarkNotificationRead();
  const markAllReadMutation = useMarkAllNotificationsRead();

  const lang = i18n.resolvedLanguage || i18n.language;

  const fullName =
    [myProfile?.firstName, myProfile?.lastName].filter(Boolean).join(' ') ||
    authUser?.fullName ||
    '';
  const headerUser = {
    initials: getUserInitials(fullName),
    shortName: getShortName(fullName),
    fullName,
    roleLabel: t('nav.verifiedAssistantRole'),
  };

  const assistantNavItems = [
    { label: t('nav.dashboard'), to: ROUTES.ASSISTANT_DASHBOARD, end: true },
    { label: t('nav.activeTasks'), to: ROUTES.ACTIVE_TASK, end: false },
    { label: t('nav.completionExpenses'), to: ROUTES.TASK_COMPLETION, end: false },
    { label: t('nav.earnings'), to: ROUTES.ASSISTANT_EARNINGS, end: false },
  ];

  const liveNotifications = (notifData?.items || []).map((item) => {
    const target = resolveNotificationTarget(item, 'ASSISTANT');
    return {
      id: item.id,
      title: item.title || item.body || item.message || '',
      time: item.createdAt ? formatDate(item.createdAt, { language: lang }) : '',
      unread: item.readAt == null,
      to: target?.to || ROUTES.ASSISTANT_DASHBOARD,
      state: target?.state,
    };
  });

  const assistantProfileLinks = [
    { label: t('nav.profileSettings'), to: ROUTES.ASSISTANT_PROFILE_SETTINGS, icon: Settings },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[var(--meshwari-paper)] text-[var(--meshwari-ink)]">
      <WorkspaceHeader
        homeRoute={ROUTES.ASSISTANT_DASHBOARD}
        roleBadge={t('nav.assistantRoleBadge')}
        navLabel={t('nav.assistantNav')}
        navItems={assistantNavItems}
        notifications={liveNotifications}
        unreadCount={unreadCount}
        onMarkAllRead={() => markAllReadMutation.mutate()}
        onMarkNotificationRead={(id) => markReadMutation.mutate(id)}
        user={headerUser}
        profileLinks={assistantProfileLinks}
        mobileFooterAction={{
          label: t('nav.profileSettings'),
          to: ROUTES.ASSISTANT_PROFILE_SETTINGS,
          primary: false,
        }}
        desktopBreakpoint="lg"
      />

      <main className="flex-1">
        <Outlet />
      </main>
    </div>
  );
}

export default AssistantLayout;
