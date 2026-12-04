import { useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  Image as ImageIcon,
  Trash2,
  Upload,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { formatFileSize } from '../../../../../i18n/formatters';

const ACCEPTED_MIME_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'application/pdf'];
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export function ReceiptUploadField({
  file,
  error,
  onFileChange,
  onValidationError,
}) {
  const { t, i18n } = useTranslation('dashboard');
  const inputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  const validateAndSelect = (candidate) => {
    if (!candidate) return;

    if (!ACCEPTED_MIME_TYPES.includes(candidate.type)) {
      onValidationError?.(t('bookingPayment.methods.shamCash.upload.errorType'));
      return;
    }

    if (candidate.size > MAX_FILE_SIZE_BYTES) {
      onValidationError?.(t('bookingPayment.methods.shamCash.upload.errorSize'));
      return;
    }

    onValidationError?.('');
    onFileChange?.(candidate);
  };

  const handleInputChange = (event) => {
    const selected = event.target.files?.[0];
    validateAndSelect(selected);
    event.target.value = '';
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    const dropped = event.dataTransfer.files?.[0];
    validateAndSelect(dropped);
  };

  const handleRemove = () => {
    onFileChange?.(null);
    onValidationError?.('');
  };

  const isPdf = file?.type === 'application/pdf';

  return (
    <div>
      <label
        htmlFor="sham-cash-receipt-upload"
        className="block text-[13px] font-semibold text-[#465B57] dark:text-[var(--color-text-primary)]"
      >
        {t('bookingPayment.methods.shamCash.upload.label')}{' '}
        <span className="font-normal text-[#788984] dark:text-[var(--color-text-muted)]">
          {t('bookingPayment.methods.shamCash.upload.required')}
        </span>
      </label>

      <input
        ref={inputRef}
        id="sham-cash-receipt-upload"
        type="file"
        accept=".png,.jpg,.jpeg,.webp,.pdf,image/png,image/jpeg,image/webp,application/pdf"
        onChange={handleInputChange}
        className="sr-only"
      />

      {!file ? (
        <div
          onDragOver={(event) => {
            event.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault();
              inputRef.current?.click();
            }
          }}
          className={`mt-2 flex cursor-pointer items-center justify-between gap-3 rounded-[12px] border border-dashed px-3.5 py-3.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] ${
            error
              ? 'border-[var(--color-error-border)] bg-[var(--color-error-bg)]'
              : isDragging
                ? 'border-[var(--color-primary-border)] bg-[var(--color-primary-soft)]/50'
                : 'border-[#B8CEC8] bg-white hover:border-[#006D67]/60 dark:border-[var(--color-border)] dark:bg-[var(--color-surface)] dark:hover:border-[var(--color-primary-border)]/70'
          }`}
        >
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-[11px] bg-[#EEF3FF] text-[#4778D8] dark:bg-[#4778D8]/15 dark:text-[#7FA6F8]">
              <Upload className="h-4.5 w-4.5" strokeWidth={1.7} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-[#465B57] dark:text-[var(--color-text-primary)]">
                {t('bookingPayment.methods.shamCash.upload.chooseFile')}
              </p>
              <p className="truncate text-xs text-[#788984] dark:text-[var(--color-text-muted)]">
                {t('bookingPayment.methods.shamCash.upload.formatsHint')}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              inputRef.current?.click();
            }}
            className="shrink-0 rounded-[9.5px] border border-[#C8DCD7] bg-white px-3.5 py-1.5 text-xs font-bold text-[#006D67] transition-colors hover:bg-[#EEF6F5] dark:border-[var(--color-border)] dark:bg-[var(--color-background-secondary)] dark:text-[var(--color-primary-text)] dark:hover:bg-[var(--color-hover-bg)] cursor-pointer"
          >
            {t('bookingPayment.methods.shamCash.upload.browse')}
          </button>
        </div>
      ) : (
        <div className="mt-2 flex items-center justify-between gap-3 rounded-[12px] border border-[var(--color-primary-border)]/40 bg-[var(--color-primary-soft)]/60 p-3.5">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-[11px] border border-[var(--color-primary-border)]/20 bg-[var(--color-surface)] text-[var(--color-primary-text)]">
              {isPdf ? (
                <FileText className="h-5 w-5" aria-hidden="true" />
              ) : (
                <ImageIcon className="h-5 w-5" aria-hidden="true" />
              )}
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <CheckCircle2
                  className="h-3.5 w-3.5 shrink-0 text-[var(--color-primary-text)]"
                  aria-hidden="true"
                />
                <p className="truncate text-sm font-semibold text-[var(--color-text-primary)]">
                  {file.name}
                </p>
              </div>
              <p className="text-xs text-[var(--color-text-secondary)] msw-num">
                {formatFileSize(file.size, i18n.resolvedLanguage)} ·{' '}
                {t('bookingPayment.methods.shamCash.upload.readyToSubmit')}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[var(--color-primary-text)] transition-colors hover:bg-[var(--color-surface)] cursor-pointer"
            >
              {t('bookingPayment.methods.shamCash.upload.replace')}
            </button>
            <button
              type="button"
              onClick={handleRemove}
              aria-label={t('bookingPayment.methods.shamCash.upload.removeAria')}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-surface)] hover:text-[var(--color-error)] cursor-pointer"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* Native-style Choose File pill + status row matching add.txt */}
      <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="inline-flex h-6 items-center rounded-full bg-[#E6F0F0] px-3 text-xs font-medium text-[#17312E] transition-colors hover:bg-[#D5E6E6] dark:bg-[var(--color-primary-soft)] dark:text-[var(--color-text-primary)] dark:hover:bg-[var(--color-hover-bg)] cursor-pointer"
        >
          {t('bookingPayment.methods.shamCash.upload.chooseFileBtn')}
        </button>
        <span className="truncate text-xs text-[#17312E] dark:text-[var(--color-text-secondary)]">
          {file ? file.name : t('bookingPayment.methods.shamCash.upload.noFileChosen')}
        </span>
      </div>

      {error && (
        <p
          role="alert"
          className="mt-2 flex items-center gap-1.5 text-xs font-medium text-[var(--color-error)]"
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}

export default ReceiptUploadField;
