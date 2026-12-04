import { useEffect, useState } from 'react';

export function useScrollProgress(scrolledThreshold = 12) {
  const [scrollState, setScrollState] = useState({
    progress: 0,
    isScrolled: false,
  });

  useEffect(() => {
    const updateScrollState = () => {
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress =
        maxScroll > 0 ? Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100)) : 0;

      setScrollState({
        progress,
        isScrolled: window.scrollY > scrolledThreshold,
      });
    };

    updateScrollState();
    window.addEventListener('scroll', updateScrollState, { passive: true });
    window.addEventListener('resize', updateScrollState, { passive: true });

    return () => {
      window.removeEventListener('scroll', updateScrollState);
      window.removeEventListener('resize', updateScrollState);
    };
  }, [scrolledThreshold]);

  return scrollState;
}
