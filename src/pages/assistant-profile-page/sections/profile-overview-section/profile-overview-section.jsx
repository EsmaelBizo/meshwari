import { useState } from 'react';
import {
  Check,
  CheckSquare,
  Heart,
  MapPin,
  Share2,
  Star,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { formatNumber } from '../../../../i18n/formatters';
import ServiceCard from './components/service-card';
import SkillTagList from './components/skill-tag-list';

/**
 * Primary assistant profile overview card:
 * decorative brand banner, portrait + identity, key trust metrics,
 * About narrative, and interactive Services & skills.
 */
export function ProfileOverviewSection({
  assistant,
  selectedServiceId,
  onSelectService,
  isSaved = false,
  onToggleSave,
}) {
  const { t, i18n } = useTranslation(['services', 'common']);
  const [imageError, setImageError] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const handleShare = async () => {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(window.location.href);
      }
    } catch {
      // Clipboard API may be unavailable in restricted contexts; show feedback gracefully
    }
    setCopiedLink(true);
    window.setTimeout(() => setCopiedLink(false), 2200);
  };

  const experienceLevel = assistant.liveProfile
    ? assistant.experienceLevelCode
      ? t(`common:experienceLevels.${assistant.experienceLevelCode}`, {
          defaultValue: assistant.experienceLevel || '—',
        })
      : assistant.experienceLevel || '—'
    : t('assistantProfile.mockData.experienceLevel', {
        defaultValue: assistant.experienceLevel,
      });
  const specialtySummary = assistant.liveProfile
    ? assistant.specialtySummary || '—'
    : t('assistantProfile.mockData.specialtySummary', {
        defaultValue: assistant.specialtySummary,
      });
  const location = assistant.liveProfile
    ? assistant.location || '—'
    : t('assistantProfile.mockData.location', {
        defaultValue: assistant.location,
      });
  const aboutText = assistant.liveProfile
    ? assistant.about || '—'
    : t('assistantProfile.mockData.about', {
        defaultValue: assistant.about,
      });

  const formattedRating =
    assistant.rating == null
      ? '—'
      : formatNumber(assistant.rating, {
          language: i18n.language,
          minimumFractionDigits: 1,
          maximumFractionDigits: 1,
        });
  const formattedTasks = formatNumber(assistant.completedTasks, {
    language: i18n.language,
  });

  return (
    <section
      aria-labelledby="assistant-name-heading"
      className="overflow-hidden rounded-2xl border border-[var(--color-divider)] bg-[var(--color-surface)] shadow-[var(--shadow-xs)]"
    >
      {/* Decorative Meshwari soft-gradient header banner */}
      <div
        aria-hidden="true"
        className="relative z-0 h-24 overflow-hidden bg-gradient-to-r from-[var(--color-primary-soft)] via-[var(--color-background-secondary)] to-[var(--color-accent-soft)] sm:h-28"
      >
        <div className="absolute -end-8 -top-12 h-40 w-40 rounded-full border border-[var(--color-primary-border)]/10" />
        <div className="absolute end-14 -top-10 h-28 w-28 rounded-full bg-[var(--color-accent)]/25" />
        <div className="absolute end-6 -top-16 h-48 w-48 rounded-full border border-[var(--color-accent)]/25" />
      </div>

      {/* Card body */}
      <div className="px-5 pb-6 sm:px-7 sm:pb-7">
        {/* Identity header overlapping banner */}
        <div className="relative z-10 -mt-11 flex flex-col gap-4 sm:-mt-12 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex items-end gap-4">
            <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border-4 border-white bg-[var(--color-primary-soft-hover)] shadow-[0_6px_18px_rgba(0,60,57,0.1)] sm:h-[88px] sm:w-[88px]">
              {!imageError && assistant.avatarUrl ? (
                <img
                  src={assistant.avatarUrl}
                  alt={t('assistantProfile.overview.portraitAlt', {
                    name: assistant.name,
                  })}
                  onError={() => setImageError(true)}
                  className="h-full w-full object-cover object-top"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center font-display text-xl font-bold text-[var(--color-primary-text)]">
                  {assistant.initials}
                </div>
              )}
            </div>

            <div className="relative z-10 min-w-0 pb-0.5 pt-11 sm:pt-12">
              <h2
                id="assistant-name-heading"
                className="truncate font-display text-xl font-bold tracking-[-0.02em] text-[var(--color-text-primary)] sm:text-2xl"
              >
                {assistant.name}
              </h2>
              <p className="mt-0.5 text-sm text-[var(--color-text-muted)]">
                {experienceLevel} &middot; {specialtySummary}
              </p>
            </div>
          </div>

          {/* Save & Share utility controls */}
          <div className="flex items-center gap-2 self-start sm:self-end sm:pb-1">
            <button
              type="button"
              onClick={onToggleSave}
              aria-pressed={isSaved}
              aria-label={
                isSaved
                  ? t('assistantProfile.overview.unsaveAria')
                  : t('assistantProfile.overview.saveAria')
              }
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer ${
                isSaved
                  ? 'border-[var(--color-primary-border)] bg-[var(--color-primary-soft)] text-[var(--color-primary-text)]'
                  : 'border-[var(--color-divider)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:border-[var(--color-primary-border)]/40 hover:text-[var(--color-primary-text)]'
              }`}
            >
              <Heart
                className={`h-3.5 w-3.5 ${isSaved ? 'fill-[var(--color-primary-text)] text-[var(--color-primary-text)]' : ''}`}
                aria-hidden="true"
              />
              <span>
                {isSaved
                  ? t('assistantProfile.overview.saved')
                  : t('assistantProfile.overview.save')}
              </span>
            </button>

            <button
              type="button"
              onClick={handleShare}
              aria-label={t('assistantProfile.overview.copyLinkAria')}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[var(--color-divider)] bg-[var(--color-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--color-text-secondary)] transition-colors hover:border-[var(--color-primary-border)]/40 hover:text-[var(--color-primary-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
            >
              {copiedLink ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[var(--color-primary-text)]" aria-hidden="true" />
                  <span className="text-[var(--color-primary-text)]">
                    {t('assistantProfile.overview.copied')}
                  </span>
                </>
              ) : (
                <>
                  <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t('assistantProfile.overview.share')}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Key trust & activity metrics */}
        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2.5 border-b border-[var(--color-divider)]/80 pb-5 text-sm text-[var(--color-text-primary)]">
          <div className="inline-flex items-center gap-1.5">
            <Star
              className="h-4 w-4 fill-[#D99B26] text-[#D99B26]"
              aria-hidden="true"
            />
            <span className="font-semibold">{formattedRating}</span>
          </div>

          <div className="inline-flex items-center gap-1.5 text-[var(--color-text-primary)]">
            <CheckSquare
              className="h-4 w-4 text-[var(--color-primary-text)]"
              aria-hidden="true"
            />
            <span>
              {t('assistantProfile.overview.tasksCompleted', {
                count: formattedTasks,
              })}
            </span>
          </div>

          <div className="inline-flex items-center gap-1.5 text-[var(--color-text-primary)]">
            <MapPin className="h-4 w-4 text-[var(--color-primary-text)]" aria-hidden="true" />
            <span>{location}</span>
          </div>
        </div>

        {/* About */}
        <div className="mt-5">
          <h3 className="font-display text-base font-semibold text-[var(--color-text-primary)]">
            {t('assistantProfile.overview.about')}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-[var(--color-text-secondary)] sm:text-[15px]">
            {aboutText}
          </p>
        </div>

        {/* Services & skills */}
        <div className="mt-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-semibold text-[var(--color-text-primary)]">
                {t('assistantProfile.overview.servicesSkills')}
              </h3>
              <p className="mt-0.5 text-xs text-[var(--color-text-muted)] sm:text-[13px]">
                {t('assistantProfile.overview.servicesSkillsSubtitle')}
              </p>
            </div>
            {selectedServiceId && (
              <button
                type="button"
                onClick={() => onSelectService(null)}
                className="text-xs font-semibold text-[var(--color-primary-text)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] rounded cursor-pointer"
              >
                {t('assistantProfile.overview.clearSelection')}
              </button>
            )}
          </div>

          <div className="mt-3.5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            {(assistant.services || []).map((service) => (
              <ServiceCard
                key={service.id}
                service={service}
                isSelected={selectedServiceId === service.id}
                onSelect={(id) =>
                  onSelectService(selectedServiceId === id ? null : id)
                }
              />
            ))}
          </div>

          <SkillTagList
            skills={assistant.skills}
            selectedServiceId={selectedServiceId}
            onSkillClick={(skill) => onSelectService(skill.serviceId)}
          />
        </div>
      </div>
    </section>
  );
}

export default ProfileOverviewSection;
