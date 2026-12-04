import { useEffect, useState } from 'react';

export function useActiveSection(sectionIds = []) {
  const [activeSection, setActiveSection] = useState('');

  useEffect(() => {
    if (!sectionIds.length || typeof IntersectionObserver === 'undefined') {
      return undefined;
    }

    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    if (!elements.length) return undefined;

    const lastElement = elements[elements.length - 1];

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );

    elements.forEach((element) => observer.observe(element));

    const handleScroll = () => {
      const scrollBottom = window.innerHeight + window.scrollY;
      const pageHeight = document.documentElement.scrollHeight;

      if (scrollBottom >= pageHeight - 24) {
        setActiveSection(lastElement.id);
        return;
      }

      if (window.scrollY < 100) {
        const firstRect = elements[0].getBoundingClientRect();
        if (firstRect.top > window.innerHeight * 0.45) {
          setActiveSection('');
          return;
        }
      }

      const probeY = window.innerHeight * 0.4;
      for (const element of elements) {
        const rect = element.getBoundingClientRect();
        if (rect.top <= probeY && rect.bottom >= probeY) {
          setActiveSection(element.id);
          break;
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', handleScroll);
    };
  }, [sectionIds]);

  return sectionIds.length ? activeSection : '';
}
