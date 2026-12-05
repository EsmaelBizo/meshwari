import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useBrowseAssistants } from '../../../hooks/assistants/use-assistants';
import { useActiveCategories } from '../../../hooks/categories/use-categories';
import { useCreateTask } from '../../../hooks/tasks/use-tasks';
import { useMyProfile } from '../../../hooks/users/use-my-profile';
import { centsToUnits, formatCurrency, formatTime } from '../../../i18n/formatters';
import { getLocalizedApiErrorMessage } from '../../../services/api/error-handler';
import {
  DURATION_HOURS_MAP,
  buildScheduledIsoDate,
  createInitialFormValues,
  SAMPLE_SHOPPING_LIST,
} from '../data/create-request-data';

const MIN_BUDGET = 1;
const MAX_BUDGET = 10000;

function normalizeAssistantService(service) {
  if (!service) return null;
  if (typeof service === 'string' || typeof service === 'number') {
    return {
      id: String(service),
      name: '',
      hourlyRate: null,
    };
  }
  const cat = service.category || service;
  const id = cat.id ?? service.categoryId ?? service.id;
  if (id == null) return null;
  const rateCents = Number(cat.hourlyRate ?? service.hourlyRate);
  return {
    id: String(id),
    name: String(cat.name || service.name || '').trim(),
    hourlyRate: Number.isFinite(rateCents) ? centsToUnits(rateCents) : null,
  };
}

function mapAssistantFromApi(item, fallbackName = '') {
  const user = item?.user || item || {};
  const fullName =
    (typeof item?.fullName === 'string' && item.fullName.trim()) ||
    (typeof user?.fullName === 'string' && user.fullName.trim()) ||
    [user.firstName || item?.firstName, user.lastName || item?.lastName]
      .filter((part) => typeof part === 'string' && part.trim())
      .join(' ') ||
    item?.name ||
    fallbackName;
  const firstName =
    (typeof user?.firstName === 'string' && user.firstName.trim()) ||
    (typeof item?.firstName === 'string' && item.firstName.trim()) ||
    fullName.split(/\s+/).filter(Boolean)[0] ||
    fullName;

  const normalizedServices = (Array.isArray(item?.services) ? item.services : [])
    .map(normalizeAssistantService)
    .filter(Boolean);

  const serviceRate = normalizedServices.find((service) =>
    Number.isFinite(Number(service?.hourlyRate))
  )?.hourlyRate;
  const hourlyCents = Number(item?.hourlyRate);
  const hourlyRate = Number.isFinite(hourlyCents)
    ? centsToUnits(hourlyCents)
    : serviceRate ?? null;

  const ratingCount = Number(item?.ratingCount ?? item?.reviewCount ?? item?.reviewsCount ?? 0);
  const ratingRaw = item?.ratingAvg ?? item?.averageRating ?? item?.rating;
  const rating =
    ratingCount > 0 && Number.isFinite(Number(ratingRaw)) ? Number(ratingRaw) : null;

  const completedJobs =
    Number(item?.tasksDone ?? item?.completedTasksCount ?? item?.completedJobs ?? 0) || 0;

  const initials = fullName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();

  const area = item?.workArea || item?.city || '';
  const serviceNames = normalizedServices.map((s) => s.name).filter(Boolean);
  const specialty =
    serviceNames.length > 0
      ? serviceNames.join(' · ')
      : area || '';

  return {
    id: String(item.userId ?? item.id),
    name: fullName,
    fullName,
    firstName,
    initials: initials || 'A',
    rating,
    reviewCount: Number.isFinite(ratingCount) ? ratingCount : 0,
    completedJobs,
    completedTasks: completedJobs,
    hourlyRate,
    area,
    workArea: area,
    verified: Boolean(item?.isVerified),
    isOnline: Boolean(item?.isAvailable),
    specialty,
    services: normalizedServices,
  };
}

