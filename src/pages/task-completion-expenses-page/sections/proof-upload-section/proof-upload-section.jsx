import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Camera, ImagePlus, RefreshCw, Sparkles, Trash2 } from 'lucide-react';
import { PROOF_CONSTRAINTS } from '../../data/task-completion-data';
import { formatFileSize } from '../../utils/format-currency';

/**
 * Section 2: Proof of Completion Photo dropzone with drag-and-drop,
 * client-side file validation, thumbnail preview, and sample preview helper.
 */
export function ProofUploadSection({
  proofPhoto,
  error,
  onSelectFile,
  onUseSample,
  onRemovePhoto,
  disabled = false,
}) {
  const { t, i18n } = useTranslation(['dashboard', 'common']);
  const language = i18n.resolvedLanguage || i18n.language;
  const fileInputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  const openFilePicker = () => {
    if (disabled) return;
    fileInputRef.current?.click();
  };

  const handleInputChange = (event) => {
    const file = event.target.files?.[0];
    if (file) {
      onSelectFile(file);
    }
    event.target.value = '';
  };

  const handleDragOver = (event) => {
    event.preventDefault();
    if (!disabled) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (event) => {
    event.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    if (disabled) return;
    const file = event.dataTransfer.files?.[0];
    if (file) {
      onSelectFile(file);
    }
  };

  return (
    <section aria-labelledby="proof-photo-heading">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2
          id="proof-photo-heading"
          className="font-display text-base sm:text-[17px] font-bold text-[var(--meshwari-pine)]"
        >
          {t('taskCompletion.proof.heading')}
        </h2>

        {!proofPhoto && !disabled && onUseSample && (
          <button
            type="button"
            onClick={onUseSample}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium text-[var(--color-primary-text)] transition-colors hover:bg-[var(--meshwari-mist)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            {t('taskCompletion.proof.useSample')}
          </button>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept={PROOF_CONSTRAINTS.acceptedExtensions}
        onChange={handleInputChange}
        disabled={disabled}
        aria-label={t('taskCompletion.proof.chooseAria')}
        className="sr-only"
      />

      {proofPhoto ? (
        <div className="mt-3.5 overflow-hidden rounded-2xl border border-[var(--meshwari-mint)] bg-[var(--meshwari-mist)]/75">
          <div className="relative aspect-[16/10] w-full overflow-hidden bg-[var(--meshwari-surface)]">
            <img
              src={proofPhoto.previewUrl}
              alt={t('taskCompletion.proof.previewAlt', { name: proofPhoto.name })}
              className="h-full w-full object-cover"
            />
          </div>

          <div className="flex flex-col gap-3 p-3.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                aria-hidden="true"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--meshwari-mint)] text-[var(--color-primary-text)]"
              >
                <Camera className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-xs sm:text-sm font-semibold text-[var(--meshwari-pine)]">
                  {proofPhoto.name}
                </p>
                <p className="text-[11px] text-[var(--meshwari-ink-muted)]">
                  {formatFileSize(proofPhoto.size, language)}
                  {' · '}
                  {proofPhoto.isSample
                    ? t('taskCompletion.proof.demoSample')
                    : t('taskCompletion.proof.readyForReview')}
                </p>
              </div>
            </div>

            {!disabled && (
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={openFilePicker}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--meshwari-border)] bg-[var(--color-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--meshwari-pine)] transition-colors hover:border-[var(--meshwari-teal)] hover:text-[var(--color-primary-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  {t('taskCompletion.proof.replace')}
                </button>
                <button
                  type="button"
                  onClick={onRemovePhoto}
                  aria-label={t('taskCompletion.proof.removeAria')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--meshwari-border)] bg-[var(--color-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--color-error)] transition-colors hover:border-[var(--color-error-border)] hover:bg-[var(--color-error-bg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-error)]/30 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  {t('taskCompletion.proof.remove')}
                </button>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div
          role="button"
          tabIndex={disabled ? -1 : 0}
          aria-disabled={disabled}
          onClick={openFilePicker}
          onKeyDown={(event) => {
            if (!disabled && (event.key === 'Enter' || event.key === ' ')) {
              event.preventDefault();
              openFilePicker();
            }
          }}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`mt-3.5 flex min-h-[166px] flex-col items-center justify-center rounded-2xl border-2 border-dashed px-4 py-6 text-center transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] focus-visible:ring-offset-2 ${
            disabled
              ? 'cursor-not-allowed border-[var(--meshwari-border)] bg-[var(--meshwari-surface)] opacity-70'
              : isDragging
                ? 'cursor-copy border-[var(--meshwari-teal)] bg-[var(--meshwari-mist)] scale-[0.995]'
                : 'cursor-pointer border-[var(--meshwari-border)] bg-[var(--meshwari-mist)]/75 hover:border-[var(--meshwari-teal)] hover:bg-[var(--meshwari-mist)]'
          }`}
        >
          <span
            aria-hidden="true"
            className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--meshwari-mint)] text-[var(--color-primary-text)]"
          >
            <ImagePlus className="h-6 w-6" />
          </span>

          <p className="mt-3 font-display text-sm sm:text-[15px] font-bold text-[var(--meshwari-pine)]">
            {isDragging
              ? t('taskCompletion.proof.dropPrompt')
              : t('taskCompletion.proof.choosePrompt')}
          </p>
          <p className="mt-1 text-xs text-[var(--meshwari-ink-muted)]">
            {t('taskCompletion.proof.supportedFormats')}
          </p>
        </div>
      )}

      {error && (
        <p role="alert" className="mt-2 text-xs font-medium text-[var(--color-error)]">
          {error}
        </p>
      )}
    </section>
  );
}

export default ProofUploadSection;
