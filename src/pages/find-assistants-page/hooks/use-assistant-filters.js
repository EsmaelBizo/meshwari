import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { formatCurrency, formatNumber } from '../../../i18n/formatters';
import {
  PAGE_SIZE,
  PRICE_BOUNDS,
  SERVICE_OPTIONS,
  WORK_AREAS,
} from '../data/assistants-data';

export const DEFAULT_FILTERS = {
  searchQuery: '',
  services: [],
  workArea: WORK_AREAS[0],
  availableTodayOnly: false,
  minRating: 0,
  maxFee: PRICE_BOUNDS.defaultMax,
  verifiedOnly: false,
  sortBy: 'recommended',
};

/**
 * Computes which quick filter pill best reflects the current filter state.
 */
function deriveQuickFilter(filters) {
  if (filters.availableTodayOnly && !filters.verifiedOnly && filters.minRating === 0) {
    return 'available_today';
  }
  if (filters.minRating >= 4.5 && !filters.availableTodayOnly && !filters.verifiedOnly) {
    return 'top_rated';
  }
  if (filters.verifiedOnly && !filters.availableTodayOnly && filters.minRating === 0) {
    return 'verified';
  }
  if (
    !filters.availableTodayOnly &&
    !filters.verifiedOnly &&
    filters.minRating === 0
  ) {
    return 'all';
  }
  return 'custom';
}

/**
 * Page-local hook for searching, filtering, sorting, and paginating assistants.
 */
