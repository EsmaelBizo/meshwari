import { BellOff, CheckCircle2, RotateCcw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Button from '../../../../../components/ui/button';
import EmptyState from '../../../../../components/ui/empty-state';

/**
 * Contextual empty states reusing shared EmptyState primitive.
 */
export function NotificationsEmptyState({
  activeTab,
  searchQuery,
  activeCategory,
  onResetFilters,
}) {
  const { t } = useTranslation('dashboard');

  const isAllCaughtUp =
    activeTab === 'unread' &&
    searchQuery.trim().length === 0 &&
    activeCategory === 'all';

  return (
    <EmptyState
      icon={isAllCaughtUp ? CheckCircle2 : BellOff}
      title={
        isAllCaughtUp
          ? t('customerNotifications.empty.caughtUpTitle')
          : t('customerNotifications.empty.filteredTitle')
      }
      description={
        isAllCaughtUp
          ? t('customerNotifications.empty.caughtUpDescription')
          : t('customerNotifications.empty.filteredDescription')
      }
      action={
        <Button
          variant="outline"
          size="sm"
          onClick={onResetFilters}
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>
            {isAllCaughtUp
              ? t('customerNotifications.empty.caughtUpCta')
              : t('customerNotifications.empty.filteredCta')}
          </span>
        </Button>
      }
    />
  );
}

export default NotificationsEmptyState;
