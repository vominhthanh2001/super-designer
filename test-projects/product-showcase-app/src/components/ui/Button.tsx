import React from 'react';
import { AlertCircle, Check, Loader2 } from 'lucide-react';
import { cn } from './cn';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'obsidian' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg' | 'icon';
export type ButtonActionState = 'idle' | 'loading' | 'success' | 'error';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  actionState?: ButtonActionState;
  leadingIcon?: React.ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary: 'bg-signal-btn text-white hover:bg-signal-btn-hover border border-transparent',
  secondary: 'bg-surface text-ink border border-line-strong hover:bg-[#ECEAE4] hover:border-ink/40',
  ghost: 'bg-transparent text-ink-secondary border border-transparent hover:bg-[#E9E7E0] hover:text-ink',
  obsidian: 'bg-obsidian text-ink-on-dark border border-obsidian-line hover:bg-[#232724]',
  danger: 'bg-[#991B1B] text-white border border-transparent hover:bg-[#7F1D1D]',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'h-11 sm:h-9 px-3 py-1.5 text-[13px] gap-1.5',
  md: 'h-11 sm:h-9 px-4 py-1.5 text-sm gap-2',
  lg: 'h-12 sm:h-11 px-6 py-2 text-[15px] gap-2',
  icon: 'h-11 w-11 sm:h-9 sm:w-9 p-0',
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = 'primary',
      size = 'md',
      loading = false,
      actionState,
      leadingIcon,
      disabled,
      children,
      type = 'button',
      ...props
    },
    ref,
  ) => {
    const state: ButtonActionState = actionState ?? (loading ? 'loading' : 'idle');
    const isBusy = state === 'loading';
    const showIconSlot = leadingIcon !== undefined || state !== 'idle';

    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || isBusy}
        aria-busy={isBusy || undefined}
        className={cn(
          'inline-flex items-center justify-center rounded-input font-medium leading-[1.4] whitespace-nowrap select-none',
          'transition-colors duration-150 ease-out active:scale-[0.98] motion-reduce:active:scale-100',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal focus-visible:ring-offset-2 focus-visible:ring-offset-canvas',
          'disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100',
          variantClasses[variant],
          sizeClasses[size],
          className,
        )}
        {...props}
      >
        {showIconSlot && (
          <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center" aria-hidden="true">
            {state === 'loading' ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : state === 'success' ? (
              <Check className={cn('h-3.5 w-3.5', variant === 'secondary' || variant === 'ghost' ? 'text-[#166534]' : 'text-white')} />
            ) : state === 'error' ? (
              <AlertCircle className={cn('h-3.5 w-3.5', variant === 'secondary' || variant === 'ghost' ? 'text-[#991B1B]' : 'text-white')} />
            ) : (
              leadingIcon
            )}
          </span>
        )}
        {children}
      </button>
    );
  },
);

Button.displayName = 'Button';
