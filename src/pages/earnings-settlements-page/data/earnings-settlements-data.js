import { formatCurrency as i18nFormatCurrency } from '../../../i18n/formatters';

/**
 * Local mock data and formatting utilities for the Assistant Earnings & Settlements interface.
 *
 * Matches the Settlement History Figma specification (KPI cards, 3 settlement history rows,
 * and default "How your earnings add up" breakdown) while keeping row-level inspection
 * interactive until backend settlement endpoints are integrated.
 */

export const SETTLEMENT_STATUS = {
  PAID: 'paid',
  PENDING: 'pending',
};

export const PAYOUT_ACCOUNT = {
  accountHolder: 'Sara M.',
  bankName: 'Local Bank Transfer',
  maskedAccount: '• • • • 4821',
  payoutCadence: 'Bi-weekly settlement batches (1st and 15th of each month)',
  nextPayoutDate: 'Dec 1',
  nextPayoutIsoDate: '2025-12-01',
  currency: 'USD',
};

/**
 * Top KPI summary metrics matching the Figma design.
 */
export const EARNINGS_KPI_SUMMARY = {
  recordedEarnings: 1480.0,
  pendingSettlement: 135.0,
  paidOut: 1345.0,
  totalTasks: 15,
};

/**
 * Default "How your earnings add up" breakdown matching the Figma design.
 * ($720.00 + $48.00 - $11.00 = $757.00)
 */
export const DEFAULT_EARNINGS_BREAKDOWN = {
  taskPayments: 720.0,
  approvedExpenses: 48.0,
  adjustments: -11.0,
  total: 757.0,
};

/**
 * Sample settlement history rows matching the Figma design.
 */
export const MOCK_SETTLEMENTS = [
  {
    id: 'SET-1048',
    dateLabel: 'Oct 24',
    isoDate: '2025-10-24',
    scheduledPayoutLabel: 'Paid Oct 24',
    completedTasksCount: 3,
    status: SETTLEMENT_STATUS.PAID,
    taskPayments: 156.5,
    approvedExpenses: 12.0,
    adjustments: 0.0,
    amount: 168.5,
    payoutReference: 'Bank •••• 4821',
    tasks: [
      { id: 'TSK-4790', title: 'Grocery & household essentials run', fee: 62.5, expense: 6.0 },
      { id: 'TSK-4784', title: 'Express parcel collection', fee: 48.0, expense: 3.0 },
      { id: 'TSK-4779', title: 'Clinic queue & paperwork assistance', fee: 46.0, expense: 3.0 },
    ],
    adjustmentNote: null,
  },
  {
    id: 'SET-1042',
    dateLabel: 'Oct 17',
    isoDate: '2025-10-17',
    scheduledPayoutLabel: 'Paid Oct 17',
    completedTasksCount: 2,
    status: SETTLEMENT_STATUS.PAID,
    taskPayments: 114.0,
    approvedExpenses: 10.0,
    adjustments: 0.0,
    amount: 124.0,
    payoutReference: 'Bank •••• 4821',
    tasks: [
      { id: 'TSK-4745', title: 'Airport luggage pickup & handoff', fee: 64.0, expense: 6.0 },
      { id: 'TSK-4738', title: 'Office supplies & printing errand', fee: 50.0, expense: 4.0 },
    ],
    adjustmentNote: null,
  },
  {
    id: 'SET-1051',
    dateLabel: 'Oct 28',
    isoDate: '2025-10-28',
    scheduledPayoutLabel: 'Scheduled Dec 1',
    completedTasksCount: 2,
    status: SETTLEMENT_STATUS.PENDING,
    taskPayments: 65.0,
    approvedExpenses: 12.0,
    adjustments: -5.0,
    amount: 72.0,
    payoutReference: 'Pending next batch',
    tasks: [
      { id: 'TSK-4821', title: 'Document drop-off — Municipal Office', fee: 38.0, expense: 7.0 },
      { id: 'TSK-4816', title: 'Pharmacy pickup & home delivery', fee: 27.0, expense: 5.0 },
    ],
    adjustmentNote: 'Platform fee reconciliation (-$5.00)',
  },
];

/**
 * Formats a numeric amount in USD via centralized src/i18n/formatters.js
 * with consistent sign placement (e.g., -$11.00).
 */
export function formatCurrency(value, { showPositiveSign = false, language } = {}) {
  const numeric = Number(value) || 0;
  const formatted = i18nFormatCurrency(numeric, { language, currency: 'USD' });

  if (showPositiveSign && numeric > 0) {
    return `+${formatted}`;
  }
  return formatted;
}

/**
 * Aggregates summary metrics from the list of settlements.
 */
export function computeEarningsSummary(settlements = []) {
  return settlements.reduce(
    (acc, item) => {
      acc.recordedEarnings += item.amount;
      acc.taskPayments += item.taskPayments;
      acc.approvedExpenses += item.approvedExpenses;
      acc.adjustments += item.adjustments;
      acc.totalTasks += item.completedTasksCount;

      if (item.status === SETTLEMENT_STATUS.PENDING) {
        acc.pendingSettlement += item.amount;
        acc.pendingCount += 1;
      } else if (item.status === SETTLEMENT_STATUS.PAID) {
        acc.paidOut += item.amount;
        acc.paidCount += 1;
      }

      return acc;
    },
    {
      recordedEarnings: 0,
      pendingSettlement: 0,
      paidOut: 0,
      taskPayments: 0,
      approvedExpenses: 0,
      adjustments: 0,
      totalTasks: 0,
      pendingCount: 0,
      paidCount: 0,
    }
  );
}
