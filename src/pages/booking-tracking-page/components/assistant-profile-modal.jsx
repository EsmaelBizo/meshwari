import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  CheckCircle2,
  Clock,
  Globe,
  MapPin,
  ShieldCheck,
  Star,
  X,
} from 'lucide-react';
import Button from '../../../components/ui/button';
import { formatNumber } from '../../../i18n/formatters';

const SPECIALTY_KEY_MAP = {
  Shopping: 'shopping',
  'Pickup & drop-off': 'pickupDropoff',
};

const LANGUAGE_KEY_MAP = {
  English: 'english',
  Arabic: 'arabic',
};

/**
 * Page-local modal for the assigned assistant profile
 * when the user clicks "View assistant profile".
 */
export function AssistantProfileModal({ isOpen, onClose, assistant }) {
  const { t, i18n } = useTranslation(['dashboard', 'common']);
  const language = i18n.resolvedLanguage || i18n.language;

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !assistant) return null;

  const assistantName = assistant?.name || '';
  const assistantArea = t('bookingTracking.sidebar.assistant.area', {
    defaultValue: assistant.area,
  });
  const assistantBadge = t('bookingTracking.sidebar.assistant.badge', {
    defaultValue: assistant.badge,
  });
  const assistantBio = t('bookingTracking.sidebar.assistant.bio', {
    defaultValue: assistant.bio,
  });
  const responseTime = t('bookingTracking.sidebar.assistant.responseTime', {
    defaultValue: assistant.responseTime,
  });

  const localizedSpecialties = assistant.specialties.map((specialty) => {
    const key = SPECIALTY_KEY_MAP[specialty];
    return key
      ? t(`bookingTracking.sidebar.assistant.specialties.${key}`, {
          defaultValue: specialty,
        })
      : specialty;
  });

  const localizedLanguages = assistant.languages.map((lang) => {
    const key = LANGUAGE_KEY_MAP[lang];
    return key
      ? t(`bookingTracking.sidebar.assistant.languages.${key}`, {
          defaultValue: lang,
        })
      : lang;
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--color-modal-backdrop)] p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="assistant-profile-modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-lg)]">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[var(--color-primary-soft-hover)] font-display text-lg font-bold text-[var(--color-primary-text)]">
              {assistant.initials}
            </div>
            <div>
              <h2
                id="assistant-profile-modal-title"
                className="font-display text-lg font-bold text-[var(--color-text-primary)]"
              >
                {assistantName}
              </h2>
              <p className="mt-0.5 flex items-center gap-1.5 text-sm text-[var(--color-text-secondary)]">
                <MapPin className="h-3.5 w-3.5 text-[var(--color-primary-text)]" aria-hidden="true" />
                <span>{assistantArea}</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t('bookingTracking.assistantModal.closeAria')}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-background-secondary)] hover:text-[var(--color-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-primary-soft)] px-3 py-1 text-xs font-semibold text-[var(--color-primary-text)]">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            {assistantBadge}
          </span>
          {assistant.verified && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-1 text-xs font-medium text-[var(--color-text-primary)]">
              <ShieldCheck className="h-3.5 w-3.5 text-[var(--color-primary-text)]" aria-hidden="true" />
              {t('bookingTracking.assistantModal.verifiedAssistant')}
            </span>
          )}
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-[var(--color-divider)] bg-[var(--color-background)] p-3.5">
            <p className="text-xs font-medium text-[var(--color-text-muted)]">
              {t('bookingTracking.assistantModal.rating')}
            </p>
            <p className="mt-1 flex items-center gap-1.5 font-display text-lg font-bold tabular-nums text-[var(--color-text-primary)]">
              <Star
                className="h-4 w-4 fill-[#E5A91D] text-[#E5A91D]"
                aria-hidden="true"
              />
              {assistant.rating != null
                ? formatNumber(assistant.rating, {
                    language,
                    minimumFractionDigits: 1,
                    maximumFractionDigits: 1,
                  })
                : '—'}
            </p>
          </div>
          <div className="rounded-xl border border-[var(--color-divider)] bg-[var(--color-background)] p-3.5">
            <p className="text-xs font-medium text-[var(--color-text-muted)]">
              {t('bookingTracking.assistantModal.completedTasks')}
            </p>
            <p className="mt-1 font-display text-lg font-bold tabular-nums text-[var(--color-text-primary)]">
              {formatNumber(assistant.completedTasks, { language })}
            </p>
          </div>
        </div>

        <div className="mt-5 space-y-3.5 border-t border-[var(--color-divider)] pt-4 text-sm">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--color-text-subtle)]">
              {t('bookingTracking.assistantModal.about')}
            </p>
            <p className="mt-1 leading-relaxed text-[var(--color-text-secondary)]">
              {assistantBio}
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--color-text-subtle)]">
              {t('bookingTracking.assistantModal.specialties')}
            </p>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {localizedSpecialties.map((specialty) => (
                <span
                  key={specialty}
                  className="rounded-lg border border-[var(--color-divider)] bg-[var(--color-background-secondary)] px-2.5 py-1 text-xs font-medium text-[var(--color-text-primary)]"
                >
                  {specialty}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-x-5 gap-y-2 pt-1 text-xs text-[var(--color-text-muted)]">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-[var(--color-primary-text)]" aria-hidden="true" />
              {responseTime}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Globe className="h-3.5 w-3.5 text-[var(--color-primary-text)]" aria-hidden="true" />
              {localizedLanguages.join(', ')}
            </span>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <Button variant="primary" size="sm" onClick={onClose} className="w-full sm:w-auto">
            {t('bookingTracking.assistantModal.done')}
          </Button>
        </div>
      </div>
    </div>
  );
}

export default AssistantProfileModal;
