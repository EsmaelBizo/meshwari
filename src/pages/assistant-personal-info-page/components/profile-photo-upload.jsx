import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CircleCheck, ImagePlus, RefreshCw, Trash2 } from 'lucide-react';
import { MAX_PHOTO_SIZE_MB } from '../data/personal-info-config';

/**
 * Interactive profile photo dropzone with click-to-browse, drag-and-drop,
 * keyboard activation, circular avatar preview, and inline validation feedback.
 */
export function ProfilePhotoUpload({
  file,
  previewUrl,
  error,
  onSelectFile,
  onRemoveFile,
}) {
  const { t } = useTranslation(['onboarding', 'common']);
  const inputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  const formatFileSize = (bytes) => {
    if (!bytes) return '';
    if (bytes < 1024 * 1024) {
      return t('personalInfo.photo.kb', { value: Math.max(1, Math.round(bytes / 1024)) });
    }
    return t('personalInfo.photo.mb', { value: (bytes / (1024 * 1024)).toFixed(1) });
  };

  const openFilePicker = () => {
    inputRef.current?.click();
  };

  const handleInputChange = (event) => {
    const selectedFile = event.target.files?.[0];
    if (selectedFile) {
      onSelectFile(selectedFile);
    }
    // Reset input value so re-selecting the same file triggers onChange
    event.target.value = '';
  };

  const handleDragOver = (event) => {
    event.preventDefault();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (event) => {
    event.preventDefault();
    if (!event.currentTarget.contains(event.relatedTarget)) {
      setIsDragging(false);
    }
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    const droppedFile = event.dataTransfer.files?.[0];
    if (droppedFile) {
      onSelectFile(droppedFile);
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openFilePicker();
    }
  };

  const errorId = 'assistant-profilePhoto-error';
  const hintId = 'assistant-profilePhoto-hint';
  const errorMessage = error ? t(error.key, error.params) : '';

  return (
    <div>
      <label
        htmlFor="assistant-profilePhoto"
        className="mb-2 block text-sm font-semibold text-[var(--color-text-primary)]"
      >
        {t('personalInfo.photo.label')}{' '}
        <span className="text-[var(--color-primary-text)]" aria-hidden="true">*</span>
        <span className="sr-only"> {t('personalInfo.form.requiredSrOnly')}</span>
      </label>

      <input
        ref={inputRef}
        id="assistant-profilePhoto-input"
        type="file"
        accept="image/jpeg,image/png"
        onChange={handleInputChange}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
      />

      {previewUrl && file ? (
        <div
          id="assistant-profilePhoto"
          tabIndex={0}
          className={`flex flex-col items-center gap-4 rounded-2xl border-2 border-dashed p-5 transition-colors sm:flex-row sm:items-center sm:justify-between sm:p-6 ${
            error
              ? 'border-[var(--color-error)] bg-[var(--color-error-bg)]'
              : 'border-[var(--color-primary-border)]/30 bg-[var(--color-primary-soft)]'
          } focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] focus-visible:ring-offset-2`}
        >
          <div className="flex min-w-0 flex-col items-center gap-3.5 text-center sm:flex-row sm:text-start">
            <img
              src={previewUrl}
              alt={t('personalInfo.photo.previewAlt')}
              className="h-20 w-20 shrink-0 rounded-full border-2 border-white object-cover shadow-[0_6px_18px_rgba(0,60,57,0.12)]"
            />

            <div className="min-w-0">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-success-bg)] px-2.5 py-0.5 text-xs font-semibold text-[var(--color-primary-text)]">
                <CircleCheck className="h-3.5 w-3.5 text-[var(--color-primary-text)]" aria-hidden="true" />
                <span>{t('personalInfo.photo.readyBadge')}</span>
              </div>
              <p className="mt-1.5 max-w-[220px] truncate text-sm font-semibold text-[var(--color-text-primary)] sm:max-w-[240px]">
                {file.name}
              </p>
              <p className="text-xs text-[var(--color-text-muted)]">
                {t('personalInfo.photo.customerFacingHint', {
                  size: formatFileSize(file.size),
                })}
              </p>
            </div>
          </div>

          <div className="flex w-full shrink-0 flex-wrap items-center justify-center gap-2 sm:w-auto sm:justify-end">
            <button
              type="button"
              onClick={openFilePicker}
              className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full border border-[var(--color-primary-border)]/25 bg-[var(--color-surface)] px-4 py-2 text-xs font-semibold text-[var(--color-primary-text)] transition-colors hover:border-[var(--color-primary-border)] hover:bg-[var(--color-primary-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('personalInfo.photo.changeButton')}</span>
            </button>

            <button
              type="button"
              onClick={onRemoveFile}
              aria-label={t('personalInfo.photo.removeAria')}
              className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full border border-transparent bg-[var(--color-surface-glass)] px-3.5 py-2 text-xs font-semibold text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-error-bg)] hover:text-[var(--color-error)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-error)]/30 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('personalInfo.photo.removeButton')}</span>
            </button>
          </div>
        </div>
      ) : (
        <div
          id="assistant-profilePhoto"
          role="button"
          tabIndex={0}
          onClick={openFilePicker}
          onKeyDown={handleKeyDown}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={error ? `${hintId} ${errorId}` : hintId}
          className={`group flex min-h-[156px] w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed px-4 py-7 text-center transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] focus-visible:ring-offset-2 sm:px-6 ${
            isDragging
              ? 'border-[var(--color-primary-border)] bg-[var(--color-success-bg)] shadow-[0_8px_24px_rgba(0,109,103,0.1)]'
              : error
                ? 'border-[var(--color-error)] bg-[var(--color-error-bg)] hover:border-[var(--color-error)]'
                : 'border-[var(--color-primary-border)]/25 bg-[var(--color-primary-soft)] hover:border-[var(--color-primary-border)]/60 hover:bg-[var(--color-primary-soft)]'
          }`}
        >
          <span
            aria-hidden="true"
            className={`inline-flex h-11 w-11 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105 ${
              isDragging
                ? 'bg-[var(--color-primary)] text-white'
                : error
                  ? 'bg-[var(--color-error-bg)] text-[var(--color-error)]'
                  : 'bg-[var(--color-surface)] text-[var(--color-primary-text)] shadow-[0_4px_12px_rgba(0,78,74,0.08)]'
            }`}
          >
            <ImagePlus className="h-5 w-5" />
          </span>

          <p className="mt-3 text-sm font-semibold text-[var(--color-primary-text)]">
            {isDragging
              ? t('personalInfo.photo.dropHere')
              : t('personalInfo.photo.uploadPrompt')}
          </p>

          <p id={hintId} className="mt-1 max-w-[340px] text-xs leading-relaxed text-[var(--color-text-muted)]">
            {t('personalInfo.photo.uploadHint', { maxMb: MAX_PHOTO_SIZE_MB })}
          </p>
        </div>
      )}

      {errorMessage && (
        <p id={errorId} role="alert" className="mt-1.5 text-xs font-medium text-[var(--color-error)]">
          {errorMessage}
        </p>
      )}
    </div>
  );
}

export default ProfilePhotoUpload;
