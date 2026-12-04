import { SETTLEMENT_STATUS } from '../data/earnings-settlements-data';

function escapeCsvCell(value) {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Generates and downloads a client-side CSV statement from local settlement data.
 * Purely frontend-only; no backend request is made.
 */
export function exportSettlementsToCsv(settlements = [], t) {
  const tr = (key, fallback) => (typeof t === 'function' ? t(key, { defaultValue: fallback }) : fallback);

  const headers = [
    tr('earningsSettlements.csv.headers.settlementId', 'Settlement ID'),
    tr('earningsSettlements.csv.headers.date', 'Date'),
    tr('earningsSettlements.csv.headers.completedTasks', 'Completed Tasks'),
    tr('earningsSettlements.csv.headers.taskPayments', 'Task Payments (USD)'),
    tr('earningsSettlements.csv.headers.approvedExpenses', 'Approved Expenses (USD)'),
    tr('earningsSettlements.csv.headers.adjustments', 'Adjustments (USD)'),
    tr('earningsSettlements.csv.headers.netAmount', 'Net Amount (USD)'),
    tr('earningsSettlements.csv.headers.status', 'Status'),
    tr('earningsSettlements.csv.headers.payoutReference', 'Payout Reference'),
  ];

  const rows = settlements.map((item) => [
    item.id,
    item.isoDate,
    item.completedTasksCount,
    item.taskPayments.toFixed(2),
    item.approvedExpenses.toFixed(2),
    item.adjustments.toFixed(2),
    item.amount.toFixed(2),
    item.status === SETTLEMENT_STATUS.PAID
      ? tr('earningsSettlements.status.paid', 'Paid')
      : tr('earningsSettlements.status.pending', 'Pending'),
    item.payoutReference,
  ]);

  const csvLines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
  ];

  const csvContent = '\uFEFF' + csvLines.join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', 'meshwari-earnings-statement-sample.csv');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  return rows.length;
}
