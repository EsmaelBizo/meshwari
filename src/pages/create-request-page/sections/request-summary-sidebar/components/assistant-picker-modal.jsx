import { useEffect, useState } from 'react';
import { Check, Loader2, MapPin, Search, ShieldCheck, Star, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { formatCurrency, formatNumber } from '../../../../../i18n/formatters';

export function AssistantPickerModal({
  isOpen,
  assistants = [],
  isLoading = false,
  selectedAssistantId,
  onSelect,
  onClose,
}) {
  const { t, i18n } = useTranslation(['services', 'common']);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredAssistants = assistants.filter((assistant) => {
    if (!normalizedQuery) return true;
    const serviceNames = (assistant.services || [])
      .map((s) => (typeof s === 'string' ? s : s?.name || ''))
      .join(' ');
    return (
      String(assistant.fullName || assistant.name || '')
        .toLowerCase()
        .includes(normalizedQuery) ||
      String(assistant.specialty || '').toLowerCase().includes(normalizedQuery) ||
      String(assistant.area || '').toLowerCase().includes(normalizedQuery) ||
      serviceNames.toLowerCase().includes(normalizedQuery)
    );
  });

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="assistant-picker-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--color-modal-backdrop)] p-4 backdrop-blur-[2px]"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg rounded-2xl border border-[var(--meshwari-border-subtle)] bg-[var(--color-surface)] p-5 sm:p-6 shadow-[var(--shadow-lg)]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="assistant-picker-title"
              className="font-display text-lg font-bold text-[var(--color-text-primary)]"
            >
              {t('createRequest.pickerModal.title')}
            </h2>
            <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
              {t('createRequest.pickerModal.subtitleGeneric', {
                defaultValue: 'Choose another verified assistant for your task request.',
              })}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('createRequest.pickerModal.closeAria')}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--color-text-muted)] hover:bg-[var(--color-background-secondary)] hover:text-[var(--color-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Search bar */}
        <div className="relative mt-4">
          <Search
            className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder={t('createRequest.pickerModal.searchPlaceholder')}
            aria-label={t('createRequest.pickerModal.searchAria')}
            className="block h-10 w-full rounded-xl border border-[var(--meshwari-border-subtle)] bg-[var(--color-background)] ps-10 pe-3.5 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-subtle)] focus:border-[var(--color-primary-border)] focus:bg-[var(--color-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--color-focus-ring)]/15"
          />
        </div>

        {/* Assistant list */}
        <div className="mt-4 max-h-[340px] space-y-2.5 overflow-y-auto pe-0.5">
          {isLoading ? (
            <div className="flex items-center justify-center gap-2 py-8 text-sm text-[var(--color-text-muted)]">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>{t('common:states.loading', { defaultValue: 'Loading...' })}</span>
            </div>
          ) : filteredAssistants.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[var(--color-border)] py-8 text-center">
              <p className="text-sm font-medium text-[var(--color-text-secondary)]">
                {normalizedQuery
                  ? t('createRequest.pickerModal.noMatches', { query: searchQuery })
                  : t('createRequest.pickerModal.empty', {
                      defaultValue: 'No available assistants found right now.',
                    })}
              </p>
              {normalizedQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="mt-2 text-xs font-semibold text-[var(--color-primary-text)] hover:underline cursor-pointer"
                >
                  {t('createRequest.pickerModal.clearSearch')}
                </button>
              )}
            </div>
          ) : (
            filteredAssistants.map((assistant) => {
              const isSelected = String(assistant.id) === String(selectedAssistantId);
              const hasRating =
                assistant.rating !== null && Number.isFinite(Number(assistant.rating));
              const formattedRating = hasRating
                ? formatNumber(assistant.rating, {
                    language: i18n.language,
                    minimumFractionDigits: 1,
                    maximumFractionDigits: 1,
                  })
                : null;
              const formattedReviewCount = formatNumber(assistant.reviewCount ?? 0, {
                language: i18n.language,
              });
              const formattedJobs = formatNumber(assistant.completedJobs ?? 0, {
                language: i18n.language,
              });

              return (
                <button
                  key={assistant.id}
                  type="button"
                  onClick={() => {
                    onSelect(assistant.id);
                    onClose();
                  }}
                  className={`flex w-full items-start gap-3.5 rounded-xl border p-3.5 text-start transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] cursor-pointer ${
                    isSelected
                      ? 'border-[var(--color-primary-border)] bg-[var(--color-primary-soft)]/60'
                      : 'border-[var(--meshwari-border-subtle)] bg-[var(--color-surface)] hover:border-[var(--color-primary-border)]/40 hover:bg-[var(--color-background)]'
                  }`}
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--color-primary-border)]/20 bg-[var(--color-primary-soft)] font-display text-sm font-bold text-[var(--color-primary-text)]">
                    {assistant.initials}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 font-display text-sm font-bold text-[var(--color-text-primary)]">
                        {assistant.fullName || assistant.name}
                        {assistant.verified && (
                          <ShieldCheck
                            className="h-3.5 w-3.5 text-[var(--color-primary-text)]"
                            aria-label={t('createRequest.pickerModal.verifiedAria')}
                          />
                        )}
                      </span>
                      {isSelected && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[var(--color-primary)] px-2 py-0.5 text-[11px] font-semibold text-white">
                          <Check className="h-3 w-3" aria-hidden="true" />
                          {t('createRequest.pickerModal.selected')}
                        </span>
                      )}
                    </div>
                    {(assistant.specialty || assistant.area) && (
                      <p className="mt-0.5 truncate text-xs text-[var(--color-text-secondary)]">
                        {assistant.specialty || assistant.area}
                      </p>
                    )}
                    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--color-text-muted)]">
                      {hasRating ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-[#D97706]">
                          <Star
                            className="h-3.5 w-3.5 fill-[#F59E0B] text-[#F59E0B]"
                            aria-hidden="true"
                          />
                          {formattedRating} ({formattedReviewCount})
                        </span>
                      ) : (
                        <span className="font-medium text-[var(--color-primary-text)]">
                          {t('findAssistants.card.newBadge', { defaultValue: 'New' })}
                        </span>
                      )}
                      {assistant.area && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3 w-3" aria-hidden="true" />
                          {assistant.area}
                        </span>
                      )}
                      <span>
                        {t('createRequest.pickerModal.jobsCount', {
                          count: formattedJobs,
                          defaultValue: `${formattedJobs} tasks`,
                        })}
                      </span>
                      {Number.isFinite(assistant.hourlyRate) && (
                        <span className="font-semibold text-[var(--color-text-primary)]">
                          {formatCurrency(assistant.hourlyRate, {
                            language: i18n.language,
                            minimumFractionDigits: 0,
                            maximumFractionDigits: 2,
                          })}
                          /{t('createRequest.taskDetails.hourShort', { defaultValue: 'hr' })}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

export default AssistantPickerModal;
