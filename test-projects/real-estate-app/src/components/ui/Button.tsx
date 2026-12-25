import React from 'react';
import { AlertCircle, Check, Loader2 } from 'lucide-react';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'accent';
export type ButtonSize = 'sm' | 'md' | 'icon';
export type ButtonActionState = 'idle' | 'loading' | 'success' | 'error';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  actionState?: ButtonActionState;
  icon?: React.ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary: 'bg-forest text-white border border-forest hover:bg-forest-hover',
  accent: 'bg-terracotta text-white border border-terracotta hover:bg-terracotta-hover',
  secondary: 'bg-surface text-ink border border-hairline hover:bg-sunken hover:border-hairline-strong',
  ghost: 'bg-transparent text-ink-secondary border border-transparent hover:bg-sunken hover:text-ink',
  danger: 'bg-status-bad-bg text-status-bad border border-[#E5C1BE] hover:bg-[#F5DCD9]',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'h-11 sm:h-9 px-3 py-1.5 text-sm leading-[1.4] gap-1.5 rounded-input',
  md: 'h-11 sm:h-9 px-4 py-1.5 text-sm leading-[1.4] font-medium gap-2 rounded-input',
  icon: 'h-11 w-11 sm:h-9 sm:w-9 p-0 justify-center rounded-input',
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'secondary',
      size = 'md',
      loading = false,
      actionState = 'idle',
      icon,
      disabled,
      className = '',
      children,
      type = 'button',
      ...props
    },
    ref,
  ) => {
    const effectiveState: ButtonActionState = loading ? 'loading' : actionState;
    const isBusy = effectiveState === 'loading';

    const renderedIcon =
      effectiveState === 'loading' ? (
        <Loader2 className="h-4 w-4 shrink-0 anim-spin" aria-hidden="true" />
      ) : effectiveState === 'success' ? (
        <Check
          className={`h-4 w-4 shrink-0 ${variant === 'primary' || variant === 'accent' ? 'text-white' : 'text-forest'}`}
          aria-hidden="true"
        />
      ) : effectiveState === 'error' ? (
        <AlertCircle
          className={`h-4 w-4 shrink-0 ${variant === 'primary' || variant === 'accent' ? 'text-white' : 'text-status-bad'}`}
          aria-hidden="true"
        />
      ) : (
        icon ?? null
      );

    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || isBusy}
        className={[
          'inline-flex items-center justify-center whitespace-nowrap font-medium select-none touch-manipulation',
          'transition-colors duration-150 active:scale-[0.98]',
          'disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100',
          variantClasses[variant],
          sizeClasses[size],
          className,
        ].join(' ')}
        {...props}
      >
        {renderedIcon}
        {children}
      </button>
    );
  },
);

Button.displayName = 'Button';
