import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import {
  CalendarCheck2,
  ChevronDown,
  HelpCircle,
  LogOut,
  MapPin,
  User,
} from 'lucide-react';
import { formatNumber } from '../../../../../i18n/formatters';

export function UserProfileMenu({
  profile,
  isOpen,
  onToggle,
  onClose,
  onNavigateSection,
}) {
  const { t, i18n } = useTranslation(['dashboard', 'common']);
  const containerRef = useRef(null);
  const language = i18n.resolvedLanguage || i18n.language;

  const displayName = t('customerDashboard.header.profile.displayName', {
    defaultValue: profile.displayName,
  });
  const fullName = t('customerDashboard.header.profile.fullName', {
    defaultValue: profile.fullName,
  });
  const neighborhood = t('customerDashboard.header.profile.neighborhood', {
    defaultValue: profile.neighborhood,
  });

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        onClose();
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const handleItemSelect = (sectionId) => {
    onClose();
    if (onNavigateSection) {
      onNavigateSection(sectionId);
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        aria-label={t('customerDashboard.header.profileMenu.triggerAria', {
          name: fullName,
        })}
        className="inline-flex min-h-[44px] items-center gap-2.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] ps-1.5 pe-3.5 text-sm font-medium text-[var(--color-text-primary)] transition-colors hover:border-[var(--color-primary-border)] hover:bg-[var(--color-background-secondary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] focus-visible:ring-offset-2 cursor-pointer"
      >
        <span
          aria-hidden="true"
          className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--color-success-bg)] text-xs font-bold tracking-tight text-[var(--color-primary-text)]"
        >
          {profile.initials}
        </span>
        <span className="max-w-[110px] truncate font-semibold text-[var(--color-text-primary)]">
          {displayName}
        </span>
        <ChevronDown
          className={`h-4 w-4 text-[var(--color-text-muted)] transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-[var(--color-primary-text)]' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <div
          role="menu"
          aria-label={t('customerDashboard.header.profileMenu.menuAria')}
          className="absolute end-0 top-[calc(100%+10px)] z-50 w-64 rounded-2xl border border-[var(--color-border)]/80 bg-[var(--color-surface)] p-2 shadow-[var(--shadow-lg)]"
        >
          <div className="border-b border-[var(--color-divider)] px-3 py-2.5">
            <p className="truncate font-display text-sm font-bold text-[var(--color-text-primary)]">
              {fullName}
            </p>
            <p
              dir="ltr"
              className="mt-0.5 truncate text-start text-xs text-[var(--color-text-muted)] msw-ltr-isolate"
            >
              {profile.email}
            </p>
            <p className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-medium text-[var(--color-primary-text)]">
              <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
              {t('customerDashboard.header.profileMenu.neighborhoodErrands', {
                neighborhood,
                count: formatNumber(profile.completedErrands, { language }),
              })}
            </p>
          </div>

          <div className="mt-1.5 flex flex-col gap-0.5">
            <button
              type="button"
              role="menuitem"
              onClick={() => handleItemSelect('bookings')}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-start text-sm font-medium text-[var(--color-text-primary)] transition-colors hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-primary-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
            >
              <CalendarCheck2 className="h-4 w-4 text-[var(--color-text-muted)]" aria-hidden="true" />
              {t('customerDashboard.header.profileMenu.myBookings')}
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => handleItemSelect('home')}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-start text-sm font-medium text-[var(--color-text-primary)] transition-colors hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-primary-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
            >
              <User className="h-4 w-4 text-[var(--color-text-muted)]" aria-hidden="true" />
              {t('customerDashboard.header.profileMenu.profilePreferences')}
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => handleItemSelect('support')}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-start text-sm font-medium text-[var(--color-text-primary)] transition-colors hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-primary-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
            >
              <HelpCircle className="h-4 w-4 text-[var(--color-text-muted)]" aria-hidden="true" />
              {t('customerDashboard.header.profileMenu.helpSupport')}
            </button>
          </div>

          <div className="mt-1.5 border-t border-[var(--color-divider)] pt-1.5">
            <button
              type="button"
              role="menuitem"
              onClick={onClose}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-start text-xs font-medium text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-background-secondary)] hover:text-[var(--color-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5 msw-rtl-flip" aria-hidden="true" />
              {t('customerDashboard.header.profileMenu.signOutPreview')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default UserProfileMenu;
