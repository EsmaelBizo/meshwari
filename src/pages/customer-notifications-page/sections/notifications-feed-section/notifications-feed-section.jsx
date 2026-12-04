import Card from '../../../../components/ui/card';
import NotificationGroup from './components/notification-group';
import NotificationsEmptyState from './components/notifications-empty-state';
import NotificationsFooter from './components/notifications-footer';
import NotificationsToolbar from './components/notifications-toolbar';

/**
 * Main notifications card container combining search, tabs, category filters,
 * time-grouped notification items, contextual empty states, and card footer.
 */
export function NotificationsFeedSection({
  groupedNotifications,
  visibleCount,
  totalCount,
  unreadCount,
  searchQuery,
  onSearchChange,
  activeTab,
  onTabChange,
  activeCategory,
  onCategoryChange,
  hasActiveFilters,
  confirmedOfferIds,
  onOpenDetail,
  onToggleRead,
  onResetFilters,
  onBackToTop,
}) {
  return (
    <Card
      as="section"
      padding="none"
      className="overflow-hidden"
    >
      <NotificationsToolbar
        totalCount={totalCount}
        unreadCount={unreadCount}
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
        activeTab={activeTab}
        onTabChange={onTabChange}
        activeCategory={activeCategory}
        onCategoryChange={onCategoryChange}
      />

      <div
        role="tabpanel"
        aria-labelledby={`notifications-tab-${activeTab}`}
        className="space-y-6 px-4 py-5 sm:px-6 sm:py-6"
      >
        {groupedNotifications.length > 0 ? (
          groupedNotifications.map((group) => (
            <NotificationGroup
              key={group.id}
              groupId={group.id}
              items={group.items}
              confirmedOfferIds={confirmedOfferIds}
              onOpenDetail={onOpenDetail}
              onToggleRead={onToggleRead}
            />
          ))
        ) : (
          <NotificationsEmptyState
            activeTab={activeTab}
            searchQuery={searchQuery}
            activeCategory={activeCategory}
            onResetFilters={onResetFilters}
          />
        )}
      </div>

      <NotificationsFooter
        visibleCount={visibleCount}
        totalCount={totalCount}
        hasActiveFilters={hasActiveFilters}
        onBackToTop={onBackToTop}
      />
    </Card>
  );
}

export default NotificationsFeedSection;
