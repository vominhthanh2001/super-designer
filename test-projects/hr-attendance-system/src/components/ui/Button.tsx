import React from 'react';
import { AlertCircle, Check, Loader2 } from 'lucide-react';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'xs' | 'sm' | 'md' | 'icon';
export type ButtonActionState = 'idle' | 'loading' | 'success' | 'error';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  actionState?: ButtonActionState;
  leadingIcon?: React.ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'bg-accent text-white hover:bg-accent-hover border border-transparent',
  secondary: 'bg-surface text-ink border border-line-strong hover:bg-subtle',
  ghost: 'bg-transparent text-ink-secondary border border-transparent hover:bg-recessed hover:text-ink',
  danger: 'bg-bad-bg text-bad border border-bad/25 hover:bg-bad/15',
};

// Synchronized height tokens: sm & md share h-11 (mobile) / h-9 (desktop) for exact row parity
const SIZE_CLASSES: Record<ButtonSize, string> = {
  xs: 'h-11 px-2.5 text-xs leading-[1.4] sm:h-8',
  sm: 'h-11 px-3 text-xs leading-[1.4] sm:h-9',
  md: 'h-11 px-4 text-sm leading-[1.4] sm:h-9',
  icon: 'h-11 w-11 shrink-0 p-0 sm:h-9 sm:w-9',
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'secondary',
      size = 'md',
      actionState = 'idle',
      leadingIcon,
      className = '',
      type = 'button',
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    const isLoading = actionState === 'loading';
    const checkColor = variant === 'primary' ? 'text-white' : 'text-ok';
    const errColor = variant === 'primary' ? 'text-white' : 'text-bad';

    const resolvedIcon =
      actionState === 'loading' ? (
        <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin" aria-hidden="true" />
      ) : actionState === 'success' ? (
        <Check className={`animate-icon-pop h-3.5 w-3.5 shrink-0 ${checkColor}`} aria-hidden="true" />
      ) : actionState === 'error' ? (
        <AlertCircle className={`animate-icon-pop h-3.5 w-3.5 shrink-0 ${errColor}`} aria-hidden="true" />
      ) : (
        leadingIcon
      );

    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || isLoading}
        aria-busy={isLoading || undefined}
        className={`inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-input py-1.5 font-medium transition-colors duration-150 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
        {...props}
      >
        {resolvedIcon}
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';
