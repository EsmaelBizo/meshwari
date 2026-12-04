import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  browseAssistants,
  getAssistantProfile,
  getMyAssistantServices,
  getMyAvailabilitySlots,
  setMyAssistantServices,
  setMyAvailabilitySlots,
  setMyAvailabilityStatus,
  updateMyAssistantProfile,
} from '../../services/api/assistants.api';
import { QUERY_KEYS } from '../../services/api/query-keys';
import { useAuthStore } from '../../store/auth-store';

export function useBrowseAssistants(params = {}, options = {}) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return useQuery({
    queryKey: QUERY_KEYS.assistants.list(params),
    queryFn: () => browseAssistants(params),
    enabled: isAuthenticated && (options.enabled ?? true),
    ...options,
  });
}

export function useAssistantProfile(id, options = {}) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return useQuery({
    queryKey: QUERY_KEYS.assistants.detail(id),
    queryFn: () => getAssistantProfile(id),
    enabled: isAuthenticated && Boolean(id) && (options.enabled ?? true),
    ...options,
  });
}

export function useMyAssistantServices(options = {}) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return useQuery({
    queryKey: QUERY_KEYS.assistants.meServices,
    queryFn: getMyAssistantServices,
    enabled: isAuthenticated && (options.enabled ?? true),
    ...options,
  });
}

export function useMyAvailabilitySlots(options = {}) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return useQuery({
    queryKey: QUERY_KEYS.assistants.meAvailabilitySlots,
    queryFn: getMyAvailabilitySlots,
    enabled: isAuthenticated && (options.enabled ?? true),
    ...options,
  });
}

export function useUpdateMyAssistantProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateMyAssistantProfile,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.users.me });
    },
  });
}

export function useSetMyAssistantServices() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: setMyAssistantServices,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.assistants.meServices });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.users.me });
    },
  });
}

export function useSetMyAvailabilitySlots() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: setMyAvailabilitySlots,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.assistants.meAvailabilitySlots,
      });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.users.me });
    },
  });
}

export function useSetMyAvailabilityStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: setMyAvailabilityStatus,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.users.me });
      queryClient.invalidateQueries({ queryKey: ['assistants'] });
    },
  });
}
