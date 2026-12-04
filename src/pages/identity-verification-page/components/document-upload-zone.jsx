import { useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Camera,
  CircleAlert,
  CircleCheck,
  CloudUpload,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { UPLOAD_CONSTRAINTS } from '../data/identity-verification-data';
import { formatFileSize } from '../hooks/use-identity-verification';

/**
 * Accessible click-and-drag image upload zone with thumbnail preview,
 * file validation feedback, replace/remove controls, and optional state support.
 */
export function DocumentUploadZone({
  label,
  hint,
  fileEntry,
  error,
  required = true,
  isOptionalNote = false,
  variant = 'document',
  onSelectFile,
  onRemoveFile,
}) {
  const { t } = useTranslation(['onboarding', 'common']);
  const inputId = useId();
  const errorId = useId();
  const hintId = useId();
  const inputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  const openFilePicker = () => {
    inputRef.current?.click();
  };

  const handleInputChange = (event) => {
    const selected = event.target.files?.[0];
    if (selected) {
      onSelectFile(selected);
    }
    // Reset input so re-selecting the same filename still triggers onChange.
    event.target.value = '';
  };

  const handleDragOver = (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (!isDragging) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (event) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);

    const droppedFile = event.dataTransfer.files?.[0];
    if (droppedFile) {
      onSelectFile(droppedFile);
    }
  };

  const handleDropzoneKeyDown = (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openFilePicker();
    }
  };

  const EmptyIcon = variant === 'selfie' ? Camera : CloudUpload;

  const resolvedError = (() => {
    if (!error) return '';
    if (typeof error === 'string') return error;
    if (error.docTypeId && error.labelField) {
      const slotLabel = t(
        `identityVerification.documentTypes.${error.docTypeId}.${error.labelField}`
      );
      return t(error.key, { label: slotLabel });
    }
    return t(error.key, error.params);
  })();

  const describedBy = [hintId, resolvedError ? errorId : null].filter(Boolean).join(' ');

  return (
    <div className="flex flex-col">
      <div className="mb-2 flex items-center justify-between gap-2">
        <label
          htmlFor={inputId}
          className="text-sm font-medium text-[var(--color-text-primary)]"
        >
          {label}
          {required ? (
            <span className="ms-1 text-[var(--color-primary-text)]" aria-hidden="true">
              *
            </span>
          ) : null}
        </label>

        {!required ? (
          <span className="rounded-full bg-[var(--color-background-secondary)] px-2.5 py-0.5 text-xs font-medium text-[var(--color-text-muted)]">
            {t('identityVerification.upload.optional')}
          </span>
        ) : null}
      </div>

      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept={UPLOAD_CONSTRAINTS.acceptAttribute}
        onChange={handleInputChange}
        aria-describedby={describedBy}
        aria-invalid={Boolean(resolvedError)}
        className="sr-only"
      />

      {fileEntry ? (
        <div
          className={`flex min-h-[126px] flex-col justify-between gap-3 rounded-2xl border-2 bg-[var(--color-primary-soft)]/60 p-3.5 transition-colors sm:p-4 ${
            resolvedError
              ? 'border-[var(--meshwari-error)]'
              : 'border-[var(--color-primary-border)]/40'
          }`}
        >
          <div className="flex items-center gap-3">
            <img
              src={fileEntry.previewUrl}
              alt={t('identityVerification.upload.previewAlt', { label })}
              className="h-14 w-14 shrink-0 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] object-cover"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--color-primary-text)]">
                <CircleCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{t('identityVerification.upload.readyBadge')}</span>
              </div>
              <p
                className="mt-0.5 truncate text-sm font-medium text-[var(--color-text-primary)]"
                title={fileEntry.name}
              >
                {fileEntry.name}
              </p>
              <p className="text-xs text-[var(--color-text-muted)]">
                {formatFileSize(fileEntry.size, t)}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 border-t border-[var(--color-border)]/70 pt-2.5">
            <button
              type="button"
              onClick={openFilePicker}
              className="inline-flex min-h-[36px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--color-primary-text)] transition-colors hover:border-[var(--color-primary-border)] hover:bg-[var(--color-background)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)]"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('identityVerification.upload.replaceButton')}</span>
            </button>
            <button
              type="button"
              onClick={onRemoveFile}
              aria-label={t('identityVerification.upload.removeAria', { label })}
              className="inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-xl border border-transparent bg-[var(--color-surface-glass)] px-3 py-1.5 text-xs font-semibold text-[var(--color-text-secondary)] transition-colors hover:border-[var(--color-error-border)] hover:bg-[var(--color-error-bg)] hover:text-[var(--color-error)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-error)]/30"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('identityVerification.upload.removeButton')}</span>
            </button>
          </div>
        </div>
      ) : (
        <div
          role="button"
          tabIndex={0}
          onClick={openFilePicker}
          onKeyDown={handleDropzoneKeyDown}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          aria-label={t('identityVerification.upload.chooseFileAria', { label, hint })}
          aria-describedby={describedBy}
          className={`group flex min-h-[126px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-4 py-5 text-center transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] focus-visible:ring-offset-2 ${
            resolvedError
              ? 'border-[var(--meshwari-error)] bg-[var(--color-error-bg)]'
              : isDragging
                ? 'border-[var(--color-primary-border)] bg-[var(--color-primary-soft)]'
                : isOptionalNote
                  ? 'border-[var(--color-border)] bg-[var(--color-background)] hover:border-[var(--color-primary-border)]/60 hover:bg-[var(--color-primary-soft)]/40'
                  : 'border-[var(--color-border)] bg-[var(--color-surface)] hover:border-[var(--color-primary-border)] hover:bg-[var(--color-primary-soft)]/45'
          }`}
        >
          <span
            aria-hidden="true"
            className={`mb-2.5 flex h-10 w-10 items-center justify-center rounded-full transition-colors ${
              resolvedError
                ? 'bg-[var(--color-error-bg)] text-[var(--color-error)]'
                : isDragging
                  ? 'bg-[var(--color-primary)] text-white'
                  : 'bg-[var(--color-primary-soft)] text-[var(--color-primary-text)] group-hover:bg-[var(--color-primary)] group-hover:text-white'
            }`}
          >
            <EmptyIcon className="h-5 w-5" />
          </span>

          <span className="text-sm font-semibold text-[var(--color-primary-text)]">
            {isDragging
              ? t('identityVerification.upload.dropHere')
              : t('identityVerification.upload.chooseFile')}
          </span>

          <span
            id={hintId}
            className="mt-1 max-w-[34ch] text-xs leading-relaxed text-[var(--color-text-muted)]"
          >
            {hint}
          </span>
        </div>
      )}

      {resolvedError ? (
        <p
          id={errorId}
          role="alert"
          className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-[var(--color-error)]"
        >
          <CircleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{resolvedError}</span>
        </p>
      ) : null}
    </div>
  );
}

export default DocumentUploadZone;
