export interface SwitchProps {
  checked: boolean;
  onChange: () => void;
  ariaLabel: string;
  disabled?: boolean;
  tone?: 'accent' | 'danger';
  className?: string;
}

export function Switch({
  checked,
  onChange,
  ariaLabel,
  disabled = false,
  tone = 'accent',
  className = '',
}: SwitchProps) {
  const activeBg = tone === 'danger' ? 'bg-[var(--status-bad-dot)]' : 'bg-[var(--accent)]';
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={onChange}
      className={`inline-flex min-h-[44px] min-w-[52px] items-center justify-end shrink-0 rounded-full focus-ring disabled:opacity-40 disabled:cursor-not-allowed touch-manipulation ${className}`}
    >
      <span
        aria-hidden="true"
        className={[
          'relative inline-flex h-6 w-11 items-center rounded-full border transition-colors duration-150',
          checked
            ? `${activeBg} border-transparent`
            : 'bg-[var(--surface-solid-subtle)] border-[var(--border-strong)]',
        ].join(' ')}
      >
        <span
          className="inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-150"
          style={{
            transform: checked ? 'translateX(22px)' : 'translateX(3px)',
          }}
        />
      </span>
    </button>
  );
}
