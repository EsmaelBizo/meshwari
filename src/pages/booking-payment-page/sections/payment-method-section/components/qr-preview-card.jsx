import { useTranslation } from 'react-i18next';

/**
 * Decorative demo QR preview card for Sham Cash wallet transfer.
 * Keeps a high-contrast white quiet zone in both Light and Dark themes so QR modules stay legible.
 */
const QR_MODULES = [
  [1, 1, 1, 1, 1, 1, 1, 0, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1],
  [1, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1],
  [1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 1, 0, 0, 1, 0, 1, 1, 1, 0, 1],
  [1, 0, 1, 1, 1, 0, 1, 0, 0, 0, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1],
  [1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1],
  [1, 0, 0, 0, 0, 0, 1, 0, 1, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1],
  [1, 1, 1, 1, 1, 1, 1, 0, 1, 0, 1, 0, 0, 1, 1, 1, 1, 1, 1, 1],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [1, 0, 1, 1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1],
  [0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1, 0, 0, 1, 1, 1, 0, 0, 1, 0],
  [1, 1, 0, 0, 1, 1, 1, 0, 1, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1, 1],
  [0, 0, 1, 1, 0, 0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 0, 0],
  [1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 1, 0, 1, 0, 1, 1, 0, 1],
  [1, 1, 1, 1, 1, 1, 1, 0, 0, 1, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0],
  [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 1, 0, 1],
  [1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 0, 1, 1, 0, 1, 1],
  [1, 0, 1, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 1, 0, 0, 1, 1, 0, 0],
  [1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1, 1, 0],
  [1, 1, 1, 1, 1, 1, 1, 0, 0, 1, 0, 0, 1, 1, 0, 1, 1, 0, 0, 1],
];

export function QrPreviewCard() {
  const { t } = useTranslation('dashboard');

  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-[var(--color-divider)] bg-[var(--color-background-secondary)] p-4 text-center">
      <div className="rounded-lg border border-[var(--color-divider)] bg-white p-2.5 shadow-[var(--shadow-xs)]">
        <svg
          viewBox="0 0 20 20"
          className="h-24 w-24"
          role="img"
          aria-label={t('bookingPayment.methods.shamCash.qrAria')}
        >
          <rect width="20" height="20" fill="#FFFFFF" />
          {QR_MODULES.map((row, rowIndex) =>
            row.map((cell, colIndex) =>
              cell ? (
                <rect
                  key={`${rowIndex}-${colIndex}`}
                  x={colIndex}
                  y={rowIndex}
                  width="0.92"
                  height="0.92"
                  rx="0.14"
                  fill="#182E2C"
                />
              ) : null
            )
          )}
        </svg>
      </div>
      <p className="mt-2.5 text-xs font-medium text-[var(--color-text-secondary)]">
        {t('bookingPayment.methods.shamCash.qrTitle')}
      </p>
      <p className="text-[11px] text-[var(--color-text-muted)]">
        {t('bookingPayment.methods.shamCash.qrDemoOnly')}
      </p>
    </div>
  );
}

export default QrPreviewCard;
