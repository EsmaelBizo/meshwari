import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '../../../hooks/use-reduced-motion';

function parseFormattedNumber(raw) {
  if (typeof raw !== 'string') {
    return null;
  }
  const match = raw.match(/^([^0-9.-]*)(-?\d[\d,]*(?:\.\d+)?)(.*)$/);
  if (!match) {
    return null;
  }
  const [, prefix, numStr, suffix] = match;
  const target = Number(numStr.replace(/,/g, ''));
  if (!Number.isFinite(target)) {
    return null;
  }
  const decimalPart = numStr.split('.')[1];
  const decimals = decimalPart ? decimalPart.length : 0;
  const hasComma = numStr.includes(',');
  return { prefix, target, suffix, decimals, hasComma };
}

function formatAnimatedValue(val, { prefix, suffix, decimals, hasComma }) {
  const fixed = val.toFixed(decimals);
  if (!hasComma) {
    return `${prefix}${fixed}${suffix}`;
  }
  const [intPart, decPart] = fixed.split('.');
  const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `${prefix}${decPart !== undefined ? `${formattedInt}.${decPart}` : formattedInt}${suffix}`;
}

export function AnimatedNumber({ value, duration = 520 }) {
  const prefersReducedMotion = useReducedMotion();
  const hasAnimatedRef = useRef(false);
  const [displayValue, setDisplayValue] = useState(value);

  useEffect(() => {
    if (prefersReducedMotion || hasAnimatedRef.current) {
      setDisplayValue(value);
      return undefined;
    }

    const parsed = parseFormattedNumber(String(value));
    if (!parsed) {
      setDisplayValue(value);
      return undefined;
    }

    hasAnimatedRef.current = true;
    let frameId = 0;
    const startTime = performance.now();

    const tick = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = parsed.target * eased;

      if (progress >= 1) {
        setDisplayValue(value);
      } else {
        setDisplayValue(formatAnimatedValue(current, parsed));
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [value, duration, prefersReducedMotion]);

  return <>{displayValue}</>;
}

export default AnimatedNumber;
