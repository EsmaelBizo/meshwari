import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import Button from '../../../../../components/ui/button';
import ModalDialog from '../../../components/modal-dialog';

export function WorkAreaModal({ isOpen, onClose, workArea, onSave }) {
  const { t } = useTranslation(['profile', 'common']);
  const [primaryArea, setPrimaryArea] = useState(workArea.primaryArea || '');

  const handleSubmit = (event) => {
    event.preventDefault();
    onSave({ primaryArea: primaryArea.trim() });
  };

  return (
    <ModalDialog
      isOpen={isOpen}
      onClose={onClose}
      title={t('assistant.workArea.title')}
      description={t('assistant.workArea.modalDescription')}
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label
            htmlFor="work-primary-area"
            className="mb-1.5 block text-sm font-medium text-[var(--color-text-primary)]"
          >
            {t('assistant.workArea.primaryZoneLabel')}
          </label>
          <input
            id="work-primary-area"
            type="text"
            placeholder={t('assistant.workArea.primaryZonePlaceholder')}
            value={primaryArea}
            onChange={(event) => setPrimaryArea(event.target.value)}
            className="min-h-[44px] w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-2.5 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-subtle)] focus:border-[var(--color-primary-border)] focus:outline-none focus:ring-2 focus:ring-[var(--color-focus-ring)]/25"
          />
        </div>

        <div className="flex flex-col-reverse gap-2.5 border-t border-[var(--color-divider)] pt-4 sm:flex-row sm:justify-end">
          <Button variant="outline" size="sm" onClick={onClose}>
            {t('common:actions.cancel')}
          </Button>
          <Button type="submit" variant="primary" size="sm">
            {t('assistant.workArea.saveButton')}
          </Button>
        </div>
      </form>
    </ModalDialog>
  );
}

export default WorkAreaModal;
