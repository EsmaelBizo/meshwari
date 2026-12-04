import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useReducedMotion } from '../../../hooks/use-reduced-motion';
import { formatTime } from '../../../i18n/formatters';

function padTwo(value) {
  return String(value).padStart(2, '0');
}

function format24Hour(date) {
  return `${padTwo(date.getHours())}:${padTwo(date.getMinutes())}`;
}

/**
 * Provides live clock geometry and estimated errand window formatting
 * for the Hourly Session Timer card, respecting prefers-reduced-motion.
 */
export function useErrandClock(durationHours = 2) {
  const { t, i18n } = useTranslation(['dashboard', 'common']);
  const prefersReducedMotion = useReducedMotion();
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const intervalMs = prefersReducedMotion ? 15000 : 1000;
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [prefersReducedMotion]);

  const hours = now.getHours();
  const minutes = now.getMinutes();
  const seconds = now.getSeconds();

  const endDate = new Date(now.getTime() + durationHours * 60 * 60 * 1000);

  const hourAngle = ((hours % 12) + minutes / 60) * 30;
  const minuteAngle = (minutes + seconds / 60) * 6;
  const secondAngle = seconds * 6;

  // The highlighted teal arc spans from the current hour hand forward by durationHours
  // (each hour on a 12-hour analog dial equals 30 degrees).
  const arcStartDeg = hourAngle;
  const arcSpanDeg = Math.min(durationHours * 30, 330);

  const language = i18n.resolvedLanguage || i18n.language;
  const currentTimeLabel = formatTime(now, {
    language,
    hour: '2-digit',
    minute: '2-digit',
  });
  const startLabel = format24Hour(now);
  const endLabel = format24Hour(endDate);

  return {
    currentTimeLabel,
    windowRangeLabel: t('customerDashboard.planner.liveWindow.estRange', {
      start: startLabel,
      end: endLabel,
    }),
    hourAngle,
    minuteAngle,
    secondAngle,
    arcStartDeg,
    arcSpanDeg,
    prefersReducedMotion,
  };
}
