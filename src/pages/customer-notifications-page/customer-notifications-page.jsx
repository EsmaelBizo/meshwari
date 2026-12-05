import { X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Reveal from '../../components/shared/reveal';
import { useReducedMotion } from '../../hooks/use-reduced-motion';
import { useNotifications } from './hooks/use-notifications';
import NotificationDetailDrawer from './sections/notification-detail-drawer/notification-detail-drawer';
import NotificationsFeedSection from './sections/notifications-feed-section/notifications-feed-section';
import NotificationsHeaderSection from './sections/notifications-header-section/notifications-header-section';

/**
 * CustomerNotificationsPage — Meshwari Customer Notifications interface
 * rendered inside CustomerLayout.
 */
export function CustomerNotificationsPage({ onNavigateToRoute }) {
  const { t } = useTranslation('dashboard');
  const prefersReducedMotion = useReducedMotion();
  const {
    filteredNotifications,
    groupedNotifications,
    totalCount,
    unreadCount,
    searchQuery,
    setSearchQuery,
    activeTab,
    setActiveTab,
    activeCategory,
    setActiveCategory,
    hasActiveFilters,
    selectedNotification,
    feedback,
    toggleReadStatus,
    markAllAsRead,
    dismissFeedback,
    closeNotificationDetail,
    openNotification,
    resetFilters,
  } = useNotifications({ onNavigateToRoute });

  const handleOpenNotification = (id) => {
    const notification = filteredNotifications.find((item) => item.id === id);
    if (notification) openNotification(notification);
  };

  const handleBackToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  return (
    <div
      id="notifications-top"
      className="bg-[var(--color-background)] text-[var(--color-text-primary)]"
    >
      <div className="msw-container py-5 sm:py-6 lg:py-7">
        <div className="space-y-6">
          <NotificationsHeaderSection
            unreadCount={unreadCount}
            onMarkAllAsRead={markAllAsRead}
          />

          <Reveal>
            <NotificationsFeedSection
              groupedNotifications={groupedNotifications}
              visibleCount={filteredNotifications.length}
              totalCount={totalCount}
              unreadCount={unreadCount}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              activeTab={activeTab}
              onTabChange={setActiveTab}
              activeCategory={activeCategory}
              onCategoryChange={setActiveCategory}
              hasActiveFilters={hasActiveFilters}
              onOpenDetail={handleOpenNotification}
              onToggleRead={toggleReadStatus}
              onResetFilters={resetFilters}
              onBackToTop={handleBackToTop}
            />
          </Reveal>
        </div>
      </div>

      <NotificationDetailDrawer
        notification={selectedNotification}
        onClose={closeNotificationDetail}
      />

      {/* Accessible Live Feedback Toast with Undo */}
      {feedback && (
        <div
          role="status"
          aria-live="polite"
          className="fixed inset-x-4 bottom-4 z-50 mx-auto flex max-w-md items-center justify-between gap-3 rounded-2xl border border-[var(--color-primary-border)]/40 bg-[var(--color-brand-surface)] px-4 py-3 text-sm text-white shadow-[var(--shadow-lg)] sm:inset-x-auto sm:end-6 sm:bottom-6"
        >
          <p className="leading-snug">{feedback.message}</p>
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={dismissFeedback}
              aria-label={t('customerNotifications.toast.dismissAria')}
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-white/75 transition-colors hover:bg-white/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default CustomerNotificationsPage;
