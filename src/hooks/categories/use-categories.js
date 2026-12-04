import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createCategory,
  deleteCategory,
  listActiveCategories,
  listAllCategories,
  updateCategory,
} from '../../services/api/categories.api';
import { QUERY_KEYS } from '../../services/api/query-keys';

export function useActiveCategories(options = {}) {
  return useQuery({
    queryKey: QUERY_KEYS.categories.active,
    queryFn: listActiveCategories,
    staleTime: 1000 * 60 * 10,
    ...options,
  });
}

export function useAllCategories(options = {}) {
  return useQuery({
    queryKey: QUERY_KEYS.categories.all,
    queryFn: listAllCategories,
    ...options,
  });
}

export function useCreateCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createCategory,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
  });
}

export function useUpdateCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }) => updateCategory(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
  });
}

export function useDeleteCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteCategory,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
  });
}
