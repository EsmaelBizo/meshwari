import { useTranslation } from 'react-i18next';
import { formatDate } from '../../../../../i18n/formatters';
import SettlementStatusBadge from '../../../components/settlement-status-badge';
import { formatCurrency } from '../../../data/earnings-settlements-data';

export function SettlementRow({ settlement, isSelected, onSelect }) {
  const { i18n } = useTranslation(['dashboard', 'common']);
  const language = i18n.resolvedLanguage || i18n.language;

  const formattedDate = settlement.isoDate
    ? formatDate(settlement.isoDate, {
        language,
        month: 'short',
        day: 'numeric',
      })
    : settlement.date || '—';

  return (
    <tr
      onClick={() => onSelect(settlement.id)}
      className={`group cursor-pointer border-b border-[var(--color-divider)]/80 transition-colors last:border-b-0 ${
        isSelected
          ? 'bg-[var(--color-primary-soft)]/70'
          : 'bg-[var(--color-surface)] hover:bg-[var(--color-background-secondary)]/60'
      }`}
    >
      <td className="py-4 ps-5 pe-4">
        <button
          type="button"
          aria-pressed={isSelected}
          onClick={(event) => {
            event.stopPropagation();
            onSelect(settlement.id);
          }}
          dir="ltr"
          className="cursor-pointer rounded text-start text-xs font-semibold text-[var(--color-text-primary)] hover:text-[var(--color-primary-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] focus-visible:ring-offset-2 sm:text-[13px] msw-ltr-isolate"
        >
          {settlement.id}
        </button>
      </td>

      <td className="px-4 py-4 text-xs text-[var(--color-text-muted)] whitespace-nowrap sm:text-[13px]">
        {formattedDate}
      </td>

      <td className="px-4 py-4 text-xs font-semibold text-[var(--color-text-primary)] tabular-nums whitespace-nowrap sm:text-[13px]">
        <span dir="ltr" className="msw-ltr-isolate">
          {formatCurrency(settlement.amount, { language })}
        </span>
      </td>

      <td className="py-4 ps-4 pe-5 whitespace-nowrap">
        <SettlementStatusBadge status={settlement.status} />
      </td>
    </tr>
  );
}

export default SettlementRow;
