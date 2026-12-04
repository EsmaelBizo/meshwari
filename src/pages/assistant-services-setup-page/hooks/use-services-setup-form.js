import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  useSetMyAssistantServices,
  useUpdateMyAssistantProfile,
} from '../../../hooks/assistants/use-assistants';
import { useActiveCategories } from '../../../hooks/categories/use-categories';
import { getLocalizedApiErrorMessage } from '../../../services/api/error-handler';
import { useAuthStore } from '../../../store/auth-store';
import {
  ALL_SERVICES,
  EXPERIENCE_LEVELS,
} from '../data/services-setup-data';

const EXPERIENCE_TO_API = {
  'just-starting-out': 'JUST_STARTING',
  'under-1-year': 'SOME_EXPERIENCE',
  '1-to-3-years': 'EXPERIENCED',
  '3-plus-years': 'EXPERIENCED',
};

function mapServiceIdToCategoryId(serviceId, categories = []) {
  if (/^\d+$/.test(String(serviceId))) {
    return Number(serviceId);
  }
  const normalized = String(serviceId).toLowerCase();
  const match = categories.find((cat) => {
    const name = String(cat.name || '').toLowerCase();
    if (normalized.includes('shop') && name.includes('shop')) return true;
    if (normalized.includes('pickup') && (name.includes('pickup') || name.includes('deliver'))) {
      return true;
    }
    return name === normalized;
  });
  return match ? Number(match.id) : null;
}

/**
 * Form state and backend integration for AssistantServicesSetupPage (Step 4 of 6).
 * Connects to GET /categories, PUT /assistants/me/services, and PATCH /assistants/me.
 */
export function useServicesSetupForm({ onContinue } = {}) {
  const { t } = useTranslation(['dashboard', 'common']);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const categoriesQuery = useActiveCategories();
  const setServicesMutation = useSetMyAssistantServices();
  const updateProfileMutation = useUpdateMyAssistantProfile();

  const [selectedServiceIds, setSelectedServiceIds] = useState([]);
  const [customServices, setCustomServices] = useState([]);
  const [customServiceInput, setCustomServiceInput] = useState('');
  const [experienceLevel, setExperienceLevel] = useState(
    EXPERIENCE_LEVELS[0].value
  );
  const [validationErrorKey, setValidationErrorKey] = useState('');
  const [apiError, setApiError] = useState('');
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [showBackNotice, setShowBackNotice] = useState(false);

  const toggleService = (serviceId) => {
    setSelectedServiceIds((prev) => {
      const next = prev.includes(serviceId)
        ? prev.filter((id) => id !== serviceId)
        : [...prev, serviceId];
      if (next.length > 0 && validationErrorKey) {
        setValidationErrorKey('');
      }
      return next;
    });
    if (showBackNotice) setShowBackNotice(false);
  };

  const selectAllServices = () => {
    setSelectedServiceIds(ALL_SERVICES.map((service) => service.id));
    if (validationErrorKey) setValidationErrorKey('');
    if (showBackNotice) setShowBackNotice(false);
  };

  const clearServices = () => {
    setSelectedServiceIds([]);
  };

  const addCustomService = (rawValue = customServiceInput) => {
    const entries = rawValue
      .split(/[,،]+/)
      .map((item) => item.trim())
      .filter(Boolean);

    if (entries.length === 0) return;

    setCustomServices((prev) => {
      const existingLower = new Set(prev.map((item) => item.toLowerCase()));
      const next = [...prev];
      entries.forEach((entry) => {
        if (!existingLower.has(entry.toLowerCase())) {
          existingLower.add(entry.toLowerCase());
          next.push(entry);
        }
      });
      return next;
    });
    setCustomServiceInput('');
  };

  const removeCustomService = (serviceLabel) => {
    setCustomServices((prev) => prev.filter((item) => item !== serviceLabel));
  };

  const handleExperienceChange = (nextValue) => {
    setExperienceLevel(nextValue);
  };

  const handleContinue = async () => {
    if (showBackNotice) setShowBackNotice(false);

    if (customServiceInput.trim()) {
      addCustomService(customServiceInput);
    }

    if (selectedServiceIds.length === 0) {
      setValidationErrorKey('servicesSetup.validation.selectService');
      return false;
    }

    setValidationErrorKey('');

    if (isAuthenticated) {
      const categories = categoriesQuery.data || [];
      const categoryIds = selectedServiceIds
        .map((id) => mapServiceIdToCategoryId(id, categories))
        .filter((id) => id !== null);

      try {
        if (categoryIds.length > 0) {
          await setServicesMutation.mutateAsync(categoryIds);
        }
        await updateProfileMutation.mutateAsync({
          experienceLevel:
            EXPERIENCE_TO_API[experienceLevel] || 'JUST_STARTING',
          extraServices: customServices,
        });
        setApiError('');
      } catch (error) {
        setApiError(getLocalizedApiErrorMessage(error, t));
        return false;
      }
    }

    if (typeof onContinue === 'function') {
      onContinue({
        selectedServiceIds,
        customServices,
        experienceLevel,
      });
    }
    return true;
  };

  const handleBack = () => {
    setShowBackNotice(true);
  };

  const resetForm = () => {
    setSelectedServiceIds([]);
    setCustomServices([]);
    setCustomServiceInput('');
    setExperienceLevel(EXPERIENCE_LEVELS[0].value);
    setValidationErrorKey('');
    setShowBackNotice(false);
  };

  const selectedServices = useMemo(
    () => ALL_SERVICES.filter((item) => selectedServiceIds.includes(item.id)),
    [selectedServiceIds]
  );

  const selectedExperienceObj = useMemo(
    () =>
      EXPERIENCE_LEVELS.find((item) => item.value === experienceLevel) ||
      EXPERIENCE_LEVELS[0],
    [experienceLevel]
  );

  const allServicesSelected = selectedServiceIds.length === ALL_SERVICES.length;

  return {
    selectedServiceIds,
    customServices,
    customServiceInput,
    experienceLevel,
    selectedServices,
    selectedExperienceObj,
    allServicesSelected,
    validationErrorKey,
    apiError,
    showBackNotice,
    isHelpOpen,
    isSubmitting:
      setServicesMutation.isPending || updateProfileMutation.isPending,
    toggleService,
    selectAllServices,
    clearServices,
    setCustomServiceInput,
    addCustomService,
    removeCustomService,
    handleExperienceChange,
    handleContinue,
    handleBack,
    resetForm,
    openHelp: () => setIsHelpOpen(true),
    closeHelp: () => setIsHelpOpen(false),
    dismissBackNotice: () => setShowBackNotice(false),
  };
}
