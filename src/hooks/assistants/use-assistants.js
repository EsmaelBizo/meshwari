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
import { getMyProfile } from '../../services/api/users.api';
import { useAuthStore } from '../../store/auth-store';

const VALID_EXPERIENCE_LEVELS = new Set([
  'JUST_STARTING',
  'SOME_EXPERIENCE',
  'EXPERIENCED',
]);

function buildAssistantProfilePayload(payload = {}, existing = {}) {
  const rawExperience = payload.experienceLevel ?? existing.experienceLevel;
  const experienceLevel = VALID_EXPERIENCE_LEVELS.has(rawExperience)
    ? rawExperience
    : 'JUST_STARTING';

  const rawExtra =
    payload.extraServices !== undefined
      ? payload.extraServices
      : existing.extraServices;
  const extraServices = Array.isArray(rawExtra)
    ? rawExtra
        .map((item) => String(item ?? '').trim())
        .filter(Boolean)
        .slice(0, 20)
    : [];

  const rawImageUrl = payload.imageUrl ?? existing.imageUrl ?? '';
  const imageUrl =
    typeof rawImageUrl === 'string' ? rawImageUrl.trim().slice(0, 2048) : '';

  const rawWorkArea = payload.workArea ?? existing.workArea ?? '';
  const workArea =
    typeof rawWorkArea === 'string' ? rawWorkArea.trim().slice(0, 255) : '';

  const rawBio = payload.bio ?? existing.bio ?? '';
  const bio = typeof rawBio === 'string' ? rawBio.trim() : '';

  const rawCity = payload.city ?? existing.city ?? '';
  const city = typeof rawCity === 'string' ? rawCity.trim() : '';

  const rawDob = payload.dateOfBirth ?? existing.dateOfBirth ?? '';
  const dateOfBirth =
    typeof rawDob === 'string' && rawDob.trim()
      ? rawDob.trim().slice(0, 10)
      : undefined;

  const fullPayload = {
    bio,
    city,
    experienceLevel,
    extraServices,
    imageUrl,
    workArea,
  };

  if (dateOfBirth) {
    fullPayload.dateOfBirth = dateOfBirth;
  }

  return fullPayload;
}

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
    mutationFn: async (payload = {}) => {
      let userData = queryClient.getQueryData(QUERY_KEYS.users.me);
      if (!userData) {
        try {
          userData = await queryClient.fetchQuery({
            queryKey: QUERY_KEYS.users.me,
            queryFn: getMyProfile,
          });
        } catch {
          userData = {};
        }
      }
      const existingProfile = userData?.assistantProfile || {};
      const fullPayload = buildAssistantProfilePayload(payload, existingProfile);
      return updateMyAssistantProfile(fullPayload);
    },
    onSuccess: (updated) => {
      if (updated && typeof updated === 'object') {
        queryClient.setQueryData(QUERY_KEYS.users.me, (prev) =>
          prev
            ? {
                ...prev,
                assistantProfile: {
                  ...(prev.assistantProfile || {}),
                  ...updated,
                },
              }
            : prev
        );
      }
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