function validateFormValues(values, t, language) {
  const errors = {};

  if (!values.categoryId) {
    errors.categoryId = t('createRequest.validation.categoryRequired', {
      defaultValue: 'Please select a service category.',
    });
  }

  if (!values.itemsList.trim()) {
    errors.itemsList = t('createRequest.validation.itemsRequired');
  } else if (values.itemsList.trim().length < 4) {
    errors.itemsList = t('createRequest.validation.itemsTooShort');
  }

  if (!values.deliveryAddress.trim()) {
    errors.deliveryAddress = t('createRequest.validation.addressRequired');
  } else if (values.deliveryAddress.trim().length < 5) {
    errors.deliveryAddress = t('createRequest.validation.addressTooShort');
  }

  if (!values.preferredDate) {
    errors.preferredDate = t('createRequest.validation.dateRequired');
  }

  if (!values.preferredStartTime) {
    errors.preferredStartTime = t('createRequest.validation.timeRequired');
  } else if (values.preferredDate) {
    const scheduled = buildScheduledIsoDate(
      values.preferredDate,
      values.preferredStartTime
    );
    if (!scheduled || scheduled.getTime() <= Date.now()) {
      errors.preferredDate = t('createRequest.validation.dateMustBeFuture', {
        defaultValue: 'Please choose a future date and time.',
      });
    }
  }

  const budgetNumber = Number(values.estimatedBudget);
  if (values.estimatedBudget === '' || Number.isNaN(budgetNumber)) {
    errors.estimatedBudget = t('createRequest.validation.budgetRequired');
  } else if (budgetNumber < MIN_BUDGET) {
    errors.estimatedBudget = t('createRequest.validation.budgetMin', {
      min: formatCurrency(MIN_BUDGET, {
        language,
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }),
    });
  } else if (budgetNumber > MAX_BUDGET) {
    errors.estimatedBudget = t('createRequest.validation.budgetMax', {
      max: formatCurrency(MAX_BUDGET, {
        language,
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }),
    });
  }

  return errors;
}

