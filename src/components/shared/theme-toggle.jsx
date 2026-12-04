import { useRef } from 'react';
import { Monitor, Moon, Sun } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { THEME_MODES, useTheme } from '../../context/theme-context';

const THEME_OPTIONS = [
  { value: THEME_MODES.LIGHT, labelKey: 'theme.light', icon: Sun },
  { value: THEME_MODES.DARK, labelKey: 'theme.dark', icon: Moon },
  { value: THEME_MODES.SYSTEM, labelKey: 'theme.system', icon: Monitor },
];

/**
 * Accessible 3-mode theme selector (Light / Dark / System).
 * Supports RTL-aware keyboard arrow navigation (roving tabindex radio group),
 * compact icon-only mode for headers, and labeled mode for drawers/settings.
 */
export function ThemeToggle({
  showLabels = false,
  size = 'sm',
  className = '',
  ariaLabel,
}) {
  const { t, i18n } = useTranslation('common');
  const { themeMode, setThemeMode } = useTheme();
  const buttonRefs = useRef([]);
  const isRtl = i18n.dir() === 'rtl';

  const handleKeyDown = (event, index) => {
    let nextIndex = null;
    const forwardKey = isRtl ? 'ArrowLeft' : 'ArrowRight';
    const backwardKey = isRtl ? 'ArrowRight' : 'ArrowLeft';

    if (event.key === forwardKey || event.key === 'ArrowDown') {
      nextIndex = (index + 1) % THEME_OPTIONS.length;
    } else if (event.key === backwardKey || event.key === 'ArrowUp') {
      nextIndex = (index - 1 + THEME_OPTIONS.length) % THEME_OPTIONS.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = THEME_OPTIONS.length - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      const nextOption = THEME_OPTIONS[nextIndex];
      setThemeMode(nextOption.value);
      buttonRefs.current[nextIndex]?.focus();
    }
  };

  const buttonPadding = showLabels
    ? size === 'md'
      ? 'px-3 py-1.5 text-xs gap-1.5'
      : 'px-2.5 py-1.5 text-xs gap-1.5'
    : size === 'md'
      ? 'h-8 w-8'
      : 'h-7 w-7';

  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel || t('theme.ariaLabel')}
      className={`inline-flex items-center rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-0.5 ${className}`}
    >
      {THEME_OPTIONS.map((option, index) => {
        const Icon = option.icon;
        const isActive = themeMode === option.value;
        const label = t(option.labelKey);
        const optionAria = t('theme.optionAria', { mode: label });

        return (
          <button
            key={option.value}
            ref={(el) => {
              buttonRefs.current[index] = el;
            }}
            type="button"
            role="radio"
            aria-checked={isActive}
            aria-label={optionAria}
            title={optionAria}
            tabIndex={isActive ? 0 : -1}
            onClick={() => setThemeMode(option.value)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            className={`inline-flex cursor-pointer items-center justify-center rounded-[10px] font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] focus-visible:ring-offset-1 focus-visible:ring-offset-[var(--color-surface)] ${buttonPadding} ${
              isActive
                ? 'bg-[var(--color-surface-elevated)] text-[var(--color-primary-text)] shadow-[var(--shadow-xs)] ring-1 ring-[var(--color-border)]'
                : 'text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]'
            }`}
          >
            <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {showLabels && <span>{label}</span>}
          </button>
        );
      })}
    </div>
  );
}

export default ThemeToggle;
