import { useId, useState } from 'react';
import { AlertCircle, CheckCircle2, RotateCcw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Reveal from '../../../../components/shared/reveal';
import Button from '../../../../components/ui/button';
import { getInitials } from '../../data/profile-support-data';

const PHONE_PATTERN = /^[+]?[\d\s()-]{7,20}$/;

/**
 * Personal information card allowing the customer to view and update
 * their name via PATCH /users/me.
 */
export function PersonalInfoSection({
  profile,
  onSaveProfile,
  isSaving = false,
  saveError = '',
}) {
  const { t } = useTranslation(['profile', 'common']);
  const [fullName, setFullName] = useState(profile.fullName);
  const [phoneNumber, setPhoneNumber] = useState(profile.phoneNumber);
  const [errors, setErrors] = useState({});
  const [isSaved, setIsSaved] = useState(false);

  const fullNameId = useId();
  const phoneId = useId();

  const trimmedName = fullName.trim();
  const trimmedPhone = phoneNumber.trim();
  const isDirty = trimmedName !== profile.fullName;
  const initials = getInitials(trimmedName || profile.fullName);

  const validate = () => {
    const nextErrors = {};

    if (!trimmedName) {
      nextErrors.fullName = 'fullNameRequired';
    } else if (trimmedName.length < 2) {
      nextErrors.fullName = 'fullNameMinLength';
    }

    if (trimmedPhone && !PHONE_PATTERN.test(trimmedPhone)) {
      nextErrors.phoneNumber = 'phoneInvalid';
    }

    return nextErrors;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validationErrors = validate();

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setIsSaved(false);
      return;
    }

    setErrors({});
    try {
      await onSaveProfile({
        fullName: trimmedName,
        phoneNumber: trimmedPhone,
      });
      setIsSaved(true);
    } catch {
      setIsSaved(false);
    }
  };

  const handleReset = () => {
    setFullName(profile.fullName);
    setPhoneNumber(profile.phoneNumber);
    setErrors({});
    setIsSaved(false);
  };

  return (
    <Reveal delay={0} as="section" aria-labelledby="personal-info-heading">
      <div
        id="personal-information"
        className="rounded-2xl border border-[var(--color-border)]/90 bg-[var(--color-surface)] p-5 sm:p-6 lg:p-7 shadow-[var(--shadow-xs)]"
      >
        {/* Header with dynamic monogram avatar */}
        <div className="flex items-center gap-4">
          <div
            aria-hidden="true"
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-[var(--color-primary-border)]/20 bg-[var(--color-primary-soft)] font-display text-lg font-bold tracking-tight text-[var(--color-primary-text)]"
          >
            {initials}
          </div>
          <div className="min-w-0">
            <h2
              id="personal-info-heading"
              className="font-display text-base sm:text-[17px] font-bold tracking-[-0.01em] text-[var(--color-text-primary)]"
            >
              {t('customer.personalInfo.title')}
            </h2>
            <p className="mt-0.5 text-sm text-[var(--color-text-muted)]">
              {t('customer.personalInfo.subtitle')}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
          {/* Full name */}
          <div>
            <label
              htmlFor={fullNameId}
              className="block text-sm font-medium text-[var(--color-text-secondary)]"
            >
              {t('customer.personalInfo.fullNameLabel')}{' '}
              <span className="text-[var(--color-primary-text)]" aria-hidden="true">*</span>
            </label>
            <input
              id={fullNameId}
              name="fullName"
              type="text"
              autoComplete="name"
              required
              value={fullName}
              onChange={(event) => {
                setFullName(event.target.value);
                if (errors.fullName) {
                  setErrors((prev) => ({ ...prev, fullName: undefined }));
                }
                if (isSaved) setIsSaved(false);
              }}
              aria-invalid={Boolean(errors.fullName)}
              aria-describedby={errors.fullName ? `${fullNameId}-error` : undefined}
              placeholder={t('customer.personalInfo.fullNamePlaceholder')}
              className={`mt-2 block min-h-[44px] w-full rounded-xl border bg-[var(--color-surface)] px-3.5 py-2.5 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-subtle)] transition-colors focus:outline-none focus:ring-2 ${
                errors.fullName
                  ? 'border-[var(--color-error)] focus:border-[var(--color-error)] focus:ring-[var(--color-error)]/30'
                  : 'border-[var(--color-border)] hover:border-[var(--color-primary-border)]/50 focus:border-[var(--color-primary-border)] focus:ring-[var(--color-focus-ring)]/15'
              }`}
            />
            {errors.fullName && (
              <p
                id={`${fullNameId}-error`}
                role="alert"
                className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[var(--color-error)]"
              >
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{t(`customer.personalInfo.validation.${errors.fullName}`)}</span>
              </p>
            )}
          </div>

          {/* Phone number (read-only from account) */}
          <div>
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor={phoneId}
                className="block text-sm font-medium text-[var(--color-text-secondary)]"
              >
                {t('customer.personalInfo.phoneLabel')}
              </label>
            </div>
            <input
              id={phoneId}
              name="phoneNumber"
              type="tel"
              dir="ltr"
              readOnly
              value={phoneNumber}
              aria-describedby={`${phoneId}-hint`}
              placeholder={t('customer.personalInfo.phonePlaceholder')}
              className="mt-2 block min-h-[44px] w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-background-secondary)] px-3.5 py-2.5 text-sm text-[var(--color-text-muted)] cursor-not-allowed"
            />
            <p id={`${phoneId}-hint`} className="mt-1.5 text-xs text-[var(--color-text-subtle)]">
              {t('customer.personalInfo.phoneHint')}
            </p>
          </div>

          {saveError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-[var(--color-error)]/30 bg-[var(--color-error-bg)] px-3.5 py-2.5 text-xs text-[var(--color-error)]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{saveError}</span>
            </div>
          )}

          {/* Action bar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-1">
            <Button
              type="submit"
              variant="primary"
              size="md"
              loading={isSaving}
              disabled={!isDirty || isSaving}
              className="w-full sm:flex-1 disabled:opacity-55 disabled:cursor-not-allowed disabled:shadow-none disabled:hover:translate-y-0"
            >
              {t('common:actions.saveChanges')}
            </Button>
            {isDirty && (
              <Button
                type="button"
                variant="outline"
                size="md"
                onClick={handleReset}
                className="w-full sm:w-auto shrink-0"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                {t('common:actions.reset')}
              </Button>
            )}
          </div>

          {isSaved && (
            <div
              role="status"
              aria-live="polite"
              className="flex items-start gap-2.5 rounded-xl border border-[var(--color-primary-border)]/20 bg-[var(--color-primary-soft)] px-3.5 py-2.5 text-xs leading-relaxed text-[var(--color-text-primary)]"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary-text)]" aria-hidden="true" />
              <span>{t('customer.personalInfo.savedNotice')}</span>
            </div>
          )}
        </form>
      </div>
    </Reveal>
  );
}

export default PersonalInfoSection;
