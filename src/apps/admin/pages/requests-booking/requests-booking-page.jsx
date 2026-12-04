import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ClipboardList,
  Download,
  Search,
  UserPlus,
  Zap,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Badge from '../../../../components/ui/badge';
import Button from '../../../../components/ui/button';
import Card from '../../../../components/ui/card';
import EmptyState from '../../../../components/ui/empty-state';
import Modal from '../../../../components/ui/modal';
import AdminKpiCard from '../../components/admin-kpi-card';
import AdminOperationsSwitcher from '../../components/admin-operations-switcher';
import AdminPagination from '../../components/admin-pagination';
import AdminStatusBadge from '../../components/admin-status-badge';
import { useActiveCategories } from '../../../../hooks/categories/use-categories';
import {
  useAdminOperationsRequests,
  useAdminOperationsSummary,
} from '../../hooks/use-admin-dashboard';
import { mapAdminRequestRow } from '../../utils/admin-mappers';
import { useAdminHeader } from '../../layouts/admin-layout/admin-header-store';
import { downloadCsvFile } from '../../utils/export-csv';

const UI_STATUS_TO_BACKEND = {
  matching: 'PENDING',
  awaitingAssignment: 'PENDING',
  scheduled: 'ACCEPTED',
  inProgress: 'IN_PROGRESS',
  awaitingConfirmation: 'PENDING_CLIENT_REVIEW',
  completed: 'COMPLETED',
  cancelled: 'CANCELLED',
};