export function useCreateRequestForm(
  initialAssistantId = null,
  initialCategoryId = null,
  initialCategoryTitle = null,
  initialDraft = null
) {
  const { t, i18n } = useTranslation(['services', 'common']);
  const assistantsQuery = useBrowseAssistants({ availableOnly: true, limit: 50 });
  const categoriesQuery = useActiveCategories();
  const profileQuery = useMyProfile();
  const createTaskMutation = useCreateTask();

  const availableAssistants = useMemo(() => {
    const fallbackName = t('common:roles.assistant');
    return (assistantsQuery.data?.items || []).map((item) =>
      mapAssistantFromApi(item, fallbackName)
    );
  }, [assistantsQuery.data, t]);

  const categories = useMemo(
    () =>
      (categoriesQuery.data || []).map((cat) => ({
        id: String(cat.id),
        name: String(cat.name || '').trim(),
        hourlyRateCents: Number(cat.hourlyRate ?? 0),
        hourlyRate: centsToUnits(cat.hourlyRate ?? 0),
      })),
    [categoriesQuery.data]
  );

  const [formValues, setFormValues] = useState(() =>
    createInitialFormValues({
      ...initialDraft,
      serviceId: initialCategoryId || initialDraft?.serviceId || '',
    })
  );
  const [selectedAssistantId, setSelectedAssistantId] = useState(
    initialAssistantId ? String(initialAssistantId) : ''
  );
  const [touchedFields, setTouchedFields] = useState({});
  const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [submittedRequest, setSubmittedRequest] = useState(null);
  const [submitError, setSubmitError] = useState('');

  const selectedAssistant = useMemo(() => {
    if (availableAssistants.length === 0) {
      return null;
    }
    return (
      availableAssistants.find(
        (assistant) => String(assistant.id) === String(selectedAssistantId)
      ) || availableAssistants[0]
    );
  }, [availableAssistants, selectedAssistantId]);

  const resolvedCategoryId = useMemo(() => {
    if (formValues.categoryId) {
      const exists = categories.some((c) => c.id === String(formValues.categoryId));
      if (exists || categories.length === 0) return String(formValues.categoryId);
    }
    if (initialCategoryId) return String(initialCategoryId);
    if (initialCategoryTitle) {
      const normalizedTitle = initialCategoryTitle.trim().toLowerCase();
      const byTitle = categories.find(
        (c) => c.name.toLowerCase() === normalizedTitle
      );
      if (byTitle) return byTitle.id;
    }
    const assistantFirstService = selectedAssistant?.services?.[0]?.id;
    if (assistantFirstService && categories.some((c) => c.id === assistantFirstService)) {
      return assistantFirstService;
    }
    return categories[0]?.id || '';
  }, [
    formValues.categoryId,
    initialCategoryId,
    initialCategoryTitle,
    categories,
    selectedAssistant,
  ]);

  const selectedCategory = useMemo(
    () => categories.find((cat) => cat.id === resolvedCategoryId) || null,
    [categories, resolvedCategoryId]
  );

  const effectiveFormValues = useMemo(
    () => ({
      ...formValues,
      categoryId: resolvedCategoryId,
    }),
    [formValues, resolvedCategoryId]
  );

  const categoryNameLower = String(
    selectedCategory?.name || initialCategoryTitle || ''
  ).toLowerCase();

  const isShoppingCategory = /shop|grocer|buy|market|supermarket|تسوق|بقال|شراء/.test(
    categoryNameLower
  );
  const isPickupCategory = /pick|deliver|drop|parcel|courier|package|توصيل|استلام|طرد/.test(
    categoryNameLower
  );

  const estimatedHours = DURATION_HOURS_MAP[effectiveFormValues.estimatedDuration] || 2;
  const activeHourlyRate =
    selectedCategory?.hourlyRate ?? selectedAssistant?.hourlyRate ?? null;
  const estimatedServiceFee =
    activeHourlyRate != null ? activeHourlyRate * estimatedHours : null;

  const customerSavedAddress =
    profileQuery.data?.address ||
    profileQuery.data?.city ||
    profileQuery.data?.assistantProfile?.workArea ||
    '';

  const allErrors = validateFormValues(effectiveFormValues, t, i18n.language);
  const visibleErrors = {};
  Object.keys(allErrors).forEach((key) => {
    if (hasAttemptedSubmit || touchedFields[key]) {
      visibleErrors[key] = allErrors[key];
    }
  });

  const isSection1Complete =
    !allErrors.categoryId && !allErrors.itemsList && !allErrors.deliveryAddress;
  const isSection2Complete = !allErrors.preferredDate && !allErrors.preferredStartTime;
  const isSection3Complete = !allErrors.estimatedBudget;
  const completedSectionsCount = [
    isSection1Complete,
    isSection2Complete,
    isSection3Complete,
  ].filter(Boolean).length;

  const handleFieldChange = (field, value) => {
    setFormValues((prev) => ({ ...prev, [field]: value }));
    if (submitError) setSubmitError('');
  };

  const handleFieldBlur = (field) => {
    setTouchedFields((prev) => ({ ...prev, [field]: true }));
  };

  const handleFillSampleList = () => {
    setFormValues((prev) => ({
      ...prev,
      itemsList: t('createRequest.shopping.sampleList', {
        defaultValue: SAMPLE_SHOPPING_LIST,
      }),
    }));
    setTouchedFields((prev) => ({ ...prev, itemsList: true }));
  };

  const handleOpenReview = (event) => {
    if (event) {
      event.preventDefault();
    }
    setHasAttemptedSubmit(true);

    if (!selectedAssistant) {
      setSubmitError(
        t('createRequest.validation.assistantRequired', {
          defaultValue: 'Please select an available assistant first.',
        })
      );
      return false;
    }

    if (Object.keys(allErrors).length > 0) {
      const firstErrorKey = Object.keys(allErrors)[0];
      const fieldElement = document.getElementById(`create-request-${firstErrorKey}`);
      if (fieldElement) {
        fieldElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
        fieldElement.focus({ preventScroll: true });
      }
      return false;
    }

    setSubmitError('');
    setIsReviewModalOpen(true);
    return true;
  };

  const handleConfirmSend = async () => {
    if (createTaskMutation.isPending) return;
    setSubmitError('');

    if (!selectedAssistant?.id) {
      setSubmitError(
        t('createRequest.validation.assistantRequired', {
          defaultValue: 'Please select an available assistant first.',
        })
      );
      return;
    }

    const numericCategoryId = Number(resolvedCategoryId);
    if (!Number.isFinite(numericCategoryId) || numericCategoryId <= 0) {
      setSubmitError(
        t('createRequest.validation.categoryRequired', {
          defaultValue: 'Please select a service category.',
        })
      );
      return;
    }

    const scheduledDate = buildScheduledIsoDate(
      effectiveFormValues.preferredDate,
      effectiveFormValues.preferredStartTime
    );

    if (!scheduledDate || scheduledDate.getTime() <= Date.now()) {
      setSubmitError(
        t('createRequest.validation.dateMustBeFuture', {
          defaultValue: 'Please choose a future date and time.',
        })
      );
      return;
    }

    const baseDescription = effectiveFormValues.itemsList.trim();
    const extraNotes = effectiveFormValues.additionalInstructions?.trim();
    const combinedDescription = extraNotes
      ? `${baseDescription}\n\n${t('createRequest.reviewModal.additionalInstructions')}: ${extraNotes}`
      : baseDescription;

    const payload = {
      assistantId: Number(selectedAssistant.id),
      categoryId: numericCategoryId,
      description: combinedDescription,
      address: effectiveFormValues.deliveryAddress.trim(),
      estimatedBudget: Math.round(Number(effectiveFormValues.estimatedBudget) * 100),
      sendProgressUpdates: Boolean(effectiveFormValues.sendProgressUpdates ?? true),
      scheduledAt: scheduledDate.toISOString(),
      hours: estimatedHours,
    };

    if (effectiveFormValues.preferredStore?.trim()) {
      payload.preferredStore = effectiveFormValues.preferredStore.trim();
    }
    if (effectiveFormValues.pickupAddress?.trim()) {
      payload.pickupAddress = effectiveFormValues.pickupAddress.trim();
    }

    try {
      const created = await createTaskMutation.mutateAsync(payload);
      setIsReviewModalOpen(false);
      setSubmittedRequest({
        taskId: created?.id,
        referenceCode: created?.id ? `MW-${created.id}` : 'MW-NEW',
        submittedAt: formatTime(new Date(), { language: i18n.language }),
        assistant: selectedAssistant,
        category: selectedCategory,
        values: { ...effectiveFormValues },
        estimatedServiceFee,
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      setSubmitError(getLocalizedApiErrorMessage(error, t));
    }
  };

  const handleCreateAnother = () => {
    setSubmittedRequest(null);
    setFormValues(createInitialFormValues({ serviceId: resolvedCategoryId }));
    setTouchedFields({});
    setHasAttemptedSubmit(false);
    setSubmitError('');
  };

  return {
    formValues: effectiveFormValues,
    availableAssistants,
    assistantsLoading: assistantsQuery.isLoading,
    assistantsError: assistantsQuery.isError ? assistantsQuery.error : null,
    refetchAssistants: assistantsQuery.refetch,
    categories,
    categoriesLoading: categoriesQuery.isLoading,
    selectedCategory,
    isShoppingCategory,
    isPickupCategory,
    estimatedHours,
    estimatedServiceFee,
    customerSavedAddress,
    selectedAssistant,
    visibleErrors,
    allErrors,
    hasAttemptedSubmit,
    sectionStatus: {
      section1: isSection1Complete,
      section2: isSection2Complete,
      section3: isSection3Complete,
      completedCount: completedSectionsCount,
      totalCount: 3,
    },
    isReviewModalOpen,
    isSubmitting: createTaskMutation.isPending,
    submitError,
    submittedRequest,
    setSelectedAssistantId,
    setIsReviewModalOpen,
    handleFieldChange,
    handleFieldBlur,
    handleFillSampleList,
    handleOpenReview,
    handleConfirmSend,
    handleCreateAnother,
  };
}

export default useCreateRequestForm;
