/**
 * Accessible toggle switch following Meshwari's Deep Teal (#006D67) and
 * neutral border tokens with a comfortable 44px touch target hit area.
 * Candidate for promotion to src/components/ui/toggle-switch.jsx (see INTEGRATION.md).
 */
export function ToggleSwitch({
  checked = false,
  onChange,
  label,
  disabled = false,
  id,
}) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange?.(!checked)}
      className={`group relative inline-flex min-h-[44px] min-w-[48px] shrink-0 items-center justify-end focus-visible:outline-none ${
        disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'
      }`}
    >
      <span
        className={`relative inline-flex h-7 w-12 items-center rounded-full border transition-colors duration-200 group-focus-visible:ring-2 group-focus-visible:ring-[var(--color-focus-ring)] group-focus-visible:ring-offset-2 ${
          checked
            ? 'border-[var(--color-primary-border)] bg-[var(--color-primary)]'
            : 'border-[var(--color-border)] bg-[var(--color-primary-soft)]'
        }`}
      >
        <span
          aria-hidden="true"
          className={`inline-block h-5 w-5 rounded-full bg-[var(--color-surface)] shadow-[0_2px_6px_rgba(24,46,44,0.18)] transition-transform duration-200 ${
            checked
              ? 'translate-x-[22px] rtl:-translate-x-[22px]'
              : 'translate-x-[3px] rtl:-translate-x-[3px]'
          }`}
        />
      </span>
    </button>
  );
}

export default ToggleSwitch;
