import { useEffect, useState } from 'react';

/**
 * Formats total elapsed seconds into HH : MM : SS for clear readability.
 */
export function formatElapsedTime(totalSeconds) {
  const safeSeconds = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const seconds = safeSeconds % 60;

  return [hours, minutes, seconds]
    .map((unit) => String(unit).padStart(2, '0'))
    .join(':');
}

/**
 * Feature-local hook for tracking elapsed active task duration.
 * Supports pause/resume without any external dependencies.
 */
export function useTaskTimer(initialSeconds = 0, initiallyRunning = true) {
  const [elapsedSeconds, setElapsedSeconds] = useState(initialSeconds);
  const [isRunning, setIsRunning] = useState(initiallyRunning);

  useEffect(() => {
    if (!isRunning) {
      return undefined;
    }

    const intervalId = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [isRunning]);

  const toggleRunning = () => setIsRunning((prev) => !prev);
  const pause = () => setIsRunning(false);
  const resume = () => setIsRunning(true);

  return {
    elapsedSeconds,
    formattedTime: formatElapsedTime(elapsedSeconds),
    isRunning,
    toggleRunning,
    pause,
    resume,
  };
}
