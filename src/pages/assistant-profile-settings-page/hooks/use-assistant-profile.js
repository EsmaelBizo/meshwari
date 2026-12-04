import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../../constants/route-name';
import { useLogout } from '../../../hooks/auth/use-logout';
import { useLogoutOthers } from '../../../hooks/auth/use-logout-others';
import { useSessions } from '../../../hooks/auth/use-sessions';
import {
  useMyAssistantServices,
  useSetMyAssistantServices,
  useUpdateMyAssistantProfile,
} from '../../../hooks/assistants/use-assistants';
import { useActiveCategories } from '../../../hooks/categories/use-categories';
import {
  useNotificationPreferences,
  useUpdateNotificationPreferences,
} from '../../../hooks/notifications/use-notifications-api';
import {
  useChangeMyPassword,
  useMyProfile,
  useUpdateMyProfile,
} from '../../../hooks/users/use-my-profile';
import { useAuthStore } from '../../../store/auth-store';
import {
  INITIAL_ASSISTANT_PROFILE,
  INITIAL_NOTIFICATION_PREFERENCES,
  INITIAL_SERVICE_PREFERENCES,
  INITIAL_WORK_AREA,
} from '../data/assistant-profile-data';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^[+]?[\d\s().-]{7,20}$/;

function buildProfileFromApi(authUser, myProfile) {
  const source = myProfile || authUser || {};
  const assistantProfile = myProfile?.assistantProfile || {};

  const parts = String(authUser?.fullName || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const firstName = source.firstName || parts[0] || '';
  const lastName = source.lastName || parts.slice(1).join(' ') || '';

  return {
    ...INITIAL_ASSISTANT_PROFILE,
    firstName,
    lastName,
    phone: source.phone || authUser?.phone || '',
    preferredLanguage: source.preferredLanguage || INITIAL_ASSISTANT_PROFILE.preferredLanguage,
    city: assistantProfile.city || INITIAL_ASSISTANT_PROFILE.city,
  };
}

function validateProfileDraft(draft) {
  const errors = {};

  if (!draft.firstName.trim()) {
    errors.firstName = 'firstNameRequired';
  }

  if (!draft.lastName.trim()) {
    errors.lastName = 'lastNameRequired';
  }

  if (draft.email.trim() && !EMAIL_PATTERN.test(draft.email.trim())) {
    errors.email = 'emailInvalid';
  }

  if (!draft.phone.trim()) {
    errors.phone = 'phoneRequired';
  } else if (!PHONE_PATTERN.test(draft.phone.trim())) {
    errors.phone = 'phoneInvalid';
  }

  return errors;
}

export function useAssistantProfile() {
  const navigate = useNavigate();
  const { i18n } = useTranslation();
  const authUser = useAuthStore((state) => state.user);

  const myProfileQuery = useMyProfile();
  const updateMyProfileMutation = useUpdateMyProfile();
  const updateAssistantProfileMutation = useUpdateMyAssistantProfile();
  const changePasswordMutation = useChangeMyPassword();
  const notifPrefsQuery = useNotificationPreferences();
  const updateNotifPrefsMutation = useUpdateNotificationPreferences();
  const myServicesQuery = useMyAssistantServices();
  const categoriesQuery = useActiveCategories();
  const setMyServicesMutation = useSetMyAssistantServices();

  const sessionsQuery = useSessions();
  const logoutMutation = useLogout();
  const logoutOthersMutation = useLogoutOthers();

  const resolvedInitialProfile = useMemo(
    () => buildProfileFromApi(authUser, myProfileQuery.data),
    [authUser, myProfileQuery.data]
  );

  const [savedProfile, setSavedProfile] = useState(resolvedInitialProfile);
  const [profileDraft, setProfileDraft] = useState(resolvedInitialProfile);
  const [fieldErrors, setFieldErrors] = useState({});

  const [workAreaOverride, setWorkAreaOverride] = useState(null);
  const [activeModal, setActiveModal] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const toastTimerRef = useRef(null);

  useEffect(() => {
    setSavedProfile((prev) => ({
      ...prev,
      ...resolvedInitialProfile,
    }));
    setProfileDraft((prev) => ({
      ...prev,
      ...resolvedInitialProfile,
    }));
  }, [resolvedInitialProfile]);

  const showFeedback = useCallback((messageKey, tone = 'success', messageParams = {}) => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setFeedback({ id: Date.now(), messageKey, messageParams, tone });
    toastTimerRef.current = window.setTimeout(() => {
      setFeedback(null);
    }, 4500);
  }, []);

  const dismissFeedback = useCallback(() => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setFeedback(null);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const services = useMemo(() => {
    const allCategories = categoriesQuery.data || [];
    const myServices = myServicesQuery.data || [];
    if (allCategories.length === 0) {
      return INITIAL_SERVICE_PREFERENCES;
    }
    const activeIds = new Set(
      myServices.map((item) => Number(item.categoryId ?? item.id))
    );
    return allCategories.map((cat) => ({
      id: String(cat.id),
      categoryId: Number(cat.id),
      title: cat.name,
      titleKey: 'assistant.services.customTitle',
      enabled: activeIds.has(Number(cat.id)),
    }));
  }, [categoriesQuery.data, myServicesQuery.data]);

  const workArea = useMemo(() => {
    if (workAreaOverride) return workAreaOverride;
    const apiWorkArea = myProfileQuery.data?.assistantProfile?.workArea;
    if (apiWorkArea) {
      return {
        ...INITIAL_WORK_AREA,
        primaryArea: apiWorkArea,
      };
    }
    return INITIAL_WORK_AREA;
  }, [workAreaOverride, myProfileQuery.data]);

  const notifications = useMemo(() => {
    const prefs = notifPrefsQuery.data || {};
    return INITIAL_NOTIFICATION_PREFERENCES.map((item) => {
      if (item.id === 'new-offers' && typeof prefs.taskOffers === 'boolean') {
        return { ...item, enabled: prefs.taskOffers };
      }
      if (item.id === 'task-updates' && typeof prefs.taskStatus === 'boolean') {
        return { ...item, enabled: prefs.taskStatus };
      }
      if (item.id === 'payout-updates' && typeof prefs.productUpdates === 'boolean') {
        return { ...item, enabled: prefs.productUpdates };
      }
      return item;
    });
  }, [notifPrefsQuery.data]);

  const isProfileDirty = useMemo(() => {
    return (
      profileDraft.firstName !== savedProfile.firstName ||
      profileDraft.lastName !== savedProfile.lastName ||
      profileDraft.preferredLanguage !== savedProfile.preferredLanguage ||
      profileDraft.city !== savedProfile.city
    );
  }, [profileDraft, savedProfile]);

  const updateProfileField = useCallback((field, value) => {
    setProfileDraft((prev) => ({ ...prev, [field]: value }));
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }, []);

  const resetProfileDraft = useCallback(() => {
    setProfileDraft((prev) => ({
      ...savedProfile,
      avatarThemeId: prev.avatarThemeId,
      avatarImageUrl: prev.avatarImageUrl,
    }));
    setFieldErrors({});
    showFeedback('assistant.feedback.editsDiscarded', 'info');
  }, [savedProfile, showFeedback]);

  const saveProfileChanges = useCallback(async () => {
    const errors = validateProfileDraft(profileDraft);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      showFeedback('assistant.feedback.fixHighlightedFields', 'error');
      return false;
    }

    try {
      const firstName = profileDraft.firstName.trim();
      const lastName = profileDraft.lastName.trim();
      const preferredLanguage =
        profileDraft.preferredLanguage || i18n.resolvedLanguage || 'en';
      const city = profileDraft.city.trim();

      await updateMyProfileMutation.mutateAsync({
        firstName,
        lastName,
        preferredLanguage,
      });

      if (city && city !== savedProfile.city) {
        await updateAssistantProfileMutation.mutateAsync({ city });
      }

      const normalized = {
        ...profileDraft,
        firstName,
        lastName,
        city,
        preferredLanguage,
      };
      setSavedProfile(normalized);
      setProfileDraft(normalized);
      setFieldErrors({});
      showFeedback('assistant.feedback.profileSavedLocal', 'success');
      return true;
    } catch {
      showFeedback('common:errors.generic', 'error');
      return false;
    }
  }, [
    i18n.resolvedLanguage,
    profileDraft,
    savedProfile.city,
    showFeedback,
    updateAssistantProfileMutation,
    updateMyProfileMutation,
  ]);

  const updateAvatar = useCallback(
    ({ avatarThemeId, avatarImageUrl }) => {
      setSavedProfile((prev) => ({
        ...prev,
        avatarThemeId,
        avatarImageUrl,
      }));
      setProfileDraft((prev) => ({
        ...prev,
        avatarThemeId,
        avatarImageUrl,
      }));
      setActiveModal(null);
      showFeedback('assistant.feedback.appearanceUpdated', 'success');
    },
    [showFeedback]
  );

  const toggleService = useCallback(
    async (serviceId) => {
      const target = services.find((item) => item.id === serviceId);
      if (!target || !target.categoryId) return;

      const nextEnabledIds = services
        .filter((item) =>
          item.id === serviceId ? !item.enabled : item.enabled
        )
        .map((item) => item.categoryId);

      try {
        await setMyServicesMutation.mutateAsync(nextEnabledIds);
        showFeedback(
          !target.enabled
            ? 'assistant.feedback.serviceEnabled'
            : 'assistant.feedback.servicePaused',
          'info',
          { serviceKey: target.title || target.titleKey }
        );
      } catch {
        showFeedback('common:errors.generic', 'error');
      }
    },
    [services, setMyServicesMutation, showFeedback]
  );

  const saveWorkArea = useCallback(
    async (nextWorkArea) => {
      try {
        await updateAssistantProfileMutation.mutateAsync({
          workArea: nextWorkArea.primaryArea,
        });
        setWorkAreaOverride(nextWorkArea);
        setActiveModal(null);
        showFeedback('assistant.feedback.workAreaUpdated', 'success');
      } catch {
        showFeedback('common:errors.generic', 'error');
      }
    },
    [showFeedback, updateAssistantProfileMutation]
  );

  const toggleNotification = useCallback(
    async (notificationId) => {
      const current = notifPrefsQuery.data || {
        taskOffers: true,
        taskStatus: true,
        productUpdates: false,
      };
      const nextPayload = {
        taskOffers: Boolean(current.taskOffers ?? true),
        taskStatus: Boolean(current.taskStatus ?? true),
        productUpdates: Boolean(current.productUpdates ?? false),
      };

      if (notificationId === 'new-offers') {
        nextPayload.taskOffers = !nextPayload.taskOffers;
      } else if (notificationId === 'task-updates') {
        nextPayload.taskStatus = !nextPayload.taskStatus;
      } else if (notificationId === 'payout-updates') {
        nextPayload.productUpdates = !nextPayload.productUpdates;
      }

      try {
        await updateNotifPrefsMutation.mutateAsync(nextPayload);
        const target = notifications.find((item) => item.id === notificationId);
        const nextEnabled = target ? !target.enabled : true;
        showFeedback(
          nextEnabled
            ? 'assistant.feedback.notificationOn'
            : 'assistant.feedback.notificationOff',
          'info',
          { notificationKey: target?.titleKey || '' }
        );
      } catch {
        showFeedback('common:errors.generic', 'error');
      }
    },
    [notifPrefsQuery.data, notifications, showFeedback, updateNotifPrefsMutation]
  );

  const handlePasswordChange = useCallback(
    async ({ oldPassword, newPassword }) => {
      await changePasswordMutation.mutateAsync({ oldPassword, newPassword });
      setActiveModal(null);
      showFeedback('assistant.feedback.passwordValidated', 'success');
    },
    [changePasswordMutation, showFeedback]
  );

  const revokeOtherSessions = useCallback(async () => {
    if (logoutOthersMutation.isPending) return;
    try {
      await logoutOthersMutation.mutateAsync();
      showFeedback('assistant.feedback.otherSessionsSignedOut', 'success');
    } catch {
      showFeedback('assistant.feedback.otherSessionsError', 'error');
    }
  }, [logoutOthersMutation, showFeedback]);

  const confirmSignOut = useCallback(async () => {
    if (logoutMutation.isPending) return;
    const result = await logoutMutation.mutateAsync();
    setActiveModal(null);
    navigate(ROUTES.LOGIN, {
      replace: true,
      state: result?.serverLoggedOut === false ? { logoutWarning: true } : undefined,
    });
  }, [logoutMutation, navigate]);

  return {
    savedProfile,
    profileDraft,
    fieldErrors,
    isProfileDirty,
    isSavingProfile:
      updateMyProfileMutation.isPending ||
      updateAssistantProfileMutation.isPending,
    services,
    workArea,
    notifications,
    sessions: sessionsQuery.data || [],
    isSessionsLoading: sessionsQuery.isLoading,
    sessionsError: sessionsQuery.error || null,
    refetchSessions: sessionsQuery.refetch,
    isLoggingOutOthers: logoutOthersMutation.isPending,
    isLoggingOut: logoutMutation.isPending,
    isChangingPassword: changePasswordMutation.isPending,
    activeModal,
    feedback,
    setActiveModal,
    dismissFeedback,
    updateProfileField,
    resetProfileDraft,
    saveProfileChanges,
    updateAvatar,
    toggleService,
    saveWorkArea,
    toggleNotification,
    handlePasswordChange,
    revokeOtherSessions,
    confirmSignOut,
  };
}
