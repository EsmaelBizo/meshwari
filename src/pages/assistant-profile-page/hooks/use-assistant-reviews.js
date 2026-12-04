import { useMemo, useState } from 'react';

const INITIAL_VISIBLE_COUNT = 2;

/**
 * Local state hook for filtering, sorting, and expanding assistant reviews.
 * Keeps presentation components focused on rendering while preparing a clean
 * boundary for future query-backed pagination.
 */
export function useAssistantReviews(reviews = []) {
  const [selectedStar, setSelectedStar] = useState(null);
  const [selectedServiceId, setSelectedServiceId] = useState('all');
  const [sortBy, setSortBy] = useState('recent');
  const [showAll, setShowAll] = useState(false);

  const filteredReviews = useMemo(() => {
    const filtered = reviews.filter((review) => {
      const matchesStar =
        selectedStar === null || Math.round(review.rating) === selectedStar;
      const matchesService =
        selectedServiceId === 'all' || review.serviceId === selectedServiceId;
      return matchesStar && matchesService;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'highest') return b.rating - a.rating;
      if (sortBy === 'lowest') return a.rating - b.rating;
      return b.timestamp.localeCompare(a.timestamp);
    });
  }, [reviews, selectedStar, selectedServiceId, sortBy]);

  const hasActiveFilters = selectedStar !== null || selectedServiceId !== 'all';

  const visibleReviews = useMemo(() => {
    if (showAll || hasActiveFilters) {
      return filteredReviews;
    }
    return filteredReviews.slice(0, INITIAL_VISIBLE_COUNT);
  }, [filteredReviews, showAll, hasActiveFilters]);

  const toggleStarFilter = (stars) => {
    setSelectedStar((prev) => (prev === stars ? null : stars));
  };

  const resetFilters = () => {
    setSelectedStar(null);
    setSelectedServiceId('all');
    setSortBy('recent');
  };

  const toggleShowAll = () => {
    setShowAll((prev) => !prev);
  };

  return {
    selectedStar,
    selectedServiceId,
    sortBy,
    showAll,
    hasActiveFilters,
    filteredReviews,
    visibleReviews,
    totalFilteredCount: filteredReviews.length,
    canToggleExpand: !hasActiveFilters && filteredReviews.length > INITIAL_VISIBLE_COUNT,
    setSelectedServiceId,
    setSortBy,
    toggleStarFilter,
    resetFilters,
    toggleShowAll,
  };
}
