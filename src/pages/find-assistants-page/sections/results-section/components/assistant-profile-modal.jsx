import { useEffect, useState } from 'react';
import {
  BadgeCheck,
  CheckCircle2,
  Clock,
  MapPin,
  MessageSquare,
  Star,
  X,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Button from '../../../../../components/ui/button';
import { formatCurrency, formatNumber } from '../../../../../i18n/formatters';

const AVATAR_TONES = {
  mint: 'bg-[var(--color-primary-soft)] text-[var(--color-primary-text)]',
  rose: 'bg-[var(--color-error-bg)] text-[var(--color-error)]',
  sky: 'bg-[var(--color-info-bg)] text-[var(--color-info)]',
};

/**
 * Accessible frontend-only profile preview modal opened from "View profile".
 */
export function AssistantProfileModal({ assistant, onClose, onSelectAssistant, onViewFullProfile }) {
  const { t, i18n } = useTranslation(['services', 'common']);
  const [requestedAssistantId, setRequestedAssistantId] = useState(null);
  const demoRequested = Boolean(assistant?.id && requestedAssistantId === assistant.id);

  useEffect(() => {
    if (!assistant) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [assistant, onClose]);

  if (!assistant) return null;

  const avatarClasses = AVATAR_TONES[assistant.avatarTone] || AVATAR_TONES.mint;

  const specialty = assistant.specialty
    ? t(`findAssistants.assistants.${assistant.id}.specialty`, {
        defaultValue: assistant.specialty,
      })
    : '';
  const bio = assistant.bio
    ? t(`findAssistants.assistants.${assistant.id}.bio`, {
        defaultValue: assistant.bio,
      })
    : '';
  const responseTime = assistant.responseTime
    ? t(`findAssistants.assistants.${assistant.id}.responseTime`, {
        defaultValue: assistant.responseTime,
      })
    : '';
  const workArea = assistant.workArea
    ? t(`findAssistants.workAreas.${assistant.workArea}`, {
        defaultValue: assistant.workArea,
      })
    : '';
  const availabilityLabel = assistant.availabilityKey
    ? t(`findAssistants.availabilityLabels.${assistant.availabilityKey}`, {
        defaultValue: assistant.availabilityLabel,
      })
    : assistant.availabilityLabel;

  const formattedRating =
    assistant.rating == null
      ? '—'
      : formatNumber(assistant.rating, {
          language: i18n.language,
          minimumFractionDigits: 1,
          maximumFractionDigits: 1,
        });
  const formattedJobs = formatNumber(assistant.completedJobs, {
    language: i18n.language,
  });
  const formattedFee = Number.isFinite(assistant.startingFee)
    ? formatCurrency(assistant.startingFee, {
        language: i18n.language,
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      })
    : '—';

  const handleRequestClick = () => {
    if (onSelectAssistant) {
      onSelectAssistant(assistant);
    }
    if (assistant?.id) {
      setRequestedAssistantId(assistant.id);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="assistant-profile-title"
    >
      <div
        className="fixed inset-0 bg-[var(--color-modal-backdrop)] backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-[var(--color-divider)] bg-[var(--color-surface)] shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[var(--color-divider)] p-5 sm:p-6">
          <div className="flex items-start gap-3.5 min-w-0">
            <div
              aria-hidden="true"
              className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl font-display text-lg font-bold ${avatarClasses}`}
            >
              {assistant.initials}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <h2
                  id="assistant-profile-title"
                  className="font-display text-xl font-bold tracking-[-0.02em] text-[var(--color-text-primary)]"
                >
                  {assistant.name}
                </h2>
                {assistant.verified && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[var(--color-primary-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--color-primary-text)]">
                    <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    {t('findAssistants.profileModal.verified')}
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-sm text-[var(--color-text-muted)]">{specialty}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t('findAssistants.profileModal.closeAria')}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[var(--color-text-secondary)] hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-primary-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 space-y-5 overflow-y-auto p-5 sm:p-6">
          {/* Key stats */}
          <div className="grid grid-cols-3 gap-2.5 rounded-xl bg-[var(--color-background-secondary)] p-3.5 text-center">
            <div>
              <div className="flex items-center justify-center gap-1 font-display text-base font-bold text-[var(--color-text-primary)]">
                <Star className="h-4 w-4 fill-[#F5B400] text-[#F5B400]" aria-hidden="true" />
                {formattedRating}
              </div>
              <span className="text-[11px] text-[var(--color-text-muted)]">
                {t('findAssistants.profileModal.rating')}
              </span>
            </div>
            <div className="border-x border-[var(--color-border)]/70">
              <div className="font-display text-base font-bold text-[var(--color-text-primary)]">
                {formattedJobs}
              </div>
              <span className="text-[11px] text-[var(--color-text-muted)]">
                {t('findAssistants.profileModal.completed')}
              </span>
            </div>
            {responseTime ? (
              <div>
                <div className="font-display text-base font-bold text-[var(--color-text-primary)]">
                  {responseTime}
                </div>
                <span className="text-[11px] text-[var(--color-text-muted)]">
                  {t('findAssistants.profileModal.avgReply')}
                </span>
              </div>
            ) : null}
          </div>

          {/* About */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.06em] text-[var(--color-text-subtle)]">
              {t('findAssistants.profileModal.about')}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--color-text-secondary)]">{bio}</p>
          </div>

          {/* Logistics */}
          <div className="flex flex-wrap gap-4 text-xs text-[var(--color-text-secondary)]">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-[var(--color-primary-text)]" aria-hidden="true" />
              {t('findAssistants.profileModal.coversArea', { area: workArea })}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-[var(--color-primary-text)]" aria-hidden="true" />
              {availabilityLabel}
            </span>
          </div>

          {/* Recent reviews */}
          {assistant.reviews?.length > 0 && (
            <div>
              <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.06em] text-[var(--color-text-subtle)]">
                <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                {t('findAssistants.profileModal.recentFeedback')}
              </h3>
              <ul className="mt-2.5 space-y-2.5">
                {assistant.reviews.map((review) => (
                  <li
                    key={review.id}
                    className="rounded-xl border border-[var(--color-divider)] bg-[var(--color-background)] p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-[var(--color-text-primary)]">{review.author}</span>
                      <span className="text-[var(--color-text-subtle)]">
                        {t(
                          `findAssistants.assistants.${assistant.id}.reviews.${review.id}.date`,
                          { defaultValue: review.date }
                        )}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--color-text-secondary)]">
                      &ldquo;
                      {t(
                        `findAssistants.assistants.${assistant.id}.reviews.${review.id}.text`,
                        { defaultValue: review.text }
                      )}
                      &rdquo;
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {demoRequested && (
            <div
              role="status"
              className="flex items-start gap-2.5 rounded-xl border border-[var(--color-primary-border)]/25 bg-[var(--color-primary-soft)] p-3.5 text-xs text-[var(--color-text-primary)]"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary-text)]" aria-hidden="true" />
              <p className="leading-relaxed">
                <strong>{t('findAssistants.profileModal.demoSelectedTitle')}</strong>{' '}
                {t('findAssistants.profileModal.demoSelectedText', {
                  name: assistant.name,
                })}
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-col gap-3 border-t border-[var(--color-divider)] bg-[var(--color-background)] p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <span className="block text-[11px] text-[var(--color-text-subtle)]">
              {t('findAssistants.profileModal.startingFrom')}
            </span>
            <span className="font-display text-xl font-bold text-[var(--color-text-primary)]">
              {formattedFee}
              <span className="ms-1 font-sans text-xs font-normal text-[var(--color-text-muted)]">
                {t('findAssistants.profileModal.perTaskConfirmed')}
              </span>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {onViewFullProfile ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  onClose();
                  onViewFullProfile(assistant);
                }}
              >
                {t('findAssistants.profileModal.fullProfile')}
              </Button>
            ) : (
              <Button variant="outline" size="sm" onClick={onClose}>
                {t('findAssistants.profileModal.close')}
              </Button>
            )}
            <Button variant="primary" size="sm" onClick={handleRequestClick}>
              {demoRequested
                ? t('findAssistants.profileModal.selectedDemo')
                : t('findAssistants.profileModal.selectAssistant')}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AssistantProfileModal;