export function useAssistantFilters(assistants = [], initialSearchQuery = '') {
  const { t, i18n } = useTranslation(['services', 'common']);
  const [filters, setFilters] = useState(() => ({
    ...DEFAULT_FILTERS,
    searchQuery: initialSearchQuery,
  }));
  const [searchInput, setSearchInput] = useState(initialSearchQuery);
  const [currentPage, setCurrentPage] = useState(1);

  const activeQuickFilter = useMemo(() => deriveQuickFilter(filters), [filters]);

  const updateFilter = useCallback((updater) => {
    setFilters((prev) => (typeof updater === 'function' ? updater(prev) : { ...prev, ...updater }));
    setCurrentPage(1);
  }, []);

  const handleSearchInputChange = (value) => {
    setSearchInput(value);
    updateFilter({ searchQuery: value });
  };

  const handleSearchSubmit = (event) => {
    if (event) event.preventDefault();
    updateFilter({ searchQuery: searchInput.trim() });
  };

  const toggleService = useCallback(
    (serviceId) => {
      updateFilter((prev) => {
        const exists = prev.services.includes(serviceId);
        return {
          ...prev,
          services: exists
            ? prev.services.filter((id) => id !== serviceId)
            : [...prev.services, serviceId],
        };
      });
    },
    [updateFilter]
  );

  const selectQuickFilter = (quickId) => {
    if (quickId === 'all') {
      updateFilter({
        availableTodayOnly: false,
        minRating: 0,
        verifiedOnly: false,
      });
      return;
    }
    if (quickId === 'available_today') {
      updateFilter({
        availableTodayOnly: true,
        minRating: 0,
        verifiedOnly: false,
      });
      return;
    }
    if (quickId === 'top_rated') {
      updateFilter({
        availableTodayOnly: false,
        minRating: 4.5,
        verifiedOnly: false,
      });
      return;
    }
    if (quickId === 'verified') {
      updateFilter({
        availableTodayOnly: false,
        minRating: 0,
        verifiedOnly: true,
      });
    }
  };

  const resetAllFilters = () => {
    setSearchInput('');
    setFilters(DEFAULT_FILTERS);
    setCurrentPage(1);
  };

  const serviceCounts = useMemo(() => {
    const counts = {};
    SERVICE_OPTIONS.forEach((opt) => {
      counts[opt.id] = assistants.filter((a) => a.services.includes(opt.id)).length;
    });
    return counts;
  }, [assistants]);

  const filteredAssistants = useMemo(() => {
    const query = filters.searchQuery.trim().toLowerCase();

    const matched = assistants.filter((assistant) => {
      if (query) {
        const translatedSpecialty = t(
          `findAssistants.assistants.${assistant.id}.specialty`,
          { defaultValue: assistant.specialty }
        );
        const translatedWorkArea = t(
          `findAssistants.workAreas.${assistant.workArea}`,
          { defaultValue: assistant.workArea }
        );
        const tags = assistant.tags || [];
        const services = assistant.services || [];
        const translatedTags = tags.map((tag) =>
          tag.id
            ? t(`findAssistants.tags.${tag.id}`, { defaultValue: tag.label })
            : tag.label
        );
        const translatedServices = services.map((svcId) =>
          t(`findAssistants.services.${svcId}`, { defaultValue: svcId })
        );

        const haystack = [
          assistant.name,
          assistant.specialty,
          translatedSpecialty,
          assistant.workArea,
          translatedWorkArea,
          ...tags.map((tag) => tag.label),
          ...translatedTags,
          ...services,
          ...translatedServices,
        ]
          .join(' ')
          .toLowerCase();

        if (!haystack.includes(query)) return false;
      }

      if (
        filters.services.length > 0 &&
        !filters.services.some((serviceId) => (assistant.services || []).includes(serviceId))
      ) {
        return false;
      }

      if (filters.workArea !== WORK_AREAS[0] && assistant.workArea !== filters.workArea) {
        return false;
      }

      if (filters.availableTodayOnly && !assistant.availableToday) {
        return false;
      }

      if (
        filters.minRating > 0 &&
        (!Number.isFinite(assistant.rating) || assistant.rating < filters.minRating)
      ) {
        return false;
      }

      if (Number.isFinite(assistant.startingFee) && assistant.startingFee > filters.maxFee) {
        return false;
      }

      if (filters.verifiedOnly && !assistant.verified) {
        return false;
      }

      return true;
    });

    const sorted = [...matched];
    if (filters.sortBy === 'rating_desc') {
      sorted.sort(
        (a, b) =>
          (Number.isFinite(b.rating) ? b.rating : -1) - (Number.isFinite(a.rating) ? a.rating : -1) ||
          b.completedJobs - a.completedJobs
      );
    } else if (filters.sortBy === 'fee_asc') {
      sorted.sort(
        (a, b) =>
          (Number.isFinite(a.startingFee) ? a.startingFee : Number.POSITIVE_INFINITY) -
            (Number.isFinite(b.startingFee) ? b.startingFee : Number.POSITIVE_INFINITY) ||
          (Number.isFinite(b.rating) ? b.rating : -1) - (Number.isFinite(a.rating) ? a.rating : -1)
      );
    } else if (filters.sortBy === 'jobs_desc') {
      sorted.sort(
        (a, b) =>
          b.completedJobs - a.completedJobs ||
          (Number.isFinite(b.rating) ? b.rating : -1) - (Number.isFinite(a.rating) ? a.rating : -1)
      );
    }

    return sorted;
  }, [assistants, filters, t]);

  const totalPages = Math.max(1, Math.ceil(filteredAssistants.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedAssistants = useMemo(() => {
    const startIndex = (safePage - 1) * PAGE_SIZE;
    return filteredAssistants.slice(startIndex, startIndex + PAGE_SIZE);
  }, [filteredAssistants, safePage]);

  const activeFilterChips = useMemo(() => {
    const chips = [];

    if (filters.searchQuery.trim()) {
      chips.push({
        id: 'search',
        label: t('findAssistants.chips.searchChip', {
          query: filters.searchQuery.trim(),
        }),
        onRemove: () => {
          setSearchInput('');
          updateFilter({ searchQuery: '' });
        },
      });
    }

    filters.services.forEach((serviceId) => {
      const option = SERVICE_OPTIONS.find((s) => s.id === serviceId);
      if (option) {
        chips.push({
          id: `service-${serviceId}`,
          label: t(`findAssistants.services.${serviceId}`, {
            defaultValue: option.label,
          }),
          onRemove: () => toggleService(serviceId),
        });
      }
    });

    if (filters.workArea !== WORK_AREAS[0]) {
      chips.push({
        id: 'workArea',
        label: t(`findAssistants.workAreas.${filters.workArea}`, {
          defaultValue: filters.workArea,
        }),
        onRemove: () => updateFilter({ workArea: WORK_AREAS[0] }),
      });
    }

    if (filters.availableTodayOnly) {
      chips.push({
        id: 'availableToday',
        label: t('findAssistants.filters.availableToday'),
        onRemove: () => updateFilter({ availableTodayOnly: false }),
      });
    }

    if (filters.minRating > 0) {
      chips.push({
        id: 'minRating',
        label: t('findAssistants.chips.minRatingChip', {
          rating: formatNumber(filters.minRating, {
            language: i18n.language,
            minimumFractionDigits: 1,
            maximumFractionDigits: 1,
          }),
        }),
        onRemove: () => updateFilter({ minRating: 0 }),
      });
    }

    if (filters.maxFee !== PRICE_BOUNDS.defaultMax) {
      chips.push({
        id: 'maxFee',
        label: t('findAssistants.chips.maxFeeChip', {
          amount: formatCurrency(filters.maxFee, {
            language: i18n.language,
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
          }),
        }),
        onRemove: () => updateFilter({ maxFee: PRICE_BOUNDS.defaultMax }),
      });
    }

    if (filters.verifiedOnly) {
      chips.push({
        id: 'verifiedOnly',
        label: t('findAssistants.quickFilters.verified'),
        onRemove: () => updateFilter({ verifiedOnly: false }),
      });
    }

    return chips;
  }, [filters, i18n.language, t, toggleService, updateFilter]);

  const activeFilterCount = activeFilterChips.length;

  return {
    filters,
    searchInput,
    activeQuickFilter,
    serviceCounts,
    filteredAssistants,
    paginatedAssistants,
    currentPage: safePage,
    totalPages,
    activeFilterChips,
    activeFilterCount,
    setCurrentPage,
    updateFilter,
    toggleService,
    selectQuickFilter,
    handleSearchInputChange,
    handleSearchSubmit,
    resetAllFilters,
  };
}
