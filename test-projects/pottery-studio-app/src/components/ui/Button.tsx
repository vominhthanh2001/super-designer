import React from 'react';
import { Loader2, Check, AlertCircle } from 'lucide-react';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'default' | 'compact';
export type ActionState = 'idle' | 'loading' | 'success' | 'error';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  actionState?: ActionState;
  icon?: React.ReactNode;
  children?: React.ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-kiln text-white border border-kiln hover:bg-kiln-hover hover:border-kiln-hover focus-visible:ring-kiln/40',
  secondary:
    'bg-surface text-ink border border-line-strong hover:bg-band hover:border-ink/40 focus-visible:ring-ink/20',
  ghost:
    'bg-transparent text-ink-secondary border border-transparent hover:bg-band/75 hover:text-ink focus-visible:ring-ink/20',
  danger:
    'bg-bad text-white border border-bad hover:opacity-90 focus-visible:ring-bad/30',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  default: 'h-11 sm:h-9 px-4 text-sm',
  compact: 'h-11 sm:h-8 px-3 text-xs',
};

/**
 * Shared Button primitive with synchronized height tokens matching Combobox/Input/SegmentedTabs
 * and in-place icon state morphing (Icon -> Spinner -> Check/Alert -> Icon) with locked width.
 */
export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'secondary',
    size = 'default',
    actionState = 'idle',
    icon,
    disabled,
    className = '',
    children,
    type = 'button',
    ...rest
  },
  ref,
) {
  const isBusy = actionState === 'loading';
  const showSlot = Boolean(icon) || actionState !== 'idle';

  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || isBusy}
      className={[
        'inline-flex items-center justify-center gap-2 rounded-control font-medium leading-[1.4]',
        'whitespace-nowrap select-none touch-manipulation',
        'transition-[color,background-color,border-color,transform] duration-150 ease-[var(--ease-style)]',
        'active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-offset-canvas',
        'disabled:opacity-55 disabled:pointer-events-none',
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className,
      ].join(' ')}
      {...rest}
    >
      {showSlot && (
        <span className="relative inline-flex w-4 h-4 shrink-0 items-center justify-center">
          <span
            className={`absolute inset-0 flex items-center justify-center transition-[transform,opacity] duration-150 ${
              actionState === 'idle' ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
            }`}
          >
            {icon}
          </span>
          <span
            className={`absolute inset-0 flex items-center justify-center transition-opacity duration-150 ${
              actionState === 'loading' ? 'opacity-100' : 'opacity-0'
            }`}
          >
            {actionState === 'loading' && (
              <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
            )}
          </span>
          <span
            className={`absolute inset-0 flex items-center justify-center transition-[transform,opacity] duration-150 ${
              actionState === 'success' ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
            }`}
          >
            <Check className="w-4 h-4" aria-hidden="true" />
          </span>
          <span
            className={`absolute inset-0 flex items-center justify-center transition-[transform,opacity] duration-150 ${
              actionState === 'error' ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
            }`}
          >
            <AlertCircle className="w-4 h-4" aria-hidden="true" />
          </span>
        </span>
      )}
      {children}
    </button>
  );
});
