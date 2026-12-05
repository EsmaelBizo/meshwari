import { useEffect, useState } from 'react';

const STORAGE_KEY = 'meshwari_reviewed_task_ids';
const UPDATE_EVENT = 'meshwari:reviewed-tasks-updated';

function readIdsFromStorage() {
  if (typeof window === 'undefined') return new Set();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return new Set();
    return new Set(parsed.map(Number).filter((n) => Number.isFinite(n) && n > 0));
  } catch {
    return new Set();
  }
}

export function getReviewedTaskIds() {
  return readIdsFromStorage();
}

export function isTaskReviewed(taskId) {
  const numericId = Number(taskId);
  if (!Number.isFinite(numericId) || numericId <= 0) return false;
  return readIdsFromStorage().has(numericId);
}

export function markTaskAsReviewed(taskId) {
  const numericId = Number(taskId);
  if (!Number.isFinite(numericId) || numericId <= 0 || typeof window === 'undefined') {
    return;
  }
  const current = readIdsFromStorage();
  if (current.has(numericId)) return;
  current.add(numericId);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(current)));
  } catch {
    // Ignore storage quota errors
  }
  window.dispatchEvent(new CustomEvent(UPDATE_EVENT));
}

export function useReviewedTaskIds() {
  const [reviewedIds, setReviewedIds] = useState(() => readIdsFromStorage());

  useEffect(() => {
    const sync = () => setReviewedIds(readIdsFromStorage());
    window.addEventListener(UPDATE_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(UPDATE_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  return reviewedIds;
}
