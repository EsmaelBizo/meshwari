import { Search, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Badge from '../../../../../components/ui/badge';
import {
  NOTIFICATION_CATEGORIES,
  NOTIFICATION_TABS,
} from '../../../data/notifications-data';

/**
 * Top toolbar inside the main notifications card.
 */
export function NotificationsToolbar({
  totalCount,
  unreadCount,
  searchQuery,
  onSearchChange,
  activeTab,
  onTabChange,
  activeCategory,
  onCategoryChange,
}) {
  const { t } = useTranslation('dashboard');

  return (
    <div className="border-b border-[var(--color-divider)] px-4 pt-5 pb-0 sm:px-6 sm:pt-6">
      {/* Card Header Row */}
      <div className="flex flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="msw-card-title text-[17px] sm:text-[18px]">
            {t('customerNotifications.toolbar.cardTitle')}
          </h2>
          <Badge
            intent="neutral"
            size="sm"
            aria-label={t('customerNotifications.toolbar.totalAria', {
              count: totalCount,
            })}
          >
            <span className="msw-num">{totalCount}</span>
          </Badge>
        </div>
        <p className="text-[13px] sm:text-sm text-[var(--color-text-muted)]">
          {t('customerNotifications.toolbar.cardSubtitle')}
        </p>
      </div>

      {/* Search Input */}
      <div className="mt-4">
        <label htmlFor="notifications-search-input" className="sr-only">
          {t('customerNotifications.toolbar.searchLabel')}
        </label>
        <div className="relative">
          <Search
            className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-subtle)]"
            aria-hidden="true"
          />
          <input
            id="notifications-search-input"
            type="search"
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder={t('customerNotifications.toolbar.searchPlaceholder')}
            autoComplete="off"
            className="h-[42px] w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-background-secondary)] ps-10 pe-10 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-subtle)] transition-colors hover:border-[var(--color-primary-border)]/50 focus:border-[var(--color-primary-border)] focus:bg-[var(--color-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--color-focus-ring)]/15"
          />
          {searchQuery.length > 0 && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label={t('customerNotifications.toolbar.clearSearchAria')}
              className="absolute end-2.5 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-primary-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Tabs + Category Filters Row */}
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {/* All / Unread Tabs */}
        <div
          role="tablist"
          aria-label={t('customerNotifications.toolbar.tabsLabel')}
          className="flex items-center gap-5 border-b border-[var(--color-divider)] sm:border-b-0"
        >
          {NOTIFICATION_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            const count = tab.id === 'all' ? totalCount : unreadCount;

            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`notifications-tab-${tab.id}`}
                aria-selected={isActive}
                onClick={() => onTabChange(tab.id)}
                className={`relative inline-flex items-center gap-2 rounded-t pb-3 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] focus-visible:ring-offset-2 cursor-pointer ${
                  isActive
                    ? 'text-[var(--color-primary-text)]'
                    : 'text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]'
                }`}
              >
                <span>{t(tab.labelKey)}</span>
                <span
                  className={`inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full px-1.5 text-[11px] font-semibold msw-num ${
                    isActive
                      ? 'bg-[var(--color-primary-soft)] text-[var(--color-primary-text)]'
                      : 'bg-[var(--color-surface-muted)] text-[var(--color-text-muted)]'
                  }`}
                >
                  {count}
                </span>
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-[var(--color-primary)]"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Category Filter Pills */}
        <div
          role="group"
          aria-label={t('customerNotifications.toolbar.categoriesLabel')}
          className="flex items-center gap-1.5 overflow-x-auto pb-3 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {NOTIFICATION_CATEGORIES.map((category) => {
            const isSelected = activeCategory === category.id;
            return (
              <button
                key={category.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onCategoryChange(category.id)}
                className={`shrink-0 rounded-full border px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] focus-visible:ring-offset-1 cursor-pointer ${
                  isSelected
                    ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-[var(--color-primary-foreground)]'
                    : 'border-[var(--color-border)] bg-[var(--color-background-secondary)] text-[var(--color-text-secondary)] hover:border-[var(--color-primary-border)]/50 hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-primary-text)]'
                }`}
              >
                {t(category.labelKey)}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default NotificationsToolbar;
