import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  DollarSign,
  Download,
  Loader2,
  Search,
  Wallet,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Badge from '../../../../components/ui/badge';
import Button from '../../../../components/ui/button';
import Card from '../../../../components/ui/card';
import EmptyState from '../../../../components/ui/empty-state';
import { ROUTES } from '../../../../constants/route-name';
import AdminKpiCard from '../../components/admin-kpi-card';
import AdminPagination from '../../components/admin-pagination';
import AdminStatusBadge from '../../components/admin-status-badge';
import { formatCents } from '../../../../i18n/formatters';
import {
  useAdminOperationsRequests,
  useAdminOverview,
} from '../../hooks/use-admin-dashboard';
import { mapAdminRequestRow } from '../../utils/admin-mappers';
import { useAdminHeader } from '../../layouts/admin-layout/admin-header-store';
import { downloadCsvFile } from '../../utils/export-csv';

const SERVICE_BADGE_COLORS = {
  teal: 'bg-[var(--color-primary-soft)] text-[var(--color-primary-text)]',
  info: 'bg-[var(--color-info-bg)] text-[var(--color-info)]',
  purple: 'bg-purple-500/10 text-purple-700 dark:text-purple-300',
  warning: 'bg-[var(--color-warning-bg)] text-[var(--color-warning)]',
  lime: 'bg-[var(--color-accent-soft)] text-[var(--color-accent-text)]',
};

const OVERVIEW_STATUS_TO_BACKEND = {
  matching: 'PENDING',
  inProgress: 'IN_PROGRESS',
  awaitingConfirmation: 'PENDING_CLIENT_REVIEW',
  completed: 'COMPLETED',
};

