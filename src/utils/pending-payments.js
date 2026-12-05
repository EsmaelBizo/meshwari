import { useEffect, useState } from 'react';
import { TASK_STATUS } from '../constants/task-status';

const STORAGE_KEY = 'meshwari_pending_payments';
const UPDATE_EVENT = 'meshwari:pending-payments-updated';

function readMapFromStorage() {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

function writeMapToStorage(nextMap) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextMap));
  } catch {
    // Ignore storage quota errors
  }
  window.dispatchEvent(new CustomEvent(UPDATE_EVENT));
}

export function getPendingPaymentForTask(taskId) {
  const key = String(Number(taskId));
  if (!key || key === 'NaN') return null;
  const map = readMapFromStorage();
  return map[key] || null;
}

export function markTaskPaymentPending(taskId, metadata = {}) {
  const numericId = Number(taskId);
  if (!Number.isFinite(numericId) || numericId <= 0 || typeof window === 'undefined') {
    return;
  }
  const key = String(numericId);
  const current = readMapFromStorage();
  const existing = current[key] || {};
  current[key] = {
    ...existing,
    ...metadata,
    taskId: numericId,
    status: 'PENDING',
    submittedAtIso: metadata.submittedAtIso || existing.submittedAtIso || new Date().toISOString(),
  };
  writeMapToStorage(current);
}

export function clearTaskPaymentPending(taskId) {
  const numericId = Number(taskId);
  if (!Number.isFinite(numericId) || numericId <= 0 || typeof window === 'undefined') {
    return;
  }
  const key = String(numericId);
  const current = readMapFromStorage();
  if (!(key in current)) return;
  delete current[key];
  writeMapToStorage(current);
}

export function usePendingPayments() {
  const [pendingMap, setPendingMap] = useState(() => readMapFromStorage());

  useEffect(() => {
    const sync = () => setPendingMap(readMapFromStorage());
    window.addEventListener(UPDATE_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(UPDATE_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  return pendingMap;
}

function extractLatestServerPayment(task) {
  if (!task || typeof task !== 'object') return null;
  if (task.payment && typeof task.payment === 'object') return task.payment;
  if (task.latestPayment && typeof task.latestPayment === 'object') return task.latestPayment;
  if (Array.isArray(task.payments) && task.payments.length > 0) {
    const sorted = [...task.payments].sort((a, b) => {
      const timeA = new Date(a?.createdAt || 0).getTime();
      const timeB = new Date(b?.createdAt || 0).getTime();
      if (timeA !== timeB) return timeB - timeA;
      return Number(b?.id || 0) - Number(a?.id || 0);
    });
    return sorted[0];
  }
  return null;
}

export function resolveTaskPaymentState(task, pendingPaymentsMap = {}) {
  if (!task) {
    return {
      isPendingApproval: false,
      isRejected: false,
      isVerified: false,
      rejectionReason: '',
      payment: null,
    };
  }

  const taskStatus = String(task.status || '').toUpperCase();
  const serverPayment = extractLatestServerPayment(task);

  if (serverPayment) {
    const paymentStatus = String(serverPayment.status || '').toUpperCase();
    if (paymentStatus === 'PENDING' || paymentStatus === 'UNDER_REVIEW') {
      return {
        isPendingApproval: taskStatus === TASK_STATUS.AWAITING_PAYMENT,
        isRejected: false,
        isVerified: false,
        rejectionReason: '',
        payment: serverPayment,
      };
    }
    if (paymentStatus === 'REJECTED') {
      return {
        isPendingApproval: false,
        isRejected: true,
        isVerified: false,
        rejectionReason:
          serverPayment.rejectionReason || serverPayment.reason || '',
        payment: serverPayment,
      };
    }
    if (
      paymentStatus === 'VERIFIED' ||
      paymentStatus === 'APPROVED' ||
      paymentStatus === 'PAID'
    ) {
      return {
        isPendingApproval: false,
        isRejected: false,
        isVerified: true,
        rejectionReason: '',
        payment: serverPayment,
      };
    }
  }

  if (taskStatus === TASK_STATUS.AWAITING_PAYMENT) {
    const localPending = pendingPaymentsMap?.[String(task.id)] || null;
    if (localPending) {
      return {
        isPendingApproval: true,
        isRejected: false,
        isVerified: false,
        rejectionReason: '',
        payment: localPending,
      };
    }
  }

  return {
    isPendingApproval: false,
    isRejected: false,
    isVerified: taskStatus === TASK_STATUS.COMPLETED,
    rejectionReason: '',
    payment: null,
  };
}

export function findPaymentRejectionNotification(notifications = [], taskId, submittedAtIso) {
  const numericId = Number(taskId);
  if (!Number.isFinite(numericId) || numericId <= 0 || !Array.isArray(notifications)) {
    return null;
  }
  const submittedMs = submittedAtIso ? new Date(submittedAtIso).getTime() : 0;

  return (
    notifications.find((item) => {
      const refTaskId = Number(
        item?.taskId ?? item?.data?.taskId ?? item?.meta?.taskId ?? item?.referenceId
      );
      if (refTaskId !== numericId) return false;

      const text = `${item?.type || ''} ${item?.title || ''} ${item?.message || item?.body || ''}`.toLowerCase();
      const mentionsPayment = text.includes('payment') || text.includes('دفع');
      const mentionsReject = text.includes('reject') || text.includes('رفض') || text.includes('مرفوض');
      if (!mentionsPayment || !mentionsReject) return false;

      if (!submittedMs || !item?.createdAt) return true;
      return new Date(item.createdAt).getTime() >= submittedMs - 5000;
    }) || null
  );
}
