import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotificationsList,
} from '../../../hooks/notifications/use-notifications-api';
import { formatDate } from '../../../i18n/formatters';

function mapApiNotification(item, lang) {
  const createdAt = item.createdAt ? new Date(item.createdAt) : new Date();
  const isToday = createdAt.toDateString() === new Date().toDateString();
  const type = String(item.type || item.category || 'task').toLowerCase();
  const category = type.includes('pay')
    ? 'payment'
    : type.includes('offer')
      ? 'offers'
      : 'booking';

  return {
    id: item.id,
    i18nKey: item.i18nKey || 'generic',
    rawTitle: item.title || '',
    rawDescription: item.message || item.body || '',
    rawTimestamp: item.createdAt ? formatDate(item.createdAt, { language: lang }) : '',
    category,
    group: isToday ? 'today' : 'earlier',
    unread: item.readAt == null,
    referenceId: item.taskId ? `MW-${item.taskId}` : item.referenceId || '',
    detail: item.detail || {},
    raw: item,
  };
}

/**
 * CustomerNotificationsPage hook connected to GET /notifications,
 * PATCH /notifications/:id/read, and PATCH /notifications/read-all.
 */
export function useNotifications() {
  const { t, i18n } = useTranslation('dashboard');
  const lang = i18n.resolvedLanguage || i18n.language;

  const notificationsQuery = useNotificationsList({ page: 1, limit: 50 });
  const markReadMutation = useMarkNotificationRead();
  const markAllReadMutation = useMarkAllNotificationsRead();

  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [activeCategory, setActiveCategory] = useState('all');
  const [selectedNotificationId, setSelectedNotificationId] = useState(null);
  const [confirmedOfferIds, setConfirmedOfferIds] = useState([]);
  const [feedback, setFeedback] = useState(null);

  const feedbackTimerRef = useRef(null);

  const notifications = useMemo(
    () => (notificationsQuery.data?.items || []).map((item) => mapApiNotification(item, lang)),
    [notificationsQuery.data, lang]
  );

  const showFeedback = useCallback((message) => {
    if (feedbackTimerRef.current) {
      clearTimeout(feedbackTimerRef.current);
    }
    setFeedback({ message, allowUndo: false });
    feedbackTimerRef.current = setTimeout(() => {
      setFeedback(null);
    }, 5000);
  }, []);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) {
        clearTimeout(feedbackTimerRef.current);
      }
    };
  }, []);

  const totalCount = notifications.length;

  const unreadCount = useMemo(
    () => notifications.filter((item) => item.unread).length,
    [notifications]
  );

  const filteredNotifications = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return notifications.filter((item) => {
      if (activeTab === 'unread' && !item.unread) {
        return false;
      }

      if (activeCategory !== 'all' && item.category !== activeCategory) {
        return false;
      }

      if (!normalizedQuery) {
        return true;
      }

      const searchableText = [
        item.rawTitle,
        item.rawDescription,
        item.rawTimestamp,
        item.referenceId,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return searchableText.includes(normalizedQuery);
    });
  }, [notifications, activeTab, activeCategory, searchQuery]);

  const groupedNotifications = useMemo(() => {
    const today = [];
    const earlier = [];

    filteredNotifications.forEach((item) => {
      if (item.group === 'today') {
        today.push(item);
      } else {
        earlier.push(item);
      }
    });

    const groups = [];
    if (today.length > 0) {
      groups.push({ id: 'today', items: today });
    }
    if (earlier.length > 0) {
      groups.push({ id: 'earlier', items: earlier });
    }

    return groups;
  }, [filteredNotifications]);

  const selectedNotification = useMemo(
    () =>
      notifications.find((item) => item.id === selectedNotificationId) || null,
    [notifications, selectedNotificationId]
  );

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    activeTab !== 'all' ||
    activeCategory !== 'all';

  const markAsRead = useCallback(
    (id) => {
      markReadMutation.mutate(id);
    },
    [markReadMutation]
  );

  const toggleReadStatus = useCallback(
    (id) => {
      const target = notifications.find((item) => item.id === id);
      if (target?.unread) {
        markReadMutation.mutate(id);
      }
    },
    [markReadMutation, notifications]
  );

  const markAllAsRead = useCallback(async () => {
    if (unreadCount === 0) return;
    await markAllReadMutation.mutateAsync();
    showFeedback(t('customerNotifications.feedback.allMarkedRead'));
  }, [markAllReadMutation, showFeedback, t, unreadCount]);

  const undoMarkAllRead = useCallback(() => {
    setFeedback(null);
  }, []);

  const openNotification = useCallback(
    (notification) => {
      if (notification?.unread) {
        markReadMutation.mutate(notification.id);
      }
      setSelectedNotificationId(notification?.id ?? null);
    },
    [markReadMutation]
  );

  const closeNotificationDetail = useCallback(() => {
    setSelectedNotificationId(null);
  }, []);

  const confirmAssistantOffer = useCallback((id) => {
    setConfirmedOfferIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  }, []);

  const resetFilters = useCallback(() => {
    setSearchQuery('');
    setActiveTab('all');
    setActiveCategory('all');
  }, []);

  return {
    notifications,
    filteredNotifications,
    groupedNotifications,
    totalCount,
    unreadCount,
    isLoading: notificationsQuery.isLoading,
    searchQuery,
    setSearchQuery,
    activeTab,
    setActiveTab,
    activeCategory,
    setActiveCategory,
    hasActiveFilters,
    selectedNotification,
    confirmedOfferIds,
    feedback,
    dismissFeedback: () => setFeedback(null),
    openNotification,
    closeNotificationDetail,
    markAsRead,
    toggleReadStatus,
    markAllAsRead,
    undoMarkAllRead,
    confirmAssistantOffer,
    resetFilters,
  };
}

export default useNotifications;
