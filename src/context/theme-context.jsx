import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

export const THEME_STORAGE_KEY = 'meshwari-theme';

export const THEME_MODES = {
  LIGHT: 'light',
  DARK: 'dark',
  SYSTEM: 'system',
};

const VALID_MODES = new Set(Object.values(THEME_MODES));

function getSystemTheme() {
  if (typeof window === 'undefined' || !window.matchMedia) {
    return THEME_MODES.LIGHT;
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches
    ? THEME_MODES.DARK
    : THEME_MODES.LIGHT;
}

function readStoredThemeMode() {
  if (typeof window === 'undefined') {
    return THEME_MODES.SYSTEM;
  }
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    return VALID_MODES.has(stored) ? stored : THEME_MODES.SYSTEM;
  } catch {
    return THEME_MODES.SYSTEM;
  }
}

function applyThemeToDocument(mode, resolvedTheme, { animate = false } = {}) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (animate && !prefersReducedMotion) {
    root.classList.add('msw-theme-transition');
    window.setTimeout(() => {
      root.classList.remove('msw-theme-transition');
    }, 240);
  }

  root.setAttribute('data-theme', resolvedTheme);
  root.setAttribute('data-theme-mode', mode);
  root.classList.toggle('dark', resolvedTheme === THEME_MODES.DARK);
  root.style.colorScheme = resolvedTheme;
}

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [themeMode, setThemeModeState] = useState(readStoredThemeMode);
  const [systemTheme, setSystemTheme] = useState(getSystemTheme);

  const resolvedTheme = themeMode === THEME_MODES.SYSTEM ? systemTheme : themeMode;

  useEffect(() => {
    applyThemeToDocument(themeMode, resolvedTheme, { animate: false });
  }, [themeMode, resolvedTheme]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (event) => {
      setSystemTheme(event.matches ? THEME_MODES.DARK : THEME_MODES.LIGHT);
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    const handleStorage = (event) => {
      if (event.key !== THEME_STORAGE_KEY) return;
      const next = VALID_MODES.has(event.newValue) ? event.newValue : THEME_MODES.SYSTEM;
      setThemeModeState(next);
    };

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const setThemeMode = useCallback((nextMode) => {
    if (!VALID_MODES.has(nextMode)) return;
    const nextResolved = nextMode === THEME_MODES.SYSTEM ? getSystemTheme() : nextMode;
    applyThemeToDocument(nextMode, nextResolved, { animate: true });
    setThemeModeState(nextMode);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, nextMode);
    } catch {
      // Ignore storage quota or private-mode restrictions
    }
  }, []);

  const value = useMemo(
    () => ({
      themeMode,
      resolvedTheme,
      isDark: resolvedTheme === THEME_MODES.DARK,
      setThemeMode,
    }),
    [themeMode, resolvedTheme, setThemeMode]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}

export default ThemeProvider;
