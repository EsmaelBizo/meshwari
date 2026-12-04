import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from '../../services/api/query-keys';
import {
  acceptTask,
  addTaskExpense,
  addTaskStep,
  approveTaskCompletion,
  approveTaskExpense,
  cancelTask,
  completeTask,
  createTask,
  getTaskById,
  listTaskExpenses,
  listTasks,
  listTaskSteps,
  markTaskOnTheWay,
  rejectTask,
  rejectTaskExpense,
  startTask,
  updateTaskStep,
  uploadTaskProofs,
} from '../../services/api/tasks.api';
import { useAuthStore } from '../../store/auth-store';

export function useTasks(params = {}, options = {}) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return useQuery({
    queryKey: QUERY_KEYS.tasks.list(params),
    queryFn: () => listTasks(params),
    enabled: isAuthenticated && (options.enabled ?? true),
    ...options,
  });
}

export function useTaskDetail(taskId, options = {}) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return useQuery({
    queryKey: QUERY_KEYS.tasks.detail(taskId),
    queryFn: () => getTaskById(taskId),
    enabled: isAuthenticated && Boolean(taskId) && (options.enabled ?? true),
    ...options,
  });
}

export function useTaskSteps(taskId, options = {}) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return useQuery({
    queryKey: QUERY_KEYS.tasks.steps(taskId),
    queryFn: () => listTaskSteps(taskId),
    enabled: isAuthenticated && Boolean(taskId) && (options.enabled ?? true),
    ...options,
  });
}

export function useTaskExpenses(taskId, options = {}) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return useQuery({
    queryKey: QUERY_KEYS.tasks.expenses(taskId),
    queryFn: () => listTaskExpenses(taskId),
    enabled: isAuthenticated && Boolean(taskId) && (options.enabled ?? true),
    ...options,
  });
}

export function useCreateTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createTask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });
}

export function useTaskLifecycleMutation(actionFn) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: actionFn,
    onSuccess: (_data, variables) => {
      const taskId = typeof variables === 'object' ? variables?.taskId ?? variables?.id : variables;
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      if (taskId) {
        queryClient.invalidateQueries({ queryKey: QUERY_KEYS.tasks.detail(taskId) });
      }
    },
  });
}

export function useAcceptTask() {
  return useTaskLifecycleMutation((id) => acceptTask(id));
}

export function useMarkTaskOnTheWay() {
  return useTaskLifecycleMutation((id) => markTaskOnTheWay(id));
}

export const useOnTheWayTask = useMarkTaskOnTheWay;

export function useStartTask() {
  return useTaskLifecycleMutation((id) => startTask(id));
}

export function useRejectTask() {
  return useTaskLifecycleMutation(({ taskId, reason }) => rejectTask(taskId, reason));
}

export function useCancelTask() {
  return useTaskLifecycleMutation(({ taskId, reason }) => cancelTask(taskId, reason));
}

export function useAddTaskStep(taskId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ title, order }) => addTaskStep(taskId, { title, order }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.tasks.steps(taskId) });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.tasks.detail(taskId) });
    },
  });
}

export function useUpdateTaskStep(taskId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ stepId, isDone }) => updateTaskStep(taskId, stepId, { isDone }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.tasks.steps(taskId) });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.tasks.detail(taskId) });
    },
  });
}

export function useAddTaskExpense(taskId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload) => addTaskExpense(taskId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.tasks.expenses(taskId) });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.tasks.detail(taskId) });
    },
  });
}

export function useApproveTaskExpense(taskId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (expenseId) => approveTaskExpense(taskId, expenseId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.tasks.expenses(taskId) });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.tasks.detail(taskId) });
    },
  });
}

export function useRejectTaskExpense(taskId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (expenseId) => rejectTaskExpense(taskId, expenseId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.tasks.expenses(taskId) });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.tasks.detail(taskId) });
    },
  });
}

export function useUploadTaskProofs(taskId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (files) => uploadTaskProofs(taskId, files),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.tasks.detail(taskId) });
    },
  });
}

export function useCompleteTask(taskId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ report }) => completeTask(taskId, { report }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.tasks.detail(taskId) });
    },
  });
}

export function useApproveTaskCompletion() {
  return useTaskLifecycleMutation((id) => approveTaskCompletion(id));
}
