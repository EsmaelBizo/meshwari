import { useTranslation } from 'react-i18next';
import { SETTLEMENT_STATUS } from '../data/earnings-settlements-data';

const STATUS_CONFIG = {
  [SETTLEMENT_STATUS.PAID]: {
    labelKey: 'earningsSettlements.status.paid',
    classes:
      'bg-[var(--color-settlement-paid-bg)] text-[var(--color-settlement-paid-text)]',
  },
  [SETTLEMENT_STATUS.PENDING]: {
    labelKey: 'earningsSettlements.status.pending',
    classes:
      'bg-[var(--color-settlement-pending-bg)] text-[var(--color-settlement-pending-text)]',
  },
};

/**
 * Clean settlement status pill matching the Figma Settlement history table.
 */
export function SettlementStatusBadge({ status, className = '' }) {
  const { t } = useTranslation(['dashboard', 'common']);
  const config =
    STATUS_CONFIG[status] || STATUS_CONFIG[SETTLEMENT_STATUS.PENDING];

  return (
    <span
      className={`inline-flex items-center justify-center rounded-full px-3 py-1 text-xs font-semibold leading-none whitespace-nowrap ${config.classes} ${className}`}
    >
      {t(config.labelKey)}
    </span>
  );
}

export default SettlementStatusBadge;
