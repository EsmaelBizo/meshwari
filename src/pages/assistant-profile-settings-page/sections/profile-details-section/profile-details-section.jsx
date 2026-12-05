import { Camera, ChevronDown, RotateCcw, Star } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Button from '../../../../components/ui/button';
import StatusDot from '../../../../components/ui/status-dot';
import SectionCard from '../../components/section-card';
import {
  AVATAR_THEMES,
  LANGUAGE_OPTIONS,
  getInitials,
} from '../../data/assistant-profile-data';

const INPUT_BASE_CLASS =
  'min-h-[44px] w-full rounded-xl border bg-[var(--color-surface)] px-3.5 py-2.5 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-subtle)] transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--color-focus-ring)]/25';

function getInputClass(hasError) {
  return `${INPUT_BASE_CLASS} ${
    hasError
      ? 'border-[var(--color-error)] focus:border-[var(--color-error)] focus:ring-[var(--color-error)]/30'
      : 'border-[var(--color-border)] hover:border-[var(--color-primary-border)]/50 focus:border-[var(--color-primary-border)]'
  }`;
}

export function ProfileDetailsSection({
  savedProfile,
  profileDraft,
  fieldErrors,
  isDirty,
  isSaving,
  onFieldChange,
  onReset,
  onSave,
  onOpenEditPhoto,
}) {
  const { t } = useTranslation(['profile', 'common']);
  const fullName =
    `${savedProfile.firstName} ${savedProfile.lastName}`.trim() ||
    t('assistant.profileDetails.fallbackName');
  const initials = getInitials(savedProfile.firstName, savedProfile.lastName);
  const avatarTheme =
    AVATAR_THEMES.find((theme) => theme.id === savedProfile.avatarThemeId) ||
    AVATAR_THEMES[0];

  const handleSubmit = (event) => {
    event.preventDefault();
    onSave();
  };

  return (
    <SectionCard headingId="profile-details-heading">
      {/* Assistant identity header */}
      <div className="mb-6 flex flex-col gap-4 border-b border-[var(--color-divider)] pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-4">
          {savedProfile.avatarImageUrl ? (
            <img
              src={savedProfile.avatarImageUrl}
              alt={fullName}
              className="h-16 w-16 shrink-0 rounded-2xl border border-[var(--color-border)] object-cover"
            />
          ) : (
            <div
              aria-hidden="true"
              className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl font-display text-xl font-bold tracking-[-0.02em] ring-1 ${avatarTheme.bgClass} ${avatarTheme.textClass} ${avatarTheme.ringClass}`}
            >
              {initials}
            </div>
          )}

          <div className="min-w-0">
            <h2
              id="profile-details-heading"
              className="truncate font-display text-lg font-semibold tracking-[-0.015em] text-[var(--color-text-primary)] sm:text-xl"
            >
              {fullName}
            </h2>

            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[var(--color-text-muted)] sm:text-sm">
              <span className="inline-flex items-center gap-1.5 font-medium text-[var(--color-primary-text)]">
                <StatusDot size="sm" />
                <span>{t(savedProfile.roleLabelKey)}</span>
              </span>
              {savedProfile.memberSince && (
                <>
                  <span aria-hidden="true" className="text-[var(--color-border)]">
                    &bull;
                  </span>
                  <span>
                    {t('assistant.profileDetails.memberSince', {
                      year: savedProfile.memberSince,
                    })}
                  </span>
                </>
              )}
            </div>

            {savedProfile.rating !== null && savedProfile.ratingCount > 0 && (
              <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[var(--color-background-secondary)] px-2.5 py-1 text-xs font-semibold text-[var(--color-text-primary)]">
                <Star
                  className="h-3.5 w-3.5 fill-[#F5B400] text-[#F5B400]"
                  aria-hidden="true"
                />
                <span>{savedProfile.rating.toFixed(1)}</span>
                <span className="font-normal text-[var(--color-text-muted)]">
                  {t('assistant.profileDetails.ratingCount', {
                    count: savedProfile.ratingCount,
                  })}
                </span>
              </div>
            )}
          </div>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={onOpenEditPhoto}
          className="w-full shrink-0 sm:w-auto"
        >
          <Camera className="h-4 w-4" aria-hidden="true" />
          <span>{t('assistant.profileDetails.editPhoto')}</span>
        </Button>
      </div>

      {/* Editable profile details form */}
      <form onSubmit={handleSubmit} noValidate>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
          <div>
            <label
              htmlFor="assistant-first-name"
              className="mb-1.5 block text-sm font-medium text-[var(--color-text-primary)]"
            >
              {t('assistant.profileDetails.firstNameLabel')}
            </label>
            <input
              id="assistant-first-name"
              name="firstName"
              type="text"
              autoComplete="given-name"
              value={profileDraft.firstName}
              onChange={(event) => onFieldChange('firstName', event.target.value)}
              aria-invalid={Boolean(fieldErrors.firstName)}
              aria-describedby={
                fieldErrors.firstName ? 'assistant-first-name-error' : undefined
              }
              className={getInputClass(Boolean(fieldErrors.firstName))}
            />
            {fieldErrors.firstName && (
              <p
                id="assistant-first-name-error"
                className="mt-1.5 text-xs font-medium text-[var(--meshwari-error)]"
              >
                {t(`assistant.profileDetails.validation.${fieldErrors.firstName}`)}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="assistant-last-name"
              className="mb-1.5 block text-sm font-medium text-[var(--color-text-primary)]"
            >
              {t('assistant.profileDetails.lastNameLabel')}
            </label>
            <input
              id="assistant-last-name"
              name="lastName"
              type="text"
              autoComplete="family-name"
              value={profileDraft.lastName}
              onChange={(event) => onFieldChange('lastName', event.target.value)}
              aria-invalid={Boolean(fieldErrors.lastName)}
              aria-describedby={
                fieldErrors.lastName ? 'assistant-last-name-error' : undefined
              }
              className={getInputClass(Boolean(fieldErrors.lastName))}
            />
            {fieldErrors.lastName && (
              <p
                id="assistant-last-name-error"
                className="mt-1.5 text-xs font-medium text-[var(--meshwari-error)]"
              >
                {t(`assistant.profileDetails.validation.${fieldErrors.lastName}`)}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="assistant-email"
              className="mb-1.5 block text-sm font-medium text-[var(--color-text-primary)]"
            >
              {t('assistant.profileDetails.emailLabel')}
            </label>
            <input
              id="assistant-email"
              name="email"
              type="email"
              dir="ltr"
              autoComplete="email"
              value={profileDraft.email}
              onChange={(event) => onFieldChange('email', event.target.value)}
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={
                fieldErrors.email ? 'assistant-email-error' : undefined
              }
              className={getInputClass(Boolean(fieldErrors.email))}
            />
            {fieldErrors.email && (
              <p
                id="assistant-email-error"
                className="mt-1.5 text-xs font-medium text-[var(--meshwari-error)]"
              >
                {t(`assistant.profileDetails.validation.${fieldErrors.email}`)}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="assistant-phone"
              className="mb-1.5 block text-sm font-medium text-[var(--color-text-primary)]"
            >
              {t('assistant.profileDetails.phoneLabel')}
            </label>
            <input
              id="assistant-phone"
              name="phone"
              type="tel"
              dir="ltr"
              autoComplete="tel"
              value={profileDraft.phone}
              onChange={(event) => onFieldChange('phone', event.target.value)}
              aria-invalid={Boolean(fieldErrors.phone)}
              aria-describedby={
                fieldErrors.phone ? 'assistant-phone-error' : undefined
              }
              className={getInputClass(Boolean(fieldErrors.phone))}
            />
            {fieldErrors.phone && (
              <p
                id="assistant-phone-error"
                className="mt-1.5 text-xs font-medium text-[var(--meshwari-error)]"
              >
                {t(`assistant.profileDetails.validation.${fieldErrors.phone}`)}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="assistant-language"
              className="mb-1.5 block text-sm font-medium text-[var(--color-text-primary)]"
            >
              {t('assistant.profileDetails.preferredLanguageLabel')}
            </label>
            <div className="relative">
              <select
                id="assistant-language"
                name="preferredLanguage"
                value={profileDraft.preferredLanguage}
                onChange={(event) =>
                  onFieldChange('preferredLanguage', event.target.value)
                }
                className={`${getInputClass(false)} appearance-none pe-10`}
              >
                {LANGUAGE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {t(option.labelKey)}
                  </option>
                ))}
              </select>
              <ChevronDown
                aria-hidden="true"
                className="pointer-events-none absolute end-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="assistant-city"
              className="mb-1.5 block text-sm font-medium text-[var(--color-text-primary)]"
            >
              {t('assistant.profileDetails.cityLabel')}
            </label>
            <input
              id="assistant-city"
              name="city"
              type="text"
              autoComplete="address-level2"
              placeholder={t('assistant.profileDetails.cityPlaceholder')}
              value={profileDraft.city}
              onChange={(event) => onFieldChange('city', event.target.value)}
              className={getInputClass(false)}
            />
          </div>
        </div>

        {/* Form footer with honest local-only status & primary action */}
        <div className="mt-6 flex flex-col-reverse gap-3 border-t border-[var(--color-divider)] pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs leading-relaxed text-[var(--color-text-muted)]">
            {isDirty
              ? t('assistant.profileDetails.unsavedNotice')
              : t('assistant.profileDetails.previewNotice')}
          </p>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            {isDirty && (
              <Button
                variant="outline"
                size="sm"
                onClick={onReset}
                disabled={isSaving}
                className="w-full sm:w-auto"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>{t('common:actions.reset')}</span>
              </Button>
            )}

            <Button
              type="submit"
              variant="primary"
              size="md"
              disabled={!isDirty || isSaving}
              className={`w-full sm:w-auto ${
                !isDirty || isSaving
                  ? 'cursor-not-allowed opacity-55 shadow-none hover:translate-y-0'
                  : ''
              }`}
            >
              {isSaving
                ? t('assistant.profileDetails.saving')
                : t('common:actions.saveChanges')}
            </Button>
          </div>
        </div>
      </form>
    </SectionCard>
  );
}

export default ProfileDetailsSection;