function buildSmoothPath(points) {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const cx = (p0.x + p1.x) / 2;
    d += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`;
  }
  return d;
}

export function OverviewPage() {
  const { t, i18n } = useTranslation(['admin', 'common']);
  const language = i18n.resolvedLanguage || i18n.language;
  const { setHeaderConfig } = useAdminHeader();

  const [timeframe, setTimeframe] = useState('30d');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const pageSize = 5;
  const days = timeframe === '7d' ? 7 : timeframe === '90d' ? 90 : 30;
  const overviewQuery = useAdminOverview(days);
  const requestsQuery = useAdminOperationsRequests({
    page: currentPage,
    limit: pageSize,
    status: statusFilter !== 'all' ? OVERVIEW_STATUS_TO_BACKEND[statusFilter] : undefined,
    search: search.trim() || undefined,
  });

  const overviewData = overviewQuery.data || {};
  const rawSeries = Array.isArray(overviewData.weeklyTrend)
    ? overviewData.weeklyTrend
    : Array.isArray(overviewData.series)
      ? overviewData.series
      : Array.isArray(overviewData.daily)
        ? overviewData.daily
        : [];

  const chartSeries = rawSeries.length > 0
    ? rawSeries.map((pt, idx) => ({
        label: pt.label || pt.date || (pt.week ? String(pt.week).slice(0, 10) : `W${idx + 1}`),
        inbound: Number(pt.inbound ?? pt.requests ?? pt.total ?? 0),
        completed: Number(pt.completed ?? 0),
      }))
    : [
        { label: '-', inbound: 0, completed: 0 },
        { label: '-', inbound: 0, completed: 0 },
      ];

  const filteredRequests = useMemo(
    () =>
      (requestsQuery.data?.items || []).map((item) =>
        mapAdminRequestRow(item, language, {
          customer: t('roles.CLIENT'),
          errand: t('common:taskFallbackTitle', { id: item.id }),
        })
      ),
    [requestsQuery.data, language, t]
  );

  const serverTotal = requestsQuery.data?.total ?? filteredRequests.length;
  const totalPages = requestsQuery.data?.totalPages || 1;
  const safePage = Math.min(currentPage, totalPages);
  const pagedRequests = filteredRequests;

  const totalRequestsCount = Number(overviewData.totalRequests ?? overviewData.requestsCount ?? 0);
  const completedRequestsCount = Number(
    overviewData.completedRequests ?? overviewData.completedTasks ?? overviewData.completedCount ?? 0
  );
  const completionRate =
    totalRequestsCount > 0 ? Math.round((completedRequestsCount / totalRequestsCount) * 100) : 0;

  const handleExport = useCallback(() => {
    downloadCsvFile(
      `meshwari-overview-${timeframe}.csv`,
      ['Request ID', 'Service', 'Customer', 'Location', 'Captain', 'Value ($)', 'Status'],
      filteredRequests.map((r) => [
        r.id,
        r.service,
        r.customer,
        r.location,
        r.captain || t('statuses.matching'),
        r.value,
        r.status,
      ])
    );
  }, [filteredRequests, timeframe, t]);

  useEffect(() => {
    setHeaderConfig({
      breadcrumb: t('overview.breadcrumb'),
      actions: (
        <>
          <Badge intent="success" size="sm" dot className="hidden md:inline-flex">
            {t('overview.systemHealthy')}
          </Badge>
          <select
            aria-label={t('overview.timeframes.30d')}
            value={timeframe}
            onChange={(e) => setTimeframe(e.target.value)}
            className="h-8 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 text-xs font-medium text-[var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-focus-ring)] cursor-pointer"
          >
            <option value="7d">{t('overview.timeframes.7d')}</option>
            <option value="30d">{t('overview.timeframes.30d')}</option>
            <option value="90d">{t('overview.timeframes.90d')}</option>
          </select>
          <Button variant="primary" size="xs" onClick={handleExport}>
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t('common.exportAnalytics')}</span>
          </Button>
        </>
      ),
    });
    return () => setHeaderConfig({ breadcrumb: '', actions: null });
  }, [handleExport, setHeaderConfig, timeframe, t]);

  // SVG chart geometry
  const chartW = 860;
  const chartH = 230;
  const padL = 44;
  const padR = 24;
  const padT = 18;
  const padB = 34;
  const innerW = chartW - padL - padR;
  const innerH = chartH - padT - padB;
  const maxVal = Math.max(10, ...chartSeries.map((pt) => Math.max(pt.inbound, pt.completed)));

  const inboundPoints = chartSeries.map((pt, i) => ({
    x: padL + (i / Math.max(1, chartSeries.length - 1)) * innerW,
    y: padT + innerH - (pt.inbound / maxVal) * innerH,
    ...pt,
  }));
  const completedPoints = chartSeries.map((pt, i) => ({
    x: padL + (i / Math.max(1, chartSeries.length - 1)) * innerW,
    y: padT + innerH - (pt.completed / maxVal) * innerH,
    ...pt,
  }));

  const inboundLine = buildSmoothPath(inboundPoints);
  const completedLine = buildSmoothPath(completedPoints);
  const inboundArea = `${inboundLine} L ${inboundPoints[inboundPoints.length - 1].x} ${
    padT + innerH
  } L ${inboundPoints[0].x} ${padT + innerH} Z`;
  const completedArea = `${completedLine} L ${completedPoints[completedPoints.length - 1].x} ${
    padT + innerH
  } L ${completedPoints[0].x} ${padT + innerH} Z`;

  return (
    <div className="space-y-6">
      {/* Page Title & Sync Pill */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl sm:text-[28px] font-bold tracking-[var(--tracking-heading)] text-[var(--color-text-primary)]">
            {t('overview.title')}
          </h1>
          <p className="mt-1 text-sm text-[var(--color-text-muted)]">
            {t('overview.subtitle')}
          </p>
        </div>

        <div className="inline-flex items-center gap-2 self-start rounded-full border border-[var(--color-divider)] bg-[var(--color-surface)] px-3.5 py-1.5 text-xs shadow-[var(--shadow-xs)]">
          <span className="text-[var(--color-text-muted)]">{t('overview.syncCycle')}</span>
          <span className="font-semibold text-[var(--color-primary-text)]">
            {t('overview.justUpdated')}
          </span>
          <span className="h-2 w-2 rounded-full bg-[var(--color-primary)]" aria-hidden="true" />
        </div>
      </div>

      {/* 4 KPI Cards (decorative corner wash disabled on Overview only) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdminKpiCard
          label={t('overview.kpis.totalRequests')}
          value={String(totalRequestsCount)}
          footer={t('overview.kpis.totalRequestsFoot')}
          icon={ClipboardList}
          tone="teal"
          showCornerWash={false}
          animateIndex={0}
          animateValue
        />
        <AdminKpiCard
          label={t('overview.kpis.completed')}
          value={String(completedRequestsCount)}
          footer={t('overview.kpis.completedFoot', { rate: completionRate })}
          icon={CheckCircle2}
          tone="lime"
          showCornerWash={false}
          animateIndex={1}
          animateValue
        />
        <AdminKpiCard
          label={t('overview.kpis.gmv')}
          value={formatCents(overviewData.grossBookingVolumeCents ?? overviewData.totalGmv ?? overviewData.gmv ?? 0)}
          footer={t('overview.kpis.gmvFoot')}
          icon={DollarSign}
          tone="info"
          showCornerWash={false}
          animateIndex={2}
          animateValue
        />
        <AdminKpiCard
          label={t('overview.kpis.netRevenue')}
          value={formatCents(overviewData.platformNetRevenueCents ?? overviewData.netRevenue ?? overviewData.platformRevenue ?? 0)}
          footer={t('overview.kpis.netRevenueFoot')}
          icon={Wallet}
          tone="purple"
          showCornerWash={false}
          animateIndex={3}
          animateValue
        />
      </div>

      {/* Demand & Fulfillment Trajectory Chart */}
      <Card variant="default" padding="lg">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-lg font-bold text-[var(--color-text-primary)]">
                {t('overview.chart.title')}
              </h2>
              <Badge intent="primary" size="sm">
                {t('overview.chart.badge')}
              </Badge>
            </div>
            <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
              {t('overview.chart.subtitle')}
            </p>
          </div>

          <div className="flex items-center gap-4 text-xs font-medium text-[var(--color-text-secondary)]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[var(--color-primary)]" />
              {t('overview.chart.inbound')}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[var(--color-accent)]" />
              {t('overview.chart.completed')}
            </span>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto" dir="ltr">
          <div className="relative min-w-[600px]">
            <svg
              viewBox={`0 0 ${chartW} ${chartH}`}
              className="h-auto w-full select-none"
              role="img"
              aria-label={t('overview.chart.title')}
            >
              <defs>
                <linearGradient id="mswInboundGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--color-primary)" stopOpacity="0.16" />
                  <stop offset="100%" stopColor="var(--color-primary)" stopOpacity="0.01" />
                </linearGradient>
                <linearGradient id="mswCompletedGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--color-accent)" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="var(--color-accent)" stopOpacity="0.01" />
                </linearGradient>
              </defs>

              {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
                const tick = Math.round(maxVal * ratio);
                const y = padT + innerH - (tick / maxVal) * innerH;
                return (
                  <g key={ratio}>
                    <line
                      x1={padL}
                      y1={y}
                      x2={chartW - padR}
                      y2={y}
                      stroke="var(--color-divider)"
                      strokeDasharray="3 4"
                    />
                    <text
                      x={padL - 10}
                      y={y + 4}
                      textAnchor="end"
                      fontSize="11"
                      fill="var(--color-text-subtle)"
                    >
                      {tick}
                    </text>
                  </g>
                );
              })}

              <g key={`areas-${timeframe}`} className="msw-chart-area-fade">
                <path d={inboundArea} fill="url(#mswInboundGrad)" />
                <path d={completedArea} fill="url(#mswCompletedGrad)" />
              </g>
              <g key={`lines-${timeframe}`} className="msw-chart-line-draw">
                <path
                  d={inboundLine}
                  fill="none"
                  stroke="var(--color-primary)"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <path
                  d={completedLine}
                  fill="none"
                  stroke="var(--color-accent)"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </g>

              {inboundPoints.map((pt, i) => {
                const cPt = completedPoints[i];
                const isLast = i === inboundPoints.length - 1;
                const isHovered = hoveredIdx === i;
                return (
                  <g
                    key={`${pt.label || 'pt'}-${i}`}
                    onMouseEnter={() => setHoveredIdx(i)}
                    onMouseLeave={() => setHoveredIdx(null)}
                    className="cursor-pointer"
                  >
                    <rect
                      x={pt.x - 24}
                      y={padT}
                      width="48"
                      height={innerH}
                      fill="transparent"
                    />
                    {isHovered && (
                      <line
                        x1={pt.x}
                        y1={padT}
                        x2={pt.x}
                        y2={padT + innerH}
                        stroke="var(--color-border)"
                        strokeDasharray="3 3"
                      />
                    )}
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isLast || isHovered ? 5 : 3.5}
                      fill="var(--color-surface)"
                      stroke="var(--color-primary)"
                      strokeWidth="2.5"
                      className="transition-[r,stroke-width] duration-150 ease-out"
                    />
                    <circle
                      cx={cPt.x}
                      cy={cPt.y}
                      r={isLast || isHovered ? 4.5 : 3}
                      fill="var(--color-surface)"
                      stroke="var(--color-accent)"
                      strokeWidth="2"
                      className="transition-[r,stroke-width] duration-150 ease-out"
                    />
                    <text
                      x={pt.x}
                      y={chartH - 8}
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight={isLast ? '700' : '500'}
                      fill={isLast ? 'var(--color-primary-text)' : 'var(--color-text-muted)'}
                    >
                      {pt.label}
                    </text>
                  </g>
                );
              })}
            </svg>

            {hoveredIdx !== null && inboundPoints[hoveredIdx] && (
              <div
                className="msw-tooltip-enter pointer-events-none absolute top-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-elevated)] px-3 py-2 text-xs shadow-[var(--shadow-md)]"
                style={{
                  left: `${Math.min(78, Math.max(8, (hoveredIdx / (inboundPoints.length - 1)) * 82))}%`,
                }}
              >
                <p className="font-bold text-[var(--color-text-primary)]">
                  {inboundPoints[hoveredIdx].label}
                </p>
                <p className="text-[var(--color-primary-text)] msw-num">
                  {t('overview.chart.inbound')}: {inboundPoints[hoveredIdx].inbound}
                </p>
                <p className="text-[var(--color-accent-text)] msw-num">
                  {t('overview.chart.completed')}: {inboundPoints[hoveredIdx].completed}
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-2 border-t border-[var(--color-divider)] pt-3.5 text-xs sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-[var(--color-text-muted)]">
            <span className="h-2 w-2 shrink-0 rounded-full bg-[var(--color-primary)]" />
            <span>{t('overview.chart.peakNote')}</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="font-mono text-[11px] font-semibold text-[var(--color-primary-text)]">
              {t('overview.chart.latency', { days })}
            </span>
            <Link
              to={ROUTES.ADMIN_FINANCE_QUALITY}
              className="inline-flex items-center gap-1 font-semibold text-[var(--color-primary-text)] hover:underline"
            >
              <span>{t('overview.chart.fullReport')}</span>
              <ChevronRight className="h-3.5 w-3.5 msw-rtl-flip" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </Card>

      {/* Recent Operations & Dispatches Ledger */}
      <Card variant="default" padding="none" className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-[var(--color-divider)] p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary-text)]">
              <ClipboardList className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-display text-base sm:text-lg font-bold text-[var(--color-text-primary)]">
                {t('overview.ledger.title')}
              </h2>
              <p className="text-xs text-[var(--color-text-muted)]">
                {t('overview.ledger.subtitle')}
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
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
                placeholder={t('overview.ledger.searchPlaceholder')}
                className="msw-input h-9 w-full sm:w-60 ps-9 pe-3 text-xs"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              aria-label={t('overview.ledger.allStatuses')}
              className="msw-input h-9 px-3 text-xs cursor-pointer"
            >
              <option value="all">{t('overview.ledger.allStatuses')}</option>
              <option value="inProgress">{t('statuses.inProgress')}</option>
              <option value="matching">{t('statuses.matching')}</option>
              <option value="completed">{t('statuses.completed')}</option>
              <option value="awaitingConfirmation">{t('statuses.awaitingConfirmation')}</option>
            </select>
          </div>
        </div>

        {pagedRequests.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={ClipboardList}
              title={t('overview.ledger.empty')}
              action={
                <Button
                  variant="outline"
                  size="xs"
                  onClick={() => {
                    setSearch('');
                    setStatusFilter('all');
                  }}
                >
                  {t('common.clearFilters')}
                </Button>
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto msw-table-enter">
            <table className="w-full min-w-[760px] text-start text-xs">
              <thead>
                <tr className="border-b border-[var(--color-divider)] bg-[var(--color-background-secondary)] text-[11px] font-bold uppercase tracking-wider text-[var(--color-text-muted)]">
                  <th className="px-4 py-3 text-start">{t('overview.ledger.columns.requestId')}</th>
                  <th className="px-4 py-3 text-start">{t('overview.ledger.columns.service')}</th>
                  <th className="px-4 py-3 text-start">{t('overview.ledger.columns.customer')}</th>
                  <th className="px-4 py-3 text-start">{t('overview.ledger.columns.captain')}</th>
                  <th className="px-4 py-3 text-start">{t('overview.ledger.columns.value')}</th>
                  <th className="px-4 py-3 text-start">{t('overview.ledger.columns.status')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-divider)]">
                {pagedRequests.map((row) => (
                  <tr
                    key={row.id}
                    className="transition-colors hover:bg-[var(--color-hover-bg)]"
                  >
                    <td className="px-4 py-3.5 font-mono font-semibold text-[var(--color-text-primary)]">
                      <span className="inline-flex items-center gap-2">
                        <span
                          aria-hidden="true"
                          className={`h-2 w-2 rounded-full ${
                            row.status === 'matching'
                              ? 'bg-[var(--color-info)]'
                              : row.status === 'awaitingConfirmation'
                                ? 'bg-[var(--color-warning)]'
                                : row.status === 'completed'
                                  ? 'bg-[var(--color-text-subtle)]'
                                  : 'bg-[var(--color-primary)]'
                          }`}
                        />
                        {row.id}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[10px] font-bold ${
                            SERVICE_BADGE_COLORS[row.serviceColor] || SERVICE_BADGE_COLORS.teal
                          }`}
                        >
                          {row.serviceCode}
                        </span>
                        <div>
                          <p className="font-semibold text-[var(--color-text-primary)]">
                            {row.service}
                          </p>
                          <p className="text-[11px] text-[var(--color-text-muted)]">
                            {row.serviceDetail}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-[var(--color-text-primary)]">
                        {row.customer}
                      </p>
                      <p className="text-[11px] text-[var(--color-text-muted)]">{row.location}</p>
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
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-info-border)] bg-[var(--color-info-bg)] px-2.5 py-1 text-[11px] font-semibold text-[var(--color-info)]">
                          <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                          {t('statuses.matching')}...
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 font-mono font-semibold text-[var(--color-text-primary)]">
                      $ {row.value.toLocaleString()}
                    </td>
                    <td className="px-4 py-3.5">
                      <AdminStatusBadge
                        statusKey={row.status === 'completed' ? 'delivered' : row.status}
                        customLabel={
                          row.status === 'matching'
                            ? `${t('statuses.matching')} (${row.matchingEta || t('overview.matchingEtaDefault')})`
                            : row.status === 'awaitingConfirmation'
                              ? t('statuses.awaitingDropoff')
                              : undefined
                        }
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex flex-col gap-3 border-t border-[var(--color-divider)] px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--color-text-muted)]">
            <span>
              {t('overview.ledger.footerSummary', {
                shown: pagedRequests.length,
                total: serverTotal,
              })}
            </span>
            <Badge intent="success" size="sm" dot>
              {t('overview.ledger.sla')}
            </Badge>
          </div>
          <AdminPagination
            currentPage={safePage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            variant="text"
          />
        </div>
      </Card>
    </div>
  );
}

export default OverviewPage;