export function RequestsBookingPage() {
  const { t, i18n } = useTranslation(['admin', 'common']);
  const language = i18n.resolvedLanguage || i18n.language;
  const { setHeaderConfig } = useAdminHeader();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [serviceFilter, setServiceFilter] = useState('all');
  const [areaFilter, setAreaFilter] = useState('all');
  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const [currentPage, setCurrentPage] = useState(1);
  const [activeRequest, setActiveRequest] = useState(null);

  const pageSize = 7;
  const summaryQuery = useAdminOperationsSummary(30);
  const categoriesQuery = useActiveCategories();
  const requestsQuery = useAdminOperationsRequests({
    page: currentPage,
    limit: pageSize,
    status: statusFilter !== 'all' ? UI_STATUS_TO_BACKEND[statusFilter] : undefined,
    categoryId: serviceFilter !== 'all' ? Number(serviceFilter) : undefined,
    area: areaFilter !== 'all' ? areaFilter : undefined,
    search: search.trim() || undefined,
  });

  const allMappedRequests = useMemo(
    () =>
      (requestsQuery.data?.items || []).map((item) =>
        mapAdminRequestRow(item, language, {
          customer: t('roles.CLIENT'),
          errand: t('common:taskFallbackTitle', { id: item.id }),
        })
      ),
    [requestsQuery.data, language, t]
  );

  const categoryOptions = useMemo(
    () => (categoriesQuery.data || []).map((c) => ({ id: String(c.id), name: c.name })),
    [categoriesQuery.data]
  );
  const uniqueAreas = useMemo(
    () => Array.from(new Set(allMappedRequests.map((r) => r.area).filter(Boolean))),
    [allMappedRequests]
  );

  const filteredRequests = allMappedRequests;
  const serverTotal = requestsQuery.data?.total ?? filteredRequests.length;
  const totalPages = requestsQuery.data?.totalPages || 1;
  const safePage = Math.min(currentPage, totalPages);
  const paged = filteredRequests;
  const opsSummary = summaryQuery.data || {};

  const handleExport = useCallback(() => {
    downloadCsvFile(
      'meshwari-requests-bookings.csv',
      ['Request ID', 'Customer', 'Location', 'Service', 'Assistant', 'Value (USD)', 'Status'],
      filteredRequests.map((r) => [
        r.id,
        r.customer,
        r.location,
        r.service,
        r.captain || t('requests.queue.notAssigned'),
        r.value.toFixed(2),
        r.status,
      ])
    );
  }, [filteredRequests, t]);

  useEffect(() => {
    setHeaderConfig({
      breadcrumb: t('operations.breadcrumb'),
      actions: (
        <Button variant="primary" size="xs" onClick={handleExport}>
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t('common.exportCsv')}</span>
        </Button>
      ),
    });
    return () => setHeaderConfig({ breadcrumb: '', actions: null });
  }, [handleExport, setHeaderConfig, t]);

  const toggleAllVisible = () => {
    const visibleIds = paged.map((r) => r.id);
    const allSelected = visibleIds.every((id) => selectedIds.has(id));
    setSelectedIds((prev) => {
      const next = new Set(prev);
      visibleIds.forEach((id) => (allSelected ? next.delete(id) : next.add(id)));
      return next;
    });
  };

  const toggleOne = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const fromIdx = serverTotal === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const toIdx = serverTotal === 0 ? 0 : Math.min(fromIdx + paged.length - 1, serverTotal);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-[28px] font-bold tracking-[var(--tracking-heading)] text-[var(--color-text-primary)]">
          {t('operations.title')}
        </h1>
        <p className="mt-1 text-sm text-[var(--color-text-muted)]">
          {t('operations.subtitle')}
        </p>
      </div>

      <AdminOperationsSwitcher activeTab="requests" />

      {/* Section Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-lg font-bold text-[var(--color-text-primary)]">
            {t('requests.sectionTitle')}
          </h2>
          <p className="text-xs text-[var(--color-text-muted)]">
            {t('requests.sectionSubtitle')}
          </p>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdminKpiCard
          layout="operations"
          label={t('requests.kpis.all')}
          value={String(opsSummary.totalRequests ?? 0)}
          footer={t('requests.kpis.allFoot')}
          footerDot
          icon={ClipboardList}
          tone="teal"
          animateIndex={0}
        />
        <AdminKpiCard
          layout="operations"
          label={t('requests.kpis.awaiting')}
          value={String(opsSummary.awaitingAssignment ?? 0)}
          footer={t('requests.kpis.awaitingFoot')}
          footerDot
          icon={UserPlus}
          tone="warning"
          animateIndex={1}
        />
        <AdminKpiCard
          layout="operations"
          label={t('requests.kpis.inProgress')}
          value={String(opsSummary.inProgress ?? 0)}
          footer={t('requests.kpis.inProgressFoot')}
          footerDot
          icon={Zap}
          tone="info"
          animateIndex={2}
        />
        <AdminKpiCard
          layout="operations"
          label={t('requests.kpis.completed')}
          value={String(opsSummary.completed ?? 0)}
          footer={t('requests.kpis.completedFoot')}
          footerDot
          icon={CheckCircle2}
          tone="lime"
          animateIndex={3}
        />
      </div>

      {/* Request Work Queue */}
      <Card variant="default" padding="none" className="overflow-hidden">
        <div className="space-y-4 border-b border-[var(--color-divider)] p-4 sm:p-5">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-[var(--color-text-subtle)]">
                {t('requests.queue.eyebrow')}
              </p>
              <h3 className="mt-0.5 font-display text-base sm:text-lg font-bold text-[var(--color-text-primary)]">
                {t('requests.queue.title')}
              </h3>
              <p className="text-xs text-[var(--color-text-muted)]">
                {t('requests.queue.subtitle')}
              </p>
            </div>
            <Badge intent="success" size="sm" dot>
              {serverTotal} {t('common.results')}
            </Badge>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            <div className="relative">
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
                placeholder={t('requests.queue.searchPlaceholder')}
                className="msw-input h-9 w-full ps-9 pe-3 text-xs"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              aria-label={t('requests.queue.allStatuses')}
              className="msw-input h-9 px-3 text-xs cursor-pointer"
            >
              <option value="all">{t('requests.queue.allStatuses')}</option>
              <option value="inProgress">{t('statuses.inProgress')}</option>
              <option value="matching">{t('statuses.matching')}</option>
              <option value="completed">{t('statuses.completed')}</option>
              <option value="awaitingConfirmation">{t('statuses.awaitingConfirmation')}</option>
              <option value="cancelled">{t('statuses.cancelled')}</option>
              <option value="scheduled">{t('statuses.scheduled')}</option>
            </select>

            <select
              value={serviceFilter}
              onChange={(e) => {
                setServiceFilter(e.target.value);
                setCurrentPage(1);
              }}
              aria-label={t('requests.queue.allServices')}
              className="msw-input h-9 px-3 text-xs cursor-pointer"
            >
              <option value="all">{t('requests.queue.allServices')}</option>
              {categoryOptions.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>

            <select
              value={areaFilter}
              onChange={(e) => {
                setAreaFilter(e.target.value);
                setCurrentPage(1);
              }}
              aria-label={t('requests.queue.allAreas')}
              className="msw-input h-9 px-3 text-xs cursor-pointer"
            >
              <option value="all">{t('requests.queue.allAreas')}</option>
              {uniqueAreas.map((area) => (
                <option key={area} value={area}>
                  {area}
                </option>
              ))}
            </select>
          </div>
        </div>

        {paged.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={ClipboardList}
              title={t('requests.queue.empty')}
              action={
                <Button
                  variant="outline"
                  size="xs"
                  onClick={() => {
                    setSearch('');
                    setStatusFilter('all');
                    setServiceFilter('all');
                    setAreaFilter('all');
                  }}
                >
                  {t('common.clearFilters')}
                </Button>
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto msw-table-enter">
            <table className="w-full min-w-[820px] text-start text-xs">
              <thead>
                <tr className="border-b border-[var(--color-divider)] bg-[var(--color-background-secondary)] text-[11px] font-bold uppercase tracking-wider text-[var(--color-text-muted)]">
                  <th className="w-10 px-4 py-3 text-start">
                    <input
                      type="checkbox"
                      aria-label={t('common.selectAllVisible')}
                      checked={paged.length > 0 && paged.every((r) => selectedIds.has(r.id))}
                      onChange={toggleAllVisible}
                      className="h-3.5 w-3.5 rounded border-[var(--color-border)] accent-[var(--color-primary)] cursor-pointer"
                    />
                  </th>
                  <th className="px-4 py-3 text-start">{t('requests.queue.columns.requestId')}</th>
                  <th className="px-4 py-3 text-start">{t('requests.queue.columns.customer')}</th>
                  <th className="px-4 py-3 text-start">{t('requests.queue.columns.service')}</th>
                  <th className="px-4 py-3 text-start">{t('requests.queue.columns.assistant')}</th>
                  <th className="px-4 py-3 text-start">{t('requests.queue.columns.value')}</th>
                  <th className="px-4 py-3 text-start">{t('requests.queue.columns.status')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-divider)]">
                {paged.map((row) => (
                  <tr
                    key={row.id}
                    onClick={() => setActiveRequest(row)}
                    className="cursor-pointer transition-colors hover:bg-[var(--color-hover-bg)]"
                  >
                    <td className="px-4 py-3.5" onClick={(e) => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        checked={selectedIds.has(row.id)}
                        onChange={() => toggleOne(row.id)}
                        aria-label={`Select ${row.id}`}
                        className="h-3.5 w-3.5 rounded border-[var(--color-border)] accent-[var(--color-primary)] cursor-pointer"
                      />
                    </td>
                    <td className="px-4 py-3.5 font-mono font-semibold text-[var(--color-text-primary)]">
                      <span className="inline-flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-[var(--color-primary)]" />
                        {row.id}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--color-primary-soft)] text-[10px] font-bold text-[var(--color-primary-text)]">
                          {row.customerInitials}
                        </span>
                        <div>
                          <p className="font-semibold text-[var(--color-text-primary)]">
                            {row.customer}
                          </p>
                          <p className="text-[11px] text-[var(--color-text-muted)]">
                            {row.location}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="inline-flex items-center gap-2 font-medium text-[var(--color-text-primary)]">
                        <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[var(--color-surface-muted)] text-[10px] font-bold text-[var(--color-text-secondary)]">
                          {row.serviceCode}
                        </span>
                        {row.service}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      {row.captain ? (
                        <span className="inline-flex items-center gap-2 font-medium text-[var(--color-text-primary)]">
                          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--color-primary-soft)] text-[10px] font-bold text-[var(--color-primary-text)]">
                            {row.captainInitials}
                          </span>
                          {row.captain}
                        </span>
                      ) : (
                        <span className="text-[var(--color-text-subtle)]">
                          — {t('requests.queue.notAssigned')}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 font-mono font-semibold text-[var(--color-text-primary)]">
                      ${row.value.toFixed(2)}
                    </td>
                    <td className="px-4 py-3.5">
                      <AdminStatusBadge statusKey={row.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex flex-col gap-3 border-t border-[var(--color-divider)] px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <p className="text-xs text-[var(--color-text-muted)]">
            {t('requests.queue.footerPrefix', {
              from: fromIdx,
              to: toIdx,
              total: serverTotal,
            })}
          </p>
          <AdminPagination
            currentPage={safePage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        </div>
      </Card>

      {/* Read-only Request Details Modal (no fake booking actions) */}
      <Modal
        isOpen={Boolean(activeRequest)}
        onClose={() => setActiveRequest(null)}
        title={
          activeRequest ? t('requests.detail.title', { id: activeRequest.id }) : ''
        }
        subtitle={t('requests.detail.subtitle')}
        size="md"
        footer={
          <Button variant="primary" size="sm" onClick={() => setActiveRequest(null)}>
            {t('common.close')}
          </Button>
        }
      >
        {activeRequest && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl bg-[var(--color-background-secondary)] p-3">
                <p className="text-[11px] text-[var(--color-text-muted)]">
                  {t('requests.detail.customer')}
                </p>
                <p className="mt-0.5 font-semibold text-[var(--color-text-primary)]">
                  {activeRequest.customer}
                </p>
              </div>
              <div className="rounded-xl bg-[var(--color-background-secondary)] p-3">
                <p className="text-[11px] text-[var(--color-text-muted)]">
                  {t('requests.detail.area')}
                </p>
                <p className="mt-0.5 font-semibold text-[var(--color-text-primary)]">
                  {activeRequest.location}
                </p>
              </div>
              <div className="rounded-xl bg-[var(--color-background-secondary)] p-3">
                <p className="text-[11px] text-[var(--color-text-muted)]">
                  {t('requests.detail.service')}
                </p>
                <p className="mt-0.5 font-semibold text-[var(--color-text-primary)]">
                  {activeRequest.service} · {activeRequest.serviceDetail}
                </p>
              </div>
              <div className="rounded-xl bg-[var(--color-background-secondary)] p-3">
                <p className="text-[11px] text-[var(--color-text-muted)]">
                  {t('requests.detail.assistant')}
                </p>
                <p className="mt-0.5 font-semibold text-[var(--color-text-primary)]">
                  {activeRequest.captain || t('requests.queue.notAssigned')}
                </p>
              </div>
              <div className="rounded-xl bg-[var(--color-background-secondary)] p-3">
                <p className="text-[11px] text-[var(--color-text-muted)]">
                  {t('requests.detail.value')}
                </p>
                <p className="mt-0.5 font-mono font-semibold text-[var(--color-text-primary)]">
                  ${activeRequest.value.toFixed(2)}
                </p>
              </div>
              <div className="rounded-xl bg-[var(--color-background-secondary)] p-3">
                <p className="text-[11px] text-[var(--color-text-muted)]">
                  {t('requests.detail.status')}
                </p>
                <div className="mt-1">
                  <AdminStatusBadge statusKey={activeRequest.status} />
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-[var(--color-divider)] p-3">
              <p className="text-[11px] font-semibold text-[var(--color-text-muted)]">
                {t('requests.detail.notes')}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--color-text-primary)]">
                {activeRequest.notes}
              </p>
            </div>

            <div className="rounded-xl border border-[var(--color-info-border)] bg-[var(--color-info-bg)] px-3.5 py-2.5 text-[11px] text-[var(--color-info)]">
              {t('requests.detail.pendingApiNotice')}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

export default RequestsBookingPage;
