import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useBrowseAssistants } from '../../../hooks/assistants/use-assistants';
import { useCreateTask } from '../../../hooks/tasks/use-tasks';
import { centsToUnits, formatCurrency, formatTime } from '../../../i18n/formatters';
import { getLocalizedApiErrorMessage } from '../../../services/api/error-handler';
import {
  INITIAL_FORM_VALUES,
  SAMPLE_SHOPPING_LIST,
} from '../data/create-request-data';

const MIN_BUDGET = 5;
const MAX_BUDGET = 10000;

function mapAssistantFromApi(item) {
  const user = item?.user || item || {};
  const fullName =
    (typeof item?.fullName === 'string' && item.fullName.trim()) ||
    (typeof user?.fullName === 'string' && user.fullName.trim()) ||
    [user.firstName || item?.firstName, user.lastName || item?.lastName]
      .filter((part) => typeof part === 'string' && part.trim())
      .join(' ') ||
    item?.name ||
    'Assistant';
  const services = Array.isArray(item?.services) ? item.services : [];
  const serviceRate = services.find((service) => Number.isFinite(Number(service?.hourlyRate)))
    ?.hourlyRate;
  const hourlyCents = Number.isFinite(Number(item?.hourlyRate))
    ? Number(item.hourlyRate)
    : Number(serviceRate);
  const ratingCount = Number(item?.ratingCount ?? 0);
  const ratingRaw = item?.ratingAvg ?? item?.averageRating ?? item?.rating;
  const initials = fullName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();

  return {
    id: String(item.userId ?? item.id),
    name: fullName,
    initials: initials || 'A',
    rating:
      ratingCount > 0 && Number.isFinite(Number(ratingRaw)) ? Number(ratingRaw) : null,
    completedJobs: Number(item.tasksDone ?? item.completedTasksCount ?? item.completedJobs ?? 0) || 0,
    hourlyRate: Number.isFinite(hourlyCents) ? centsToUnits(hourlyCents) : null,
    area: item.workArea || item.city || '',
    services: item.services || [],
  };
}

function validateFormValues(values, t, language) {
  const errors = {};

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

export function useCreateRequestForm(initialAssistantId = null, initialCategoryId = null) {
  const { t, i18n } = useTranslation(['services', 'common']);
  const assistantsQuery = useBrowseAssistants({ availableOnly: true, limit: 50 });
  const createTaskMutation = useCreateTask();

  const availableAssistants = useMemo(
    () => (assistantsQuery.data?.items || []).map(mapAssistantFromApi),
    [assistantsQuery.data]
  );

  const [formValues, setFormValues] = useState(INITIAL_FORM_VALUES);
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
      return {
        id: selectedAssistantId || '',
        name: '',
        initials: 'A',
        rating: 5,
        completedJobs: 0,
        hourlyRate: 10,
        area: '',
      };
    }
    return (
      availableAssistants.find(
        (assistant) => String(assistant.id) === String(selectedAssistantId)
      ) || availableAssistants[0]
    );
  }, [availableAssistants, selectedAssistantId]);

  const allErrors = validateFormValues(formValues, t, i18n.language);
  const visibleErrors = {};
  Object.keys(allErrors).forEach((key) => {
    if (hasAttemptedSubmit || touchedFields[key]) {
      visibleErrors[key] = allErrors[key];
    }
  });

  const isSection1Complete = !allErrors.itemsList && !allErrors.deliveryAddress;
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

  const handleConfirmDemoSend = async () => {
    if (createTaskMutation.isPending) return;
    setSubmitError('');

    const firstService = selectedAssistant?.services?.[0];
    const resolvedCategoryId =
      Number(initialCategoryId) ||
      Number(firstService?.categoryId) ||
      Number(firstService?.category?.id) ||
      Number(firstService?.id);

    if (!Number.isFinite(resolvedCategoryId) || resolvedCategoryId <= 0) {
      setSubmitError(t('createRequest.validation.categoryRequired', {
        defaultValue: 'Choose a service before sending the request.',
      }));
      return;
    }

    const scheduledIso = new Date(
      `${formValues.preferredDate}T${formValues.preferredStartTime}:00`
    ).toISOString();

    const payload = {
      assistantId: Number(selectedAssistant.id),
      categoryId: resolvedCategoryId,
      description: formValues.itemsList.trim(),
      address: formValues.deliveryAddress.trim(),
      preferredStore: formValues.preferredStore?.trim() || undefined,
      estimatedBudget: Math.round(Number(formValues.estimatedBudget) * 100),
      sendProgressUpdates: Boolean(formValues.sendProgressUpdates ?? true),
      scheduledAt: scheduledIso,
      hours: Number(formValues.hours || 2),
    };

    try {
      const created = await createTaskMutation.mutateAsync(payload);
      setIsReviewModalOpen(false);
      setSubmittedRequest({
        taskId: created?.id,
        referenceCode: created?.id ? `MW-${created.id}` : 'MW-NEW',
        submittedAt: formatTime(new Date(), { language: i18n.language }),
        assistant: selectedAssistant,
        values: { ...formValues },
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      setSubmitError(getLocalizedApiErrorMessage(error, t));
    }
  };

  const handleCreateAnother = () => {
    setSubmittedRequest(null);
    setFormValues(INITIAL_FORM_VALUES);
    setTouchedFields({});
    setHasAttemptedSubmit(false);
    setSubmitError('');
  };

  return {
    formValues,
    availableAssistants,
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
    isSubmittingDemo: createTaskMutation.isPending,
    submitError,
    submittedRequest,
    setSelectedAssistantId,
    setIsReviewModalOpen,
    handleFieldChange,
    handleFieldBlur,
    handleFillSampleList,
    handleOpenReview,
    handleConfirmDemoSend,
    handleCreateAnother,
  };
}

export default useCreateRequestForm;
