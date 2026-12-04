import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Edit3,
  Layers,
  LifeBuoy,
  Loader2,
  Plus,
  Trash2,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { getPersonDisplayName } from '../../../../components/auth/auth-navigation';
import Badge from '../../../../components/ui/badge';
import Button from '../../../../components/ui/button';
import Card from '../../../../components/ui/card';
import EmptyState from '../../../../components/ui/empty-state';
import Modal from '../../../../components/ui/modal';
import {
  useAllCategories,
  useCreateCategory,
  useDeleteCategory,
  useUpdateCategory,
} from '../../../../hooks/categories/use-categories';
import {
  useSupportTickets,
  useUpdateSupportTicketStatus,
} from '../../../../hooks/support/use-support-tickets';
import { centsToUnits, formatCents, formatDate } from '../../../../i18n/formatters';
import { getLocalizedApiErrorMessage } from '../../../../services/api/error-handler';
import AdminOperationsSwitcher from '../../components/admin-operations-switcher';
import AdminPagination from '../../components/admin-pagination';
import AdminStatusBadge from '../../components/admin-status-badge';
import { useAdminHeader } from '../../layouts/admin-layout/admin-header-store';

export function CategoriesSupportPage() {
  const { t, i18n } = useTranslation(['admin', 'common']);
  const language = i18n.resolvedLanguage || i18n.language;
  const { setHeaderConfig } = useAdminHeader();

  const [banner, setBanner] = useState(null);
  const [categoryModalMode, setCategoryModalMode] = useState(null); // null | 'create' | 'edit'
  const [editingCategory, setEditingCategory] = useState(null);
  const [catName, setCatName] = useState('');
  const [catRateUsd, setCatRateUsd] = useState('');
  const [catFormError, setCatFormError] = useState('');

  const [ticketStatus, setTicketStatus] = useState('all');
  const [ticketPage, setTicketPage] = useState(1);

  const categoriesQuery = useAllCategories();
  const createCategoryMutation = useCreateCategory();
  const updateCategoryMutation = useUpdateCategory();
  const deleteCategoryMutation = useDeleteCategory();

  const ticketsQuery = useSupportTickets({
    page: ticketPage,
    limit: 10,
    status: ticketStatus !== 'all' ? ticketStatus : undefined,
  });
  const updateTicketMutation = useUpdateSupportTicketStatus();

  useEffect(() => {
    setHeaderConfig({
      breadcrumb: t('admin:operations.breadcrumb'),
      actions: null,
    });
    return () => setHeaderConfig({ breadcrumb: '', actions: null });
  }, [setHeaderConfig, t]);

  const categories = Array.isArray(categoriesQuery.data) ? categoriesQuery.data : [];
  const tickets = Array.isArray(ticketsQuery.data?.items) ? ticketsQuery.data.items : [];
  const ticketsTotalPages = ticketsQuery.data?.totalPages || 1;

  const openCreateModal = () => {
    setCategoryModalMode('create');
    setEditingCategory(null);
    setCatName('');
    setCatRateUsd('');
    setCatFormError('');
  };

  const openEditModal = (category) => {
    setCategoryModalMode('edit');
    setEditingCategory(category);
    setCatName(category.name || '');
    setCatRateUsd(String(centsToUnits(category.hourlyRate ?? 0)));
    setCatFormError('');
  };

  const closeCategoryModal = () => {
    if (createCategoryMutation.isPending || updateCategoryMutation.isPending) return;
    setCategoryModalMode(null);
    setEditingCategory(null);
    setCatFormError('');
  };

  const handleSaveCategory = async (event) => {
    event.preventDefault();
    const trimmedName = catName.trim();
    const numericRate = Number(catRateUsd);
    if (!trimmedName) {
      setCatFormError(t('admin:categoriesSupport.categories.modal.nameRequired'));
      return;
    }
    if (!Number.isFinite(numericRate) || numericRate <= 0) {
      setCatFormError(t('admin:categoriesSupport.categories.modal.rateInvalid'));
      return;
    }
    setCatFormError('');
    const hourlyRate = Math.round(numericRate * 100);

    try {
      if (categoryModalMode === 'edit' && editingCategory) {
        await updateCategoryMutation.mutateAsync({
          id: editingCategory.id,
          payload: { name: trimmedName, hourlyRate },
        });
        setBanner({
          type: 'success',
          text: t('admin:categoriesSupport.categories.feedback.updated', { name: trimmedName }),
        });
      } else {
        await createCategoryMutation.mutateAsync({ name: trimmedName, hourlyRate });
        setBanner({
          type: 'success',
          text: t('admin:categoriesSupport.categories.feedback.created', { name: trimmedName }),
        });
      }
      setCategoryModalMode(null);
      setEditingCategory(null);
    } catch (error) {
      setCatFormError(getLocalizedApiErrorMessage(error, t));
    }
  };

  const handleToggleActive = async (category) => {
    setBanner(null);
    const nextActive = category.isActive === false;
    try {
      await updateCategoryMutation.mutateAsync({
        id: category.id,
        payload: { isActive: nextActive },
      });
      setBanner({
        type: 'success',
        text: t('admin:categoriesSupport.categories.feedback.updated', { name: category.name }),
      });
    } catch (error) {
      setBanner({ type: 'error', text: getLocalizedApiErrorMessage(error, t) });
    }
  };

  const handleDeleteCategory = async (category) => {
    setBanner(null);
    try {
      await deleteCategoryMutation.mutateAsync(category.id);
      setBanner({
        type: 'success',
        text: t('admin:categoriesSupport.categories.feedback.deleted'),
      });
    } catch (error) {
      const msg =
        error?.statusCode === 409
          ? t('admin:categoriesSupport.categories.feedback.deleteConflict')
          : getLocalizedApiErrorMessage(error, t);
      setBanner({ type: 'error', text: msg });
    }
  };

  const handleUpdateTicketStatus = async (ticketId, status) => {
    setBanner(null);
    try {
      await updateTicketMutation.mutateAsync({ id: ticketId, status });
      setBanner({
        type: 'success',
        text: t('admin:categoriesSupport.tickets.feedback.updated', {
          id: ticketId,
          status: t(`admin:statuses.${status}`, { defaultValue: status }),
        }),
      });
    } catch (error) {
      setBanner({ type: 'error', text: getLocalizedApiErrorMessage(error, t) });
    }
  };

  const isCategorySaving =
    createCategoryMutation.isPending || updateCategoryMutation.isPending;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-[28px] font-bold tracking-[var(--tracking-heading)] text-[var(--color-text-primary)]">
          {t('admin:operations.title')}
        </h1>
        <p className="mt-1 text-sm text-[var(--color-text-muted)]">
          {t('admin:operations.subtitle')}
        </p>
      </div>

      <AdminOperationsSwitcher activeTab="categoriesSupport" />

      {banner && (
        <div
          role="status"
          className={`msw-banner-enter flex items-start gap-2 rounded-2xl border px-4 py-3 text-xs font-medium ${
            banner.type === 'success'
              ? 'border-[var(--color-success-border)] bg-[var(--color-success-bg)] text-[var(--color-success)]'
              : 'border-[var(--color-error-border)] bg-[var(--color-error-bg)] text-[var(--color-error)]'
          }`}
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{banner.text}</span>
        </div>
      )}

      {/* Service Categories CRUD */}
      <Card variant="default" padding="none" className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-[var(--color-divider)] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-[var(--color-text-subtle)]">
              {t('admin:categoriesSupport.categories.eyebrow')}
            </p>
            <h2 className="mt-0.5 font-display text-base sm:text-lg font-bold text-[var(--color-text-primary)]">
              {t('admin:categoriesSupport.categories.title')}
            </h2>
            <p className="text-xs text-[var(--color-text-muted)]">
              {t('admin:categoriesSupport.categories.subtitle')}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge intent="neutral" size="sm">
              {t('admin:categoriesSupport.categories.count', { count: categories.length })}
            </Badge>
            <Button variant="primary" size="xs" onClick={openCreateModal}>
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('admin:categoriesSupport.categories.addButton')}</span>
            </Button>
          </div>
        </div>

        {categoriesQuery.isPending && !categoriesQuery.data ? (
          <div className="p-6 text-center text-sm text-[var(--color-text-muted)]">
            {t('common:actions.loading')}
          </div>
        ) : categoriesQuery.isError ? (
          <div className="p-6">
            <EmptyState
              icon={AlertCircle}
              title={getLocalizedApiErrorMessage(categoriesQuery.error, t)}
              action={
                <Button variant="outline" size="xs" onClick={() => categoriesQuery.refetch()}>
                  {t('common:actions.tryAgain')}
                </Button>
              }
            />
          </div>
        ) : categories.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={Layers}
              title={t('admin:categoriesSupport.categories.empty')}
              action={
                <Button variant="primary" size="xs" onClick={openCreateModal}>
                  {t('admin:categoriesSupport.categories.addButton')}
                </Button>
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto msw-table-enter">
            <table className="w-full min-w-[680px] text-start text-xs">
              <thead>
                <tr className="border-b border-[var(--color-divider)] bg-[var(--color-background-secondary)] text-[11px] font-bold uppercase tracking-wider text-[var(--color-text-muted)]">
                  <th className="px-4 py-3 text-start">{t('admin:categoriesSupport.categories.columns.id')}</th>
                  <th className="px-4 py-3 text-start">{t('admin:categoriesSupport.categories.columns.name')}</th>
                  <th className="px-4 py-3 text-start">{t('admin:categoriesSupport.categories.columns.hourlyRate')}</th>
                  <th className="px-4 py-3 text-start">{t('admin:categoriesSupport.categories.columns.status')}</th>
                  <th className="px-4 py-3 text-start">{t('admin:categoriesSupport.categories.columns.actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-divider)]">
                {categories.map((cat) => {
                  const isActive = cat.isActive !== false;
                  return (
                    <tr key={cat.id} className="transition-colors hover:bg-[var(--color-hover-bg)]">
                      <td className="px-4 py-3.5 font-mono font-semibold text-[var(--color-text-primary)]">
                        #{cat.id}
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-[var(--color-text-primary)]">
                        {cat.name}
                      </td>
                      <td className="px-4 py-3.5 font-mono font-semibold text-[var(--color-text-primary)]">
                        {formatCents(cat.hourlyRate ?? 0, { language })}
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge intent={isActive ? 'success' : 'neutral'} size="sm" dot>
                          {isActive
                            ? t('admin:categoriesSupport.categories.statusActive')
                            : t('admin:categoriesSupport.categories.statusInactive')}
                        </Badge>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Button variant="ghost" size="xs" onClick={() => openEditModal(cat)}>
                            <Edit3 className="h-3 w-3" aria-hidden="true" />
                            <span>{t('admin:categoriesSupport.categories.actions.edit')}</span>
                          </Button>
                          <Button
                            variant="outline"
                            size="xs"
                            disabled={updateCategoryMutation.isPending}
                            onClick={() => handleToggleActive(cat)}
                          >
                            {isActive
                              ? t('admin:categoriesSupport.categories.actions.deactivate')
                              : t('admin:categoriesSupport.categories.actions.activate')}
                          </Button>
                          <Button
                            variant="outline"
                            size="xs"
                            disabled={deleteCategoryMutation.isPending}
                            onClick={() => handleDeleteCategory(cat)}
                          >
                            <Trash2 className="h-3 w-3 text-[var(--color-error)]" aria-hidden="true" />
                            <span>{t('admin:categoriesSupport.categories.actions.delete')}</span>
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Support Tickets Queue */}
      <Card variant="default" padding="none" className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-[var(--color-divider)] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-[var(--color-text-subtle)]">
              {t('admin:categoriesSupport.tickets.eyebrow')}
            </p>
            <h2 className="mt-0.5 font-display text-base sm:text-lg font-bold text-[var(--color-text-primary)]">
              {t('admin:categoriesSupport.tickets.title')}
            </h2>
            <p className="text-xs text-[var(--color-text-muted)]">
              {t('admin:categoriesSupport.tickets.subtitle')}
            </p>
          </div>
          <select
            value={ticketStatus}
            onChange={(e) => {
              setTicketStatus(e.target.value);
              setTicketPage(1);
            }}
            aria-label={t('admin:categoriesSupport.tickets.allStatuses')}
            className="msw-input h-9 px-3 text-xs cursor-pointer"
          >
            <option value="all">{t('admin:categoriesSupport.tickets.allStatuses')}</option>
            <option value="OPEN">{t('admin:statuses.OPEN')}</option>
            <option value="ANSWERED">{t('admin:statuses.ANSWERED')}</option>
            <option value="CLOSED">{t('admin:statuses.CLOSED')}</option>
          </select>
        </div>

        {ticketsQuery.isPending && !ticketsQuery.data ? (
          <div className="p-6 text-center text-sm text-[var(--color-text-muted)]">
            {t('common:actions.loading')}
          </div>
        ) : ticketsQuery.isError ? (
          <div className="p-6">
            <EmptyState
              icon={AlertCircle}
              title={getLocalizedApiErrorMessage(ticketsQuery.error, t)}
              action={
                <Button variant="outline" size="xs" onClick={() => ticketsQuery.refetch()}>
                  {t('common:actions.tryAgain')}
                </Button>
              }
            />
          </div>
        ) : tickets.length === 0 ? (
          <div className="p-6">
            <EmptyState icon={LifeBuoy} title={t('admin:categoriesSupport.tickets.empty')} />
          </div>
        ) : (
          <div className="overflow-x-auto msw-table-enter">
            <table className="w-full min-w-[820px] text-start text-xs">
              <thead>
                <tr className="border-b border-[var(--color-divider)] bg-[var(--color-background-secondary)] text-[11px] font-bold uppercase tracking-wider text-[var(--color-text-muted)]">
                  <th className="px-4 py-3 text-start">{t('admin:categoriesSupport.tickets.columns.id')}</th>
                  <th className="px-4 py-3 text-start">{t('admin:categoriesSupport.tickets.columns.user')}</th>
                  <th className="px-4 py-3 text-start">{t('admin:categoriesSupport.tickets.columns.topic')}</th>
                  <th className="px-4 py-3 text-start">{t('admin:categoriesSupport.tickets.columns.message')}</th>
                  <th className="px-4 py-3 text-start">{t('admin:categoriesSupport.tickets.columns.createdAt')}</th>
                  <th className="px-4 py-3 text-start">{t('admin:categoriesSupport.tickets.columns.status')}</th>
                  <th className="px-4 py-3 text-start">{t('admin:categoriesSupport.tickets.columns.actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-divider)]">
                {tickets.map((ticket) => {
                  const statusUpper = String(ticket.status || 'OPEN').toUpperCase();
                  const userName = getPersonDisplayName(ticket.user, `#${ticket.userId || ''}`);
                  return (
                    <tr key={ticket.id} className="transition-colors hover:bg-[var(--color-hover-bg)]">
                      <td className="px-4 py-3.5 font-mono font-semibold text-[var(--color-text-primary)]">
                        #{ticket.id}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-[var(--color-text-primary)]">{userName}</p>
                        {ticket.user?.phone && (
                          <p className="text-[11px] text-[var(--color-text-muted)]" dir="ltr">
                            {ticket.user.phone}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge intent="neutral" size="sm">
                          {t(`admin:supportTopics.${ticket.topic || 'OTHER'}`, {
                            defaultValue: ticket.topic || 'OTHER',
                          })}
                        </Badge>
                      </td>
                      <td className="max-w-xs px-4 py-3.5 text-[var(--color-text-secondary)]">
                        <p className="line-clamp-2">{ticket.message}</p>
                      </td>
                      <td className="px-4 py-3.5 text-[var(--color-text-muted)]">
                        {ticket.createdAt ? formatDate(ticket.createdAt, { language }) : '—'}
                      </td>
                      <td className="px-4 py-3.5">
                        <AdminStatusBadge statusKey={statusUpper} />
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {statusUpper !== 'ANSWERED' && (
                            <Button
                              variant="primary"
                              size="xs"
                              disabled={updateTicketMutation.isPending}
                              onClick={() => handleUpdateTicketStatus(ticket.id, 'ANSWERED')}
                            >
                              {t('admin:categoriesSupport.tickets.actions.markAnswered')}
                            </Button>
                          )}
                          {statusUpper !== 'CLOSED' ? (
                            <Button
                              variant="outline"
                              size="xs"
                              disabled={updateTicketMutation.isPending}
                              onClick={() => handleUpdateTicketStatus(ticket.id, 'CLOSED')}
                            >
                              {t('admin:categoriesSupport.tickets.actions.closeTicket')}
                            </Button>
                          ) : (
                            <Button
                              variant="outline"
                              size="xs"
                              disabled={updateTicketMutation.isPending}
                              onClick={() => handleUpdateTicketStatus(ticket.id, 'OPEN')}
                            >
                              {t('admin:categoriesSupport.tickets.actions.reopen')}
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex flex-col gap-3 border-t border-[var(--color-divider)] px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <p className="text-xs text-[var(--color-text-muted)]">
            {t('admin:common.showing')} {tickets.length} {t('admin:common.results')}
          </p>
          <AdminPagination
            currentPage={ticketPage}
            totalPages={ticketsTotalPages}
            onPageChange={setTicketPage}
          />
        </div>
      </Card>

      {/* Create / Edit Category Modal */}
      <Modal
        isOpen={Boolean(categoryModalMode)}
        onClose={closeCategoryModal}
        title={
          categoryModalMode === 'edit'
            ? t('admin:categoriesSupport.categories.modal.editTitle')
            : t('admin:categoriesSupport.categories.modal.createTitle')
        }
        size="sm"
        footer={
          <>
            <Button
              variant="outline"
              size="sm"
              disabled={isCategorySaving}
              onClick={closeCategoryModal}
            >
              {t('admin:common.close')}
            </Button>
            <Button
              type="submit"
              form="admin-category-form"
              variant="primary"
              size="sm"
              disabled={isCategorySaving}
            >
              {isCategorySaving && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
              <span>
                {categoryModalMode === 'edit'
                  ? t('admin:categoriesSupport.categories.modal.submitSave')
                  : t('admin:categoriesSupport.categories.modal.submitCreate')}
              </span>
            </Button>
          </>
        }
      >
        <form id="admin-category-form" onSubmit={handleSaveCategory} className="space-y-4">
          <label className="block text-xs">
            <span className="font-semibold text-[var(--color-text-primary)]">
              {t('admin:categoriesSupport.categories.modal.nameLabel')}
            </span>
            <input
              type="text"
              value={catName}
              onChange={(e) => setCatName(e.target.value)}
              placeholder={t('admin:categoriesSupport.categories.modal.namePlaceholder')}
              disabled={isCategorySaving}
              className="msw-input mt-1.5 h-10 w-full px-3 text-xs"
            />
          </label>
          <label className="block text-xs">
            <span className="font-semibold text-[var(--color-text-primary)]">
              {t('admin:categoriesSupport.categories.modal.rateLabel')}
            </span>
            <input
              type="number"
              step="0.01"
              min="0.01"
              dir="ltr"
              value={catRateUsd}
              onChange={(e) => setCatRateUsd(e.target.value)}
              placeholder={t('admin:categoriesSupport.categories.modal.ratePlaceholder')}
              disabled={isCategorySaving}
              className="msw-input mt-1.5 h-10 w-full px-3 text-xs font-mono"
            />
          </label>
          {catFormError && (
            <p role="alert" className="text-xs text-[var(--color-error)]">
              {catFormError}
            </p>
          )}
        </form>
      </Modal>
    </div>
  );
}

export default CategoriesSupportPage;
