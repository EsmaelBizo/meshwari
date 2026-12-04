import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  getNotificationPreferences,
  getUnreadNotificationCount,
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  updateNotificationPreferences,
} from '../../services/api/notifications.api';
import { QUERY_KEYS } from '../../services/api/query-keys';
import { useAuthStore } from '../../store/auth-store';

export function useNotificationsList(params = {}, options = {}) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return useQuery({
    queryKey: QUERY_KEYS.notifications.list(params),
    queryFn: () => listNotifications(params),
    enabled: isAuthenticated && (options.enabled ?? true),
    ...options,
  });
}

export function useUnreadNotificationCount(options = {}) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return useQuery({
    queryKey: QUERY_KEYS.notifications.unreadCount,
    queryFn: getUnreadNotificationCount,
    enabled: isAuthenticated && (options.enabled ?? true),
    refetchInterval: 30000,
    ...options,
  });
}

export function useNotificationPreferences(options = {}) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return useQuery({
    queryKey: QUERY_KEYS.notifications.preferences,
    queryFn: getNotificationPreferences,
    enabled: isAuthenticated && (options.enabled ?? true),
    ...options,
  });
}

export function useUpdateNotificationPreferences() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateNotificationPreferences,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.notifications.preferences,
      });
    },
  });
}

export function useMarkNotificationRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: markNotificationRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });
}

export function useMarkAllNotificationsRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: markAllNotificationsRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });
}
