import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Ban,
  CheckCircle2,
  Download,
  FileText,
  IdCard,
  Loader2,
  Search,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Badge from '../../../../components/ui/badge';
import Button from '../../../../components/ui/button';
import Card from '../../../../components/ui/card';
import EmptyState from '../../../../components/ui/empty-state';
import Modal from '../../../../components/ui/modal';
import { formatDate } from '../../../../i18n/formatters';
import { getLocalizedApiErrorMessage } from '../../../../services/api/error-handler';
import AdminKpiCard from '../../components/admin-kpi-card';
import AdminOperationsSwitcher from '../../components/admin-operations-switcher';
import AdminPagination from '../../components/admin-pagination';
import AdminStatusBadge from '../../components/admin-status-badge';
import {
  useAdminAccounts,
  useAdminAccountsSummary,
} from '../../hooks/use-admin-dashboard';
import {
  useApproveVerification,
  useForceVerifyAssistant,
  useRejectVerification,
  useVerificationRequests,
} from '../../../../hooks/verification/use-verification';
import { VerificationReviewModal } from './verification-review-modal';
import { mapAdminAccountRow } from '../../utils/admin-mappers';
import { useBlockUser, useUnbanUser } from '../../hooks/use-admin-user-moderation';
import { useAdminHeader } from '../../layouts/admin-layout/admin-header-store';
import { downloadCsvFile } from '../../utils/export-csv';

function readFiniteNumber(value) {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return null;
}

/**
 * Paginated services return `{ items, total, ... }` via normalizePaginatedResponse.
 * `total` is copied from the backend `meta.total`. A bare list has no reliable total.
 */
function readPagedTotal(data) {
  if (!data || typeof data !== 'object') return null;
  return readFiniteNumber(data.total) ?? readFiniteNumber(data.meta?.total);
}

