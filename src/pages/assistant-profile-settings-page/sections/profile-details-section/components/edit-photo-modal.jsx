import { useState } from 'react';
import { Trash2, Upload } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Button from '../../../../../components/ui/button';
import ModalDialog from '../../../components/modal-dialog';
import { AVATAR_THEMES, getInitials } from '../../../data/assistant-profile-data';

export function EditPhotoModal({ isOpen, onClose, profile, onSave }) {
  const { t } = useTranslation(['profile', 'common']);
  const [selectedThemeId, setSelectedThemeId] = useState(
    profile.avatarThemeId || 'mint'
  );
  const [previewUrl, setPreviewUrl] = useState(profile.avatarImageUrl || null);
  const [fileErrorKey, setFileErrorKey] = useState('');

  const initials = getInitials(profile.firstName, profile.lastName);
  const activeTheme =
    AVATAR_THEMES.find((theme) => theme.id === selectedThemeId) ||
    AVATAR_THEMES[0];

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setFileErrorKey('invalidType');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setFileErrorKey('tooLarge');
      return;
    }

    setFileErrorKey('');
    const reader = new FileReader();
    reader.onload = () => {
      setPreviewUrl(typeof reader.result === 'string' ? reader.result : null);
    };
    reader.readAsDataURL(file);
  };

  const handleApply = () => {
    onSave({
      avatarThemeId: selectedThemeId,
      avatarImageUrl: previewUrl,
    });
  };

  return (
    <ModalDialog
      isOpen={isOpen}
      onClose={onClose}
      title={t('assistant.editPhoto.title')}
      description={t('assistant.editPhoto.description')}
      maxWidthClass="max-w-md"
    >
      <div className="flex flex-col items-center gap-4 rounded-2xl border border-[var(--color-divider)] bg-[var(--color-background)] p-5">
        {previewUrl ? (
          <img
            src={previewUrl}
            alt={t('assistant.editPhoto.previewAlt')}
            className="h-24 w-24 rounded-2xl border border-[var(--color-border)] object-cover"
          />
        ) : (
          <div
            aria-hidden="true"
            className={`flex h-24 w-24 items-center justify-center rounded-2xl font-display text-3xl font-bold ring-1 ${activeTheme.bgClass} ${activeTheme.textClass} ${activeTheme.ringClass}`}
          >
            {initials}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2 text-sm font-semibold text-[var(--color-primary-text)] transition-colors hover:border-[var(--color-primary-border)] hover:bg-[var(--color-primary-soft)]">
            <Upload className="h-4 w-4" aria-hidden="true" />
            <span>{t('assistant.editPhoto.uploadImage')}</span>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="sr-only"
            />
          </label>

          {previewUrl && (
            <button
              type="button"
              onClick={() => setPreviewUrl(null)}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--color-error)] bg-[var(--meshwari-error-bg)]/50 px-3.5 py-2 text-sm font-semibold text-[var(--meshwari-error)] transition-colors hover:bg-[var(--meshwari-error-bg)]"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              <span>{t('common:actions.remove')}</span>
            </button>
          )}
        </div>

        {fileErrorKey && (
          <p className="text-center text-xs font-medium text-[var(--meshwari-error)]">
            {t(`assistant.editPhoto.errors.${fileErrorKey}`)}
          </p>
        )}
      </div>

      <div className="mt-5">
        <p className="mb-2.5 text-sm font-medium text-[var(--color-text-primary)]">
          {t('assistant.editPhoto.chooseBadgeColor')}
        </p>
        <div className="grid grid-cols-2 gap-2.5">
          {AVATAR_THEMES.map((theme) => {
            const isSelected = !previewUrl && selectedThemeId === theme.id;
            return (
              <button
                key={theme.id}
                type="button"
                onClick={() => {
                  setPreviewUrl(null);
                  setSelectedThemeId(theme.id);
                }}
                className={`flex min-h-[44px] cursor-pointer items-center gap-3 rounded-xl border px-3 py-2 text-start text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] ${
                  isSelected
                    ? 'border-[var(--color-primary-border)] bg-[var(--color-primary-soft)] text-[var(--color-primary-text)]'
                    : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-primary)] hover:border-[var(--color-primary-border)]/50'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${theme.bgClass} ${theme.textClass}`}
                >
                  {initials}
                </span>
                <span className="truncate">{t(theme.labelKey)}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
        <Button variant="outline" size="sm" onClick={onClose}>
          {t('common:actions.cancel')}
        </Button>
        <Button variant="primary" size="sm" onClick={handleApply}>
          {t('assistant.editPhoto.applyPhoto')}
        </Button>
      </div>
    </ModalDialog>
  );
}

export default EditPhotoModal;
