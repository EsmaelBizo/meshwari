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
