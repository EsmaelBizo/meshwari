import { formatCurrency } from '../../../i18n/formatters';

/**
 * Localized client-side receipt download helpers for PaymentCompletePage.
 */
export function buildReceiptText(receipt, { t, language } = {}) {
  if (!receipt) return '';

  const translate = typeof t === 'function' ? t : (key) => key;
  const currency = receipt.currency || 'USD';

  const statusText = receipt.statusKey
    ? translate(receipt.statusKey)
    : receipt.status || translate('common:status.paid');

  const serviceName = receipt.serviceNameKey
    ? translate(receipt.serviceNameKey)
    : receipt.serviceName || '—';

  const paymentDate = receipt.paymentDateKey
    ? translate(receipt.paymentDateKey)
    : receipt.paymentDate || '—';

  const previewNote = receipt.previewNoteKey
    ? translate(receipt.previewNoteKey)
    : receipt.previewNote;

  const lines = [
    translate('dashboard:paymentComplete.receipt.txt.header'),
    '========================================',
    `${translate('dashboard:paymentComplete.receipt.txt.receiptNumber')}:     ${receipt.receiptNumber}`,
    `${translate('dashboard:paymentComplete.receipt.txt.status')}:             ${statusText}`,
    `${translate('dashboard:paymentComplete.receipt.txt.bookingReference')}:  ${receipt.bookingReference}`,
    `${translate('dashboard:paymentComplete.receipt.txt.service')}:            ${serviceName}`,
    `${translate('dashboard:paymentComplete.receipt.txt.assistant')}:          ${receipt.assistant?.name || '—'}`,
    `${translate('dashboard:paymentComplete.receipt.txt.paymentDate')}:       ${paymentDate}`,
    '----------------------------------------',
    translate('dashboard:paymentComplete.receipt.txt.breakdownHeading'),
    '----------------------------------------',
  ];

  (receipt.lineItems || []).forEach((item) => {
    const label = item.labelKey ? translate(`dashboard:${item.labelKey}`) : item.label;
    const desc = item.descriptionKey
      ? translate(`dashboard:${item.descriptionKey}`)
      : item.description;
    lines.push(`${label}: ${formatCurrency(item.amount, { language, currency })}`);
    if (desc) {
      lines.push(`  (${desc})`);
    }
  });

  lines.push(
    '----------------------------------------',
    `${translate('dashboard:paymentComplete.receipt.txt.totalPaid')}:         ${formatCurrency(receipt.totalPaid, { language, currency })}`,
    '========================================'
  );

  if (previewNote) {
    lines.push('', `${translate('dashboard:paymentComplete.receipt.txt.note')}: ${previewNote}`);
  }

  return lines.join('\n');
}

export function downloadReceiptFile(receipt, { t, language } = {}) {
  const translate = typeof t === 'function' ? t : (key) => key;

  if (typeof window === 'undefined' || !receipt) {
    return { ok: false, error: translate('dashboard:paymentComplete.receipt.downloadUnavailable') };
  }

  try {
    const content = buildReceiptText(receipt, { t: translate, language });
    const filename = `meshwari-receipt-${receipt.receiptNumber || 'summary'}.txt`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = window.URL.createObjectURL(blob);

    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    anchor.style.display = 'none';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);

    window.setTimeout(() => {
      window.URL.revokeObjectURL(url);
    }, 1000);

    return { ok: true, filename };
  } catch {
    return { ok: false, error: translate('dashboard:paymentComplete.receipt.downloadError') };
  }
}
