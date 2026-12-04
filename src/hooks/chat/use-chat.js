import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  listChatRooms,
  listTaskMessages,
  markTaskMessagesRead,
  sendTaskMessage,
} from '../../services/api/chat.api';
import { QUERY_KEYS } from '../../services/api/query-keys';
import { useAuthStore } from '../../store/auth-store';

export function useChatRooms(params = {}, options = {}) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return useQuery({
    queryKey: QUERY_KEYS.chat.rooms(params),
    queryFn: () => listChatRooms(params),
    enabled: isAuthenticated && (options.enabled ?? true),
    ...options,
  });
}

export function useTaskMessages(taskId, params = {}, options = {}) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return useQuery({
    queryKey: QUERY_KEYS.chat.messages(taskId, params),
    queryFn: () => listTaskMessages(taskId, params),
    enabled: isAuthenticated && Boolean(taskId) && (options.enabled ?? true),
    ...options,
  });
}

export function useSendTaskMessage(taskId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (content) => sendTaskMessage(taskId, content),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['chat', 'messages', String(taskId)],
      });
      queryClient.invalidateQueries({ queryKey: ['chat', 'rooms'] });
    },
  });
}

export function useMarkTaskMessagesRead(taskId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => markTaskMessagesRead(taskId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['chat', 'rooms'] });
    },
  });
}
