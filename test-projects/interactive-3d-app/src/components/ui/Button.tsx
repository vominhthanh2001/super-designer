import React from 'react';
import { AlertCircle, Check, Loader2 } from 'lucide-react';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'icon';
export type ButtonActionState = 'idle' | 'loading' | 'success' | 'error';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  actionState?: ButtonActionState;
  icon?: React.ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-accent text-accent-ink border border-accent font-semibold hover:bg-[#19C68D] active:bg-[#0EA572] disabled:bg-studio-elevated disabled:border-studio-border disabled:text-ink-muted',
  secondary:
    'bg-studio-elevated text-ink-primary border border-studio-border font-medium hover:bg-studio-hover hover:border-studio-border-strong disabled:opacity-50',
  ghost:
    'bg-transparent text-ink-secondary border border-transparent font-medium hover:bg-studio-elevated hover:text-ink-primary disabled:opacity-45',
  danger:
    'bg-[#3B171A] text-[#FCA5A5] border border-[#7F2930] font-medium hover:bg-[#4A1C20] disabled:opacity-50',
};

// Synchronized height tokens (h-11 mobile / h-9 desktop) for exact same-row parity with Input, Combobox, SegmentedTabs
const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-11 sm:h-9 px-3 py-1 text-xs leading-[1.4] gap-1.5 rounded-input',
  md: 'h-11 sm:h-9 px-4 py-1 text-sm leading-[1.4] gap-2 rounded-input',
  icon: 'h-11 w-11 sm:h-9 sm:w-9 p-0 justify-center rounded-input',
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'secondary',
      size = 'md',
      loading = false,
      actionState,
      icon,
      disabled,
      className = '',
      children,
      type = 'button',
      ...rest
    },
    ref
  ) => {
    const state: ButtonActionState = actionState ?? (loading ? 'loading' : 'idle');
    const isBusy = state === 'loading';

    const stateIcon =
      state === 'loading' ? (
        <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin" aria-hidden="true" />
      ) : state === 'success' ? (
        <Check className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
      ) : state === 'error' ? (
        <AlertCircle className="h-3.5 w-3.5 shrink-0 text-[#FCA5A5]" aria-hidden="true" />
      ) : (
        icon
      );

    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || isBusy}
        aria-busy={isBusy || undefined}
        className={`inline-flex items-center justify-center whitespace-nowrap select-none transition-colors duration-150 ease-micro active:scale-[0.98] disabled:cursor-not-allowed ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${
          state === 'success' && variant !== 'primary' ? 'border-accent/55' : ''
        } ${state === 'error' ? 'border-[#EF4444]/60' : ''} ${className}`}
        {...rest}
      >
        {stateIcon}
        {children}
      </button>
    );
  }
);
Button.displayName = 'Button';