export function UsersAssistantsPage() {
  const { t, i18n } = useTranslation(['admin', 'common']);
  const language = i18n.resolvedLanguage || i18n.language;
  const { setHeaderConfig } = useAdminHeader();

  const [activeTab, setActiveTab] = useState('assistants');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [directoryOverrides, setDirectoryOverrides] = useState({});

  const [detailUser, setDetailUser] = useState(null);
  const [reviewRequest, setReviewRequest] = useState(null);
  const [reviewError, setReviewError] = useState('');
  const [moderationTarget, setModerationTarget] = useState(null);
  const [directUserId, setDirectUserId] = useState('');
  const [isDirectModalOpen, setIsDirectModalOpen] = useState(false);
  const [moderationBanner, setModerationBanner] = useState(null);

  const blockMutation = useBlockUser();
  const unbanMutation = useUnbanUser();
  const forceVerifyMutation = useForceVerifyAssistant();

  const accountsSummaryQuery = useAdminAccountsSummary();
  const accountsQuery = useAdminAccounts({
    page: currentPage,
    limit: 20,
    role: activeTab === 'assistants' ? 'ASSISTANT' : 'CLIENT',
    status: statusFilter !== 'all' ? (statusFilter === 'suspended' ? 'BANNED' : 'ACTIVE') : undefined,
    search: search.trim() || undefined,
  });
  const assistantDirectoryQuery = useAdminAccounts({
    page: 1,
    limit: 1,
    role: 'ASSISTANT',
  });
  const verificationsQuery = useVerificationRequests({
    status: 'PENDING',
    page: activeTab === 'applications' ? currentPage : 1,
    limit: 20,
  });
  const approveVerificationMutation = useApproveVerification();
  const rejectVerificationMutation = useRejectVerification();

  const accountsSummary =
    accountsSummaryQuery.data && typeof accountsSummaryQuery.data === 'object'
      ? accountsSummaryQuery.data
      : {};
  const pendingVerifications = useMemo(
    () =>
      Array.isArray(verificationsQuery.data?.items) ? verificationsQuery.data.items : [],
    [verificationsQuery.data]
  );

  const unfilteredListTotal =
    !search.trim() && statusFilter === 'all'
      ? readPagedTotal(accountsQuery.data)
      : null;

  const customerCount =
    readFiniteNumber(accountsSummary.customers) ??
    (activeTab !== 'assistants' ? unfilteredListTotal : null);
  const assistantCount =
    readPagedTotal(assistantDirectoryQuery.data) ??
    (activeTab === 'assistants' ? unfilteredListTotal : null) ??
    readFiniteNumber(accountsSummary.verifiedAssistants);
  const applicationCount =
    readPagedTotal(verificationsQuery.data) ??
    readFiniteNumber(accountsSummary.pendingApplications);

  const tabCounts = {
    customers: customerCount,
    assistants: assistantCount,
    applications: applicationCount,
  };

  const tabCountPending = {
    customers:
      customerCount === null &&
      (accountsSummaryQuery.isPending ||
        (activeTab !== 'assistants' && accountsQuery.isPending)),
    assistants:
      assistantCount === null &&
      (assistantDirectoryQuery.isPending ||
        (activeTab === 'assistants' && accountsQuery.isPending) ||
        accountsSummaryQuery.isPending),
    applications:
      applicationCount === null &&
      (verificationsQuery.isPending || accountsSummaryQuery.isPending),
  };

  const currentList = useMemo(() => {
    const fallbackName = t('admin:roles.USER');
    const base = (accountsQuery.data?.items || []).map((item) =>
      mapAdminAccountRow(item, fallbackName)
    );
    return base.map((item) => ({
      ...item,
      ...(directoryOverrides[item.id] || {}),
    }));
  }, [accountsQuery.data, directoryOverrides, t]);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return currentList.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.id.toLowerCase().includes(q) ||
        item.name.toLowerCase().includes(q) ||
        item.phone.toLowerCase().includes(q) ||
        item.area.toLowerCase().includes(q) ||
        item.skills.toLowerCase().includes(q)
      );
    });
  }, [currentList, search, statusFilter]);

  const filteredApplications = useMemo(() => {
    const query = search.trim().toLowerCase();
    return pendingVerifications.filter((item) => {
      if (statusFilter === 'active' || statusFilter === 'suspended') return false;
      if (!query) return true;
      return (
        String(item.fullName || '').toLowerCase().includes(query) ||
        String(item.phone || '').toLowerCase().includes(query) ||
        String(item.id || '').includes(query)
      );
    });
  }, [pendingVerifications, search, statusFilter]);

  const handleExport = useCallback(() => {
    if (activeTab === 'applications') {
      downloadCsvFile(
        'meshwari-applications.csv',
        ['Request ID', 'Name', 'Phone', 'Submitted', 'Status'],
        filteredApplications.map((item) => [
          item.id,
          item.fullName || '',
          item.phone || '',
          item.createdAt || '',
          item.status || 'PENDING',
        ])
      );
      return;
    }
    downloadCsvFile(
      `meshwari-${activeTab}.csv`,
      ['Account ID', 'Name', 'Phone', 'Role', 'Skills', 'Area', 'Status', 'Verification'],
      filteredUsers.map((u) => [
        u.id,
        u.name,
        u.phone,
        u.role,
        u.skills,
        u.area,
        u.status,
        u.verification,
      ])
    );
  }, [activeTab, filteredApplications, filteredUsers]);

  useEffect(() => {
    setHeaderConfig({
      breadcrumb: t('admin:operations.breadcrumb'),
      actions: (
        <Button variant="primary" size="xs" onClick={handleExport}>
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t('admin:common.exportCsv')}</span>
        </Button>
      ),
    });
    return () => setHeaderConfig({ breadcrumb: '', actions: null });
  }, [handleExport, setHeaderConfig, t]);

  const executeForceVerify = async (row) => {
    setModerationBanner(null);
    try {
      await forceVerifyMutation.mutateAsync(row.id);
      setDirectoryOverrides((prev) => ({
        ...prev,
        [row.id]: { ...(prev[row.id] || {}), verification: 'verified' },
      }));
      setModerationBanner({
        type: 'success',
        text: t('admin:users.moderation.verifySuccess', { name: row.name || row.id }),
      });
    } catch (error) {
      setModerationBanner({
        type: 'error',
        text: getLocalizedApiErrorMessage(error, t),
      });
    }
  };

  const executeModeration = async (targetId, action) => {
    setModerationBanner(null);
    try {
      if (action === 'block') {
        await blockMutation.mutateAsync(targetId);
        setDirectoryOverrides((prev) => ({
          ...prev,
          [targetId]: { status: 'suspended' },
        }));
        setModerationBanner({
          type: 'success',
          text: t('admin:users.moderation.blockSuccess', { id: targetId }),
        });
      } else {
        await unbanMutation.mutateAsync(targetId);
        setDirectoryOverrides((prev) => ({
          ...prev,
          [targetId]: { status: 'active' },
        }));
        setModerationBanner({
          type: 'success',
          text: t('admin:users.moderation.unbanSuccess', { id: targetId }),
        });
      }
      setModerationTarget(null);
      setIsDirectModalOpen(false);
    } catch (error) {
      setModerationBanner({
        type: 'error',
        text: getLocalizedApiErrorMessage(error, t),
      });
    }
  };

  const isMutating = blockMutation.isPending || unbanMutation.isPending;
  const isApplicationsTab = activeTab === 'applications';

  const handleApproveReview = async () => {
    if (!reviewRequest) return;
    setReviewError('');
    try {
      await approveVerificationMutation.mutateAsync(reviewRequest.id);
      setModerationBanner({
        type: 'success',
        text: t('admin:users.review.approveSuccess', {
          name: reviewRequest.fullName || reviewRequest.id,
        }),
      });
      setReviewRequest(null);
    } catch (error) {
      setReviewError(getLocalizedApiErrorMessage(error, t));
    }
  };

  const handleRejectReview = async (reason) => {
    if (!reviewRequest) return;
    setReviewError('');
    try {
      await rejectVerificationMutation.mutateAsync({ id: reviewRequest.id, reason });
      setModerationBanner({
        type: 'success',
        text: t('admin:users.review.rejectSuccess', {
          name: reviewRequest.fullName || reviewRequest.id,
        }),
      });
      setReviewRequest(null);
    } catch (error) {
      setReviewError(getLocalizedApiErrorMessage(error, t));
    }
  };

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

      <AdminOperationsSwitcher activeTab="users" />

      {/* Section Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-lg font-bold text-[var(--color-text-primary)]">
            {t('admin:users.sectionTitle')}
          </h2>
          <p className="text-xs text-[var(--color-text-muted)]">
            {t('admin:users.sectionSubtitle')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Badge intent="neutral" size="sm">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            {t('admin:users.safetyPill')}
          </Badge>
          <Button
            variant="secondary"
            size="xs"
            onClick={() => {
              setModerationBanner(null);
              setIsDirectModalOpen(true);
            }}
          >
            <Ban className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t('admin:users.moderateById')}</span>
          </Button>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdminKpiCard
          layout="operations"
          label={t('admin:users.kpis.customers')}
          value={String(accountsSummary.customers ?? accountsSummary.totalClients ?? accountsSummary.clientsCount ?? 0)}
          footer={t('admin:users.kpis.customersFoot')}
          footerDot
          icon={Users}
          tone="teal"
          animateIndex={0}
        />
        <AdminKpiCard
          layout="operations"
          label={t('admin:users.kpis.assistants')}
          value={String(accountsSummary.verifiedAssistants ?? accountsSummary.totalAssistants ?? accountsSummary.assistantsCount ?? 0)}
          footer={t('admin:users.kpis.assistantsFoot')}
          footerDot
          icon={IdCard}
          tone="info"
          animateIndex={1}
        />
        <AdminKpiCard
          layout="operations"
          label={t('admin:users.kpis.applications')}
          value={String(accountsSummary.pendingApplications ?? accountsSummary.pendingVerifications ?? pendingVerifications.length ?? 0)}
          footer={t('admin:users.kpis.applicationsFoot')}
          footerDot
          icon={FileText}
          tone="warning"
          animateIndex={2}
        />
        <AdminKpiCard
          layout="operations"
          label={t('admin:users.kpis.active')}
          value={String(accountsSummary.activeAccounts ?? accountsSummary.activeCount ?? 0)}
          footer={t('admin:users.kpis.activeFoot')}
          footerDot
          icon={CheckCircle2}
          tone="lime"
          animateIndex={3}
        />
      </div>

      {/* Live API vs Placeholder Banner */}
      <div className="rounded-2xl border border-[var(--color-info-border)] bg-[var(--color-info-bg)] px-4 py-3 text-xs text-[var(--color-info)]">
        {t('admin:users.moderation.listingPending')}
      </div>

      {moderationBanner && (
        <div
          role="status"
          className={`msw-banner-enter flex items-start gap-2 rounded-2xl border px-4 py-3 text-xs font-medium ${
            moderationBanner.type === 'success'
              ? 'border-[var(--color-success-border)] bg-[var(--color-success-bg)] text-[var(--color-success)]'
              : 'border-[var(--color-error-border)] bg-[var(--color-error-bg)] text-[var(--color-error)]'
          }`}
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{moderationBanner.text}</span>
        </div>
      )}

      {/* Account Directory Card */}
      <Card variant="default" padding="none" className="overflow-hidden">
        <div className="space-y-4 border-b border-[var(--color-divider)] p-4 sm:p-5">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-[var(--color-text-subtle)]">
                {t('admin:users.directory.eyebrow')}
              </p>
              <h3 className="mt-0.5 font-display text-base sm:text-lg font-bold text-[var(--color-text-primary)]">
                {t(`admin:users.directory.titles.${activeTab}`)}
              </h3>
              <p className="text-xs text-[var(--color-text-muted)]">
                {t(`admin:users.directory.subtitles.${activeTab}`)}
              </p>
            </div>
            <Badge intent="success" size="sm" dot>
              {t('admin:users.directory.liveCount', {
                count: isApplicationsTab
                  ? (readPagedTotal(verificationsQuery.data) ?? filteredApplications.length)
                  : (readPagedTotal(accountsQuery.data) ?? filteredUsers.length),
              })}
            </Badge>
          </div>

          {/* Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'customers' },
              { id: 'assistants' },
              { id: 'applications' },
            ].map((tab) => {
              const active = activeTab === tab.id;
              const tabCount = tabCounts[tab.id];
              const tabCountIsPending = tabCount === null && tabCountPending[tab.id];
              const tabCountLabel = tabCountIsPending
                ? '…'
                : tabCount === null
                  ? '—'
                  : String(tabCount);
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    setStatusFilter('all');
                    setCurrentPage(1);
                  }}
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-semibold transition-[background-color,color,box-shadow,transform] duration-150 active:scale-[0.98] ${
                    active
                      ? 'bg-[var(--color-primary-soft)] text-[var(--color-primary-text)] ring-1 ring-[var(--color-primary-border)]/30'
                      : 'text-[var(--color-text-muted)] hover:bg-[var(--color-hover-bg)] hover:text-[var(--color-text-primary)]'
                  }`}
                >
                  <span>{t(`admin:users.directory.tabs.${tab.id}`)}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold msw-num ${
                      active
                        ? 'bg-[var(--color-primary)] text-white'
                        : 'bg-[var(--color-surface-muted)] text-[var(--color-text-secondary)]'
                    }`}
                    aria-label={
                      tabCountIsPending ? t('common:actions.loading') : undefined
                    }
                  >
                    {tabCountLabel}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search & Filters */}
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 sm:max-w-sm">
              <Search
                className="pointer-events-none absolute start-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--color-text-subtle)]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder={t('admin:users.directory.searchPlaceholder')}
                className="msw-input h-9 w-full ps-9 pe-3 text-xs"
              />
            </div>

            <div className="flex items-center gap-2.5">
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                aria-label={t('admin:users.directory.allStatuses')}
                className="msw-input h-9 px-3 text-xs cursor-pointer"
              >
                <option value="all">{t('admin:users.directory.allStatuses')}</option>
                <option value="active">{t('admin:statuses.active')}</option>
                <option value="suspended">{t('admin:statuses.suspended')}</option>
                <option value="pending">{t('admin:statuses.pending')}</option>
              </select>

              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setStatusFilter('all');
                  setCurrentPage(1);
                }}
                className="text-xs font-semibold text-[var(--color-primary-text)] hover:underline cursor-pointer"
              >
                {t('admin:common.clearFilters')}
              </button>
            </div>
          </div>
        </div>

        {isApplicationsTab ? (
          verificationsQuery.isPending && !verificationsQuery.data ? (
            <div className="p-6 text-center text-sm text-[var(--color-text-muted)]">
              {t('common:actions.loading')}
            </div>
          ) : verificationsQuery.isError ? (
            <div className="p-6">
              <EmptyState
                icon={AlertCircle}
                title={getLocalizedApiErrorMessage(verificationsQuery.error, t)}
                action={
                  <Button
                    variant="outline"
                    size="xs"
                    onClick={() => verificationsQuery.refetch()}
                  >
                    {t('common:actions.tryAgain')}
                  </Button>
                }
              />
            </div>
          ) : filteredApplications.length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={FileText}
                title={t('admin:users.review.empty')}
              />
            </div>
          ) : (
            <div className="overflow-x-auto msw-table-enter">
              <table className="w-full min-w-[720px] text-start text-xs">
                <thead>
                  <tr className="border-b border-[var(--color-divider)] bg-[var(--color-background-secondary)] text-[11px] font-bold uppercase tracking-wider text-[var(--color-text-muted)]">
                    <th className="px-4 py-3 text-start">{t('admin:users.directory.columns.id')}</th>
                    <th className="px-4 py-3 text-start">{t('admin:users.directory.columns.user')}</th>
                    <th className="px-4 py-3 text-start">{t('admin:users.review.submitted')}</th>
                    <th className="px-4 py-3 text-start">{t('admin:users.directory.columns.verification')}</th>
                    <th className="px-4 py-3 text-start">{t('admin:users.directory.columns.actions')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-divider)]">
                  {filteredApplications.map((row) => (
                    <tr key={row.id} className="transition-colors hover:bg-[var(--color-hover-bg)]">
                      <td className="px-4 py-3.5 font-mono font-semibold text-[var(--color-text-primary)]">
                        {row.id}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-[var(--color-text-primary)]">
                          {row.fullName || '—'}
                        </p>
                        <p className="text-[11px] text-[var(--color-text-muted)]" dir="ltr">
                          {row.phone || '—'}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-[var(--color-text-secondary)]">
                        {row.createdAt ? formatDate(row.createdAt, { language }) : '—'}
                      </td>
                      <td className="px-4 py-3.5">
                        <AdminStatusBadge statusKey="pending" />
                      </td>
                      <td className="px-4 py-3.5">
                        <Button
                          variant="secondary"
                          size="xs"
                          onClick={() => {
                            setReviewError('');
                            setReviewRequest(row);
                          }}
                        >
                          {t('admin:users.review.open')}
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : accountsQuery.isPending && !accountsQuery.data ? (
          <div className="p-6 text-center text-sm text-[var(--color-text-muted)]">
            {t('common:actions.loading')}
          </div>
        ) : accountsQuery.isError ? (
          <div className="p-6">
            <EmptyState
              icon={AlertCircle}
              title={getLocalizedApiErrorMessage(accountsQuery.error, t)}
              action={
                <Button
                  variant="outline"
                  size="xs"
                  onClick={() => accountsQuery.refetch()}
                >
                  {t('common:actions.tryAgain')}
                </Button>
              }
            />
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={Users}
              title={t('admin:users.directory.empty')}
              action={
                <Button
                  variant="outline"
                  size="xs"
                  onClick={() => {
                    setSearch('');
                    setStatusFilter('all');
                  }}
                >
                  {t('admin:common.clearFilters')}
                </Button>
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto msw-table-enter">
            <table className="w-full min-w-[840px] text-start text-xs">
              <thead>
                <tr className="border-b border-[var(--color-divider)] bg-[var(--color-background-secondary)] text-[11px] font-bold uppercase tracking-wider text-[var(--color-text-muted)]">
                  <th className="px-4 py-3 text-start">{t('admin:users.directory.columns.id')}</th>
                  <th className="px-4 py-3 text-start">{t('admin:users.directory.columns.user')}</th>
                  <th className="px-4 py-3 text-start">{t('admin:users.directory.columns.skills')}</th>
                  <th className="px-4 py-3 text-start">{t('admin:users.directory.columns.area')}</th>
                  <th className="px-4 py-3 text-start">{t('admin:users.directory.columns.status')}</th>
                  <th className="px-4 py-3 text-start">
                    {t('admin:users.directory.columns.verification')}
                  </th>
                  <th className="px-4 py-3 text-start">{t('admin:users.directory.columns.actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-divider)]">
                {filteredUsers.map((row) => (
                  <tr key={row.id} className="transition-colors hover:bg-[var(--color-hover-bg)]">
                    <td className="px-4 py-3.5 font-mono font-semibold text-[var(--color-text-primary)]">
                      <span className="inline-flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-[var(--color-text-subtle)]" />
                        {row.id}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--color-primary-soft)] text-[10px] font-bold text-[var(--color-primary-text)]">
                          {row.initials}
                        </span>
                        <div>
                          <p className="font-semibold text-[var(--color-text-primary)]">
                            {row.name}
                          </p>
                          <p className="text-[11px] text-[var(--color-text-muted)]" dir="ltr">
                            {row.phone}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 font-medium text-[var(--color-text-primary)]">
                      {row.skills}
                    </td>
                    <td className="px-4 py-3.5 text-[var(--color-text-secondary)]">{row.area}</td>
                    <td className="px-4 py-3.5">
                      <AdminStatusBadge statusKey={row.status} />
                    </td>
                    <td className="px-4 py-3.5">
                      <AdminStatusBadge statusKey={row.verification} />
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Button
                          variant="ghost"
                          size="xs"
                          onClick={() => setDetailUser(row)}
                        >
                          {t('admin:users.actions.view')}
                        </Button>
                        {activeTab === 'assistants' && row.verification !== 'verified' && (
                          <Button
                            variant="secondary"
                            size="xs"
                            disabled={forceVerifyMutation.isPending}
                            onClick={() => executeForceVerify(row)}
                          >
                            <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                            <span>{t('admin:users.actions.verify')}</span>
                          </Button>
                        )}
                        {row.status === 'suspended' ? (
                          <Button
                            variant="secondary"
                            size="xs"
                            onClick={() =>
                              setModerationTarget({ user: row, action: 'unban' })
                            }
                          >
                            <UserCheck className="h-3 w-3" aria-hidden="true" />
                            <span>{t('admin:users.actions.unban')}</span>
                          </Button>
                        ) : (
                          <Button
                            variant="outline"
                            size="xs"
                            onClick={() =>
                              setModerationTarget({ user: row, action: 'block' })
                            }
                          >
                            <Ban className="h-3 w-3 text-[var(--color-error)]" aria-hidden="true" />
                            <span>{t('admin:users.actions.block')}</span>
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex flex-col gap-3 border-t border-[var(--color-divider)] px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <p className="text-xs text-[var(--color-text-muted)]">
            {t('admin:users.directory.showing', {
              count: isApplicationsTab ? filteredApplications.length : filteredUsers.length,
            })}
          </p>
          <AdminPagination
            currentPage={currentPage}
            totalPages={
              isApplicationsTab
                ? verificationsQuery.data?.totalPages || 1
                : accountsQuery.data?.totalPages || 1
            }
            onPageChange={setCurrentPage}
          />
        </div>
      </Card>

      {/* Account Detail Modal */}
      <Modal
        isOpen={Boolean(detailUser)}
        onClose={() => setDetailUser(null)}
        title={detailUser ? t('admin:users.detail.title', { name: detailUser.name }) : ''}
        size="sm"
        footer={
          <Button variant="primary" size="sm" onClick={() => setDetailUser(null)}>
            {t('admin:common.close')}
          </Button>
        }
      >
        {detailUser && (
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl bg-[var(--color-background-secondary)] p-3">
              <p className="text-[11px] text-[var(--color-text-muted)]">
                {t('admin:users.detail.id')}
              </p>
              <p className="mt-0.5 font-mono font-semibold">{detailUser.id}</p>
            </div>
            <div className="rounded-xl bg-[var(--color-background-secondary)] p-3">
              <p className="text-[11px] text-[var(--color-text-muted)]">
                {t('admin:users.detail.role')}
              </p>
              <p className="mt-0.5 font-semibold">
                {t(`admin:roles.${detailUser.role}`, { defaultValue: detailUser.role })}
              </p>
            </div>
            <div className="rounded-xl bg-[var(--color-background-secondary)] p-3">
              <p className="text-[11px] text-[var(--color-text-muted)]">
                {t('admin:users.detail.phone')}
              </p>
              <p className="mt-0.5 font-semibold" dir="ltr">
                {detailUser.phone}
              </p>
            </div>
            <div className="rounded-xl bg-[var(--color-background-secondary)] p-3">
              <p className="text-[11px] text-[var(--color-text-muted)]">
                {t('admin:users.detail.area')}
              </p>
              <p className="mt-0.5 font-semibold">{detailUser.area}</p>
            </div>
            <div className="col-span-2 rounded-xl bg-[var(--color-background-secondary)] p-3">
              <p className="text-[11px] text-[var(--color-text-muted)]">
                {t('admin:users.detail.skills')}
              </p>
              <p className="mt-0.5 font-semibold">{detailUser.skills}</p>
            </div>
          </div>
        )}
      </Modal>

      {/* Confirm Block / Unban Modal */}
      <Modal
        isOpen={Boolean(moderationTarget)}
        onClose={() => !isMutating && setModerationTarget(null)}
        title={
          moderationTarget?.action === 'block'
            ? t('admin:users.moderation.blockTitle')
            : t('admin:users.moderation.unbanTitle')
        }
        size="sm"
        footer={
          <>
            <Button
              variant="outline"
              size="sm"
              disabled={isMutating}
              onClick={() => setModerationTarget(null)}
            >
              {t('admin:common.close')}
            </Button>
            {moderationTarget && (
              <Button
                variant={moderationTarget.action === 'block' ? 'danger' : 'primary'}
                size="sm"
                disabled={isMutating}
                onClick={() =>
                  executeModeration(moderationTarget.user.id, moderationTarget.action)
                }
              >
                {isMutating && (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                )}
                <span>
                  {isMutating
                    ? t('admin:users.moderation.processing')
                    : moderationTarget.action === 'block'
                      ? t('admin:users.moderation.confirmBlock')
                      : t('admin:users.moderation.confirmUnban')}
                </span>
              </Button>
            )}
          </>
        }
      >
        {moderationTarget && (
          <p className="text-xs leading-relaxed text-[var(--color-text-secondary)]">
            {moderationTarget.action === 'block'
              ? t('admin:users.moderation.blockConfirm', {
                  name: moderationTarget.user.name,
                  id: moderationTarget.user.id,
                })
              : t('admin:users.moderation.unbanConfirm', {
                  name: moderationTarget.user.name,
                  id: moderationTarget.user.id,
                })}
          </p>
        )}
      </Modal>

      {/* Direct User ID Moderation Modal (Live PATCH /auth/block/:id & /auth/unban/:id) */}
      <Modal
        isOpen={isDirectModalOpen}
        onClose={() => !isMutating && setIsDirectModalOpen(false)}
        title={t('admin:users.moderation.directTitle')}
        subtitle={t('admin:users.moderation.directSubtitle')}
        size="sm"
        footer={
          <>
            <Button
              variant="outline"
              size="sm"
              disabled={isMutating}
              onClick={() => setIsDirectModalOpen(false)}
            >
              {t('admin:common.close')}
            </Button>
            <Button
              variant="danger"
              size="sm"
              disabled={isMutating || !directUserId.trim()}
              onClick={() => executeModeration(directUserId.trim(), 'block')}
            >
              {t('admin:users.moderation.confirmBlock')}
            </Button>
            <Button
              variant="primary"
              size="sm"
              disabled={isMutating || !directUserId.trim()}
              onClick={() => executeModeration(directUserId.trim(), 'unban')}
            >
              {t('admin:users.moderation.confirmUnban')}
            </Button>
          </>
        }
      >
        <div className="space-y-2">
          <label
            htmlFor="direct-moderate-user-id"
            className="block text-xs font-semibold text-[var(--color-text-primary)]"
          >
            {t('admin:users.moderation.userIdLabel')}
          </label>
          <input
            id="direct-moderate-user-id"
            type="text"
            dir="ltr"
            value={directUserId}
            onChange={(e) => setDirectUserId(e.target.value)}
            placeholder={t('admin:users.moderation.userIdPlaceholder')}
            className="msw-input h-10 w-full px-3 text-xs font-mono"
          />
        </div>
      </Modal>

      <VerificationReviewModal
        request={reviewRequest}
        isApproving={approveVerificationMutation.isPending}
        isRejecting={rejectVerificationMutation.isPending}
        errorMessage={reviewError}
        onClose={() => {
          if (approveVerificationMutation.isPending || rejectVerificationMutation.isPending) return;
          setReviewRequest(null);
          setReviewError('');
        }}
        onApprove={handleApproveReview}
        onReject={handleRejectReview}
      />
    </div>
  );
}

export default UsersAssistantsPage;
