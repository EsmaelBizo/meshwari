import { useTranslation } from 'react-i18next';
import { CircleAlert, ArrowLeft, ArrowRight, LoaderCircle } from 'lucide-react';
import Button from '../../../components/ui/button';
import { BIO_MAX_LENGTH } from '../data/personal-info-config';
import ProfilePhotoUpload from './profile-photo-upload';

const BASE_INPUT_CLASSES =
  'w-full min-h-[48px] rounded-2xl border bg-[var(--color-surface)] px-4 py-3 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-subtle)] transition-colors focus:outline-none focus:ring-2';

function getInputClasses(hasError) {
  return `${BASE_INPUT_CLASSES} ${
    hasError
      ? 'border-[var(--color-error)] focus:border-[var(--color-error)] focus:ring-[var(--color-error)]/30'
      : 'border-[var(--color-border)] hover:border-[var(--color-primary-border)]/50 focus:border-[var(--color-primary-border)] focus:ring-[var(--color-focus-ring)]/20'
  }`;
}

/**
 * Right-column card containing the Step 2 Personal Info form fields,
 * inline validation, live bio character counter, photo uploader, and action bar.
 */
export function PersonalInfoForm({
  values,
  errors,
  errorCount,
  photoPreviewUrl,
  maxBirthDate,
  minBirthDate,
  isSubmitting,
  onFieldChange,
  onFieldBlur,
  onPhotoSelect,
  onPhotoRemove,
  onSubmit,
  onBack,
}) {
  const { t } = useTranslation(['onboarding', 'common']);
  const bioLength = values.shortBio.length;
  const isNearBioLimit = bioLength >= BIO_MAX_LENGTH - 30;
  const isAtBioLimit = bioLength >= BIO_MAX_LENGTH;

  const formatError = (err) => (err ? t(err.key, err.params) : '');

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      aria-label={t('personalInfo.form.ariaLabel')}
      className="meshwari-rise-in-delayed rounded-[28px] border border-[var(--color-primary-border)]/10 bg-[var(--color-surface)] p-5 shadow-[var(--shadow-md)] sm:rounded-[32px] sm:p-8 lg:p-9"
    >
      {errorCount > 0 && (
        <div
          role="alert"
          className="mb-6 flex items-start gap-2.5 rounded-2xl border border-[var(--color-error-border)] bg-[var(--color-error-bg)] px-4 py-3 text-xs font-medium text-[var(--color-error)] sm:text-sm"
        >
          <CircleAlert className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-error)]" aria-hidden="true" />
          <span>
            {errorCount === 1
              ? t('personalInfo.form.errorSummaryOne')
              : t('personalInfo.form.errorSummaryMany', { count: errorCount })}
          </span>
        </div>
      )}

      <div className="space-y-5">
        {/* Row 1: First name & Last name */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
          <div className="min-w-0">
            <label
              htmlFor="assistant-firstName"
              className="mb-2 block text-sm font-semibold text-[var(--color-text-primary)]"
            >
              {t('personalInfo.form.firstNameLabel')}{' '}
              <span className="text-[var(--color-primary-text)]" aria-hidden="true">*</span>
              <span className="sr-only"> {t('personalInfo.form.requiredSrOnly')}</span>
            </label>
            <input
              id="assistant-firstName"
              name="firstName"
              type="text"
              autoComplete="given-name"
              placeholder={t('personalInfo.form.firstNamePlaceholder')}
              value={values.firstName}
              onChange={(event) => onFieldChange('firstName', event.target.value)}
              onBlur={() => onFieldBlur('firstName')}
              aria-invalid={errors.firstName ? 'true' : 'false'}
              aria-describedby={errors.firstName ? 'assistant-firstName-error' : undefined}
              className={getInputClasses(Boolean(errors.firstName))}
            />
            {errors.firstName && (
              <p
                id="assistant-firstName-error"
                role="alert"
                className="mt-1.5 text-xs font-medium text-[var(--color-error)]"
              >
                {formatError(errors.firstName)}
              </p>
            )}
          </div>

          <div className="min-w-0">
            <label
              htmlFor="assistant-lastName"
              className="mb-2 block text-sm font-semibold text-[var(--color-text-primary)]"
            >
              {t('personalInfo.form.lastNameLabel')}{' '}
              <span className="text-[var(--color-primary-text)]" aria-hidden="true">*</span>
              <span className="sr-only"> {t('personalInfo.form.requiredSrOnly')}</span>
            </label>
            <input
              id="assistant-lastName"
              name="lastName"
              type="text"
              autoComplete="family-name"
              placeholder={t('personalInfo.form.lastNamePlaceholder')}
              value={values.lastName}
              onChange={(event) => onFieldChange('lastName', event.target.value)}
              onBlur={() => onFieldBlur('lastName')}
              aria-invalid={errors.lastName ? 'true' : 'false'}
              aria-describedby={errors.lastName ? 'assistant-lastName-error' : undefined}
              className={getInputClasses(Boolean(errors.lastName))}
            />
            {errors.lastName && (
              <p
                id="assistant-lastName-error"
                role="alert"
                className="mt-1.5 text-xs font-medium text-[var(--color-error)]"
              >
                {formatError(errors.lastName)}
              </p>
            )}
          </div>
        </div>

        {/* Row 2: Date of birth & Current city */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
          <div className="min-w-0">
            <label
              htmlFor="assistant-dateOfBirth"
              className="mb-2 block text-sm font-semibold text-[var(--color-text-primary)]"
            >
              {t('personalInfo.form.dobLabel')}{' '}
              <span className="text-[var(--color-primary-text)]" aria-hidden="true">*</span>
              <span className="sr-only"> {t('personalInfo.form.requiredSrOnly')}</span>
            </label>
            <input
              id="assistant-dateOfBirth"
              name="dateOfBirth"
              type="date"
              autoComplete="bday"
              max={maxBirthDate}
              min={minBirthDate}
              value={values.dateOfBirth}
              onChange={(event) => onFieldChange('dateOfBirth', event.target.value)}
              onBlur={() => onFieldBlur('dateOfBirth')}
              aria-invalid={errors.dateOfBirth ? 'true' : 'false'}
              aria-describedby={
                errors.dateOfBirth
                  ? 'assistant-dateOfBirth-hint assistant-dateOfBirth-error'
                  : 'assistant-dateOfBirth-hint'
              }
              className={getInputClasses(Boolean(errors.dateOfBirth))}
            />
            {errors.dateOfBirth ? (
              <p
                id="assistant-dateOfBirth-error"
                role="alert"
                className="mt-1.5 text-xs font-medium text-[var(--color-error)]"
              >
                {formatError(errors.dateOfBirth)}
              </p>
            ) : (
              <p id="assistant-dateOfBirth-hint" className="mt-1.5 text-xs text-[var(--color-text-muted)]">
                {t('personalInfo.form.dobHint')}
              </p>
            )}
          </div>

          <div className="min-w-0">
            <label
              htmlFor="assistant-currentCity"
              className="mb-2 block text-sm font-semibold text-[var(--color-text-primary)]"
            >
              {t('personalInfo.form.cityLabel')}{' '}
              <span className="text-[var(--color-primary-text)]" aria-hidden="true">*</span>
              <span className="sr-only"> {t('personalInfo.form.requiredSrOnly')}</span>
            </label>
            <input
              id="assistant-currentCity"
              name="currentCity"
              type="text"
              autoComplete="address-level2"
              placeholder={t('personalInfo.form.cityPlaceholder')}
              value={values.currentCity}
              onChange={(event) => onFieldChange('currentCity', event.target.value)}
              onBlur={() => onFieldBlur('currentCity')}
              aria-invalid={errors.currentCity ? 'true' : 'false'}
              aria-describedby={errors.currentCity ? 'assistant-currentCity-error' : undefined}
              className={getInputClasses(Boolean(errors.currentCity))}
            />
            {errors.currentCity && (
              <p
                id="assistant-currentCity-error"
                role="alert"
                className="mt-1.5 text-xs font-medium text-[var(--color-error)]"
              >
                {formatError(errors.currentCity)}
              </p>
            )}
          </div>
        </div>

        {/* Row 3: Short bio */}
        <div>
          <div className="mb-2 flex items-baseline justify-between gap-2">
            <label
              htmlFor="assistant-shortBio"
              className="block text-sm font-semibold text-[var(--color-text-primary)]"
            >
              {t('personalInfo.form.bioLabel')}{' '}
              <span className="text-[var(--color-primary-text)]" aria-hidden="true">*</span>
              <span className="sr-only"> {t('personalInfo.form.requiredSrOnly')}</span>
            </label>
            <span
              aria-live="polite"
              className={`text-xs font-medium tabular-nums ${
                isAtBioLimit
                  ? 'text-[var(--color-error)]'
                  : isNearBioLimit
                    ? 'text-[var(--color-warning)]'
                    : 'text-[var(--color-text-muted)]'
              }`}
            >
              {bioLength} / {BIO_MAX_LENGTH}
            </span>
          </div>

          <textarea
            id="assistant-shortBio"
            name="shortBio"
            rows={4}
            maxLength={BIO_MAX_LENGTH}
            placeholder={t('personalInfo.form.bioPlaceholder')}
            value={values.shortBio}
            onChange={(event) => onFieldChange('shortBio', event.target.value)}
            onBlur={() => onFieldBlur('shortBio')}
            aria-invalid={errors.shortBio ? 'true' : 'false'}
            aria-describedby={
              errors.shortBio
                ? 'assistant-shortBio-hint assistant-shortBio-error'
                : 'assistant-shortBio-hint'
            }
            className={`${getInputClasses(Boolean(errors.shortBio))} min-h-[112px] resize-y leading-relaxed`}
          />

          {errors.shortBio ? (
            <p
              id="assistant-shortBio-error"
              role="alert"
              className="mt-1.5 text-xs font-medium text-[var(--color-error)]"
            >
              {formatError(errors.shortBio)}
            </p>
          ) : (
            <p id="assistant-shortBio-hint" className="mt-1.5 text-xs text-[var(--color-text-muted)]">
              {t('personalInfo.form.bioHint', { max: BIO_MAX_LENGTH })}
            </p>
          )}
        </div>

        {/* Row 4: Profile photo dropzone */}
        <ProfilePhotoUpload
          file={values.profilePhoto}
          previewUrl={photoPreviewUrl}
          error={errors.profilePhoto}
          onSelectFile={onPhotoSelect}
          onRemoveFile={onPhotoRemove}
        />
      </div>

      {/* Footer Actions */}
      <div className="mt-7 flex flex-col-reverse gap-3 border-t border-[var(--color-divider)] pt-6 sm:flex-row sm:items-center sm:justify-between">
        <Button
          type="button"
          variant="outline"
          size="md"
          onClick={onBack}
          disabled={isSubmitting}
          className="group w-full rounded-full border-transparent bg-[var(--color-primary-soft-hover)] px-7 text-[var(--color-primary-text)] hover:border-transparent hover:bg-[var(--color-primary-soft)] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
        >
          <ArrowLeft
            className="h-4 w-4 msw-rtl-flip transition-transform group-hover:-translate-x-0.5 rtl:group-hover:translate-x-0.5"
            aria-hidden="true"
          />
          <span>{t('personalInfo.form.backButton')}</span>
        </Button>

        <Button
          type="submit"
          variant="primary"
          size="md"
          disabled={isSubmitting}
          aria-busy={isSubmitting}
          className="group w-full rounded-full px-8 disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto"
        >
          {isSubmitting ? (
            <>
              <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>{t('personalInfo.form.savingButton')}</span>
            </>
          ) : (
            <>
              <span>{t('personalInfo.form.continueButton')}</span>
              <ArrowRight
                className="h-4 w-4 msw-rtl-flip transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5"
                aria-hidden="true"
              />
            </>
          )}
        </Button>
      </div>
    </form>
  );
}

export default PersonalInfoForm;
