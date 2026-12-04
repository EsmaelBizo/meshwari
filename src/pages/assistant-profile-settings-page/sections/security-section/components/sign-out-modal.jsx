import { LogOut } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Button from '../../../../../components/ui/button';
import ModalDialog from '../../../components/modal-dialog';

export function SignOutModal({ isOpen, onClose, onConfirmSignOut }) {
  const { t } = useTranslation(['profile', 'common']);

  return (
    <ModalDialog
      isOpen={isOpen}
      onClose={onClose}
      title={t('assistant.signOutModal.title')}
      description={t('assistant.signOutModal.description')}
      maxWidthClass="max-w-md"
    >
      <div className="flex flex-col-reverse gap-2.5 border-t border-[var(--color-divider)] pt-4 sm:flex-row sm:justify-end">
        <Button variant="outline" size="sm" onClick={onClose}>
          {t('assistant.signOutModal.staySignedIn')}
        </Button>
        <button
          type="button"
          onClick={onConfirmSignOut}
          className="inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-2 rounded-xl bg-[var(--color-error)] px-5 text-sm font-semibold text-white transition-colors hover:bg-[var(--color-error-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-error)]/30 focus-visible:ring-offset-2"
        >
          <LogOut className="h-4 w-4 msw-rtl-flip" aria-hidden="true" />
          <span>{t('assistant.signOutModal.confirmSignOut')}</span>
        </button>
      </div>
    </ModalDialog>
  );
}

export default SignOutModal;
