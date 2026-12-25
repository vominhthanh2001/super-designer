import React from 'react';
import { AlertCircle, Check, Loader2 } from 'lucide-react';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'default' | 'compact';
export type ButtonActionState = 'idle' | 'loading' | 'success' | 'error';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: React.ReactNode;
  actionState?: ButtonActionState;
  iconOnly?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-accent text-accent-ink border border-accent hover:bg-accent-bright hover:border-accent-bright font-semibold',
  secondary:
    'bg-elevated text-ink border border-line hover:border-line-strong hover:bg-elevated-hover font-medium',
  ghost:
    'bg-transparent text-ink-muted border border-transparent hover:text-ink hover:bg-elevated font-medium',
  danger:
    'bg-bad/10 text-bad border border-bad/30 hover:bg-bad/20 font-medium',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  default: 'h-11 sm:h-9 px-3 text-[13px] leading-[1.4]',
  compact: 'h-11 sm:h-8 px-2.5 text-xs leading-[1.4]',
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'secondary',
      size = 'default',
      icon,
      actionState = 'idle',
      iconOnly = false,
      className = '',
      children,
      disabled,
      type = 'button',
      ...rest
    },
    ref
  ) => {
    const isBusy = actionState === 'loading';
    const isDisabled = disabled || isBusy;

    const renderedIcon =
      actionState === 'loading' ? (
        <Loader2 className="w-4 h-4 shrink-0 animate-spin" aria-hidden="true" />
      ) : actionState === 'success' ? (
        <Check
          className={`w-4 h-4 shrink-0 ${variant === 'primary' ? 'text-accent-ink' : 'text-ok'}`}
          aria-hidden="true"
        />
      ) : actionState === 'error' ? (
        <AlertCircle
          className={`w-4 h-4 shrink-0 ${variant === 'primary' ? 'text-accent-ink' : 'text-bad'}`}
          aria-hidden="true"
        />
      ) : (
        icon
      );

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        aria-busy={isBusy || undefined}
        className={[
          'inline-flex items-center justify-center gap-1.5 rounded-md whitespace-nowrap select-none shrink-0',
          'py-1 transition-colors duration-150 ease-micro active:scale-[0.98]',
          'disabled:opacity-55 disabled:pointer-events-none',
          VARIANT_CLASSES[variant],
          iconOnly
            ? size === 'compact'
              ? 'h-11 w-11 sm:h-8 sm:w-8 p-0'
              : 'h-11 w-11 sm:h-9 sm:w-9 p-0'
            : SIZE_CLASSES[size],
          actionState === 'success' && variant !== 'primary' ? 'border-ok/45 text-ok' : '',
          actionState === 'error' && variant !== 'primary' ? 'border-bad/45 text-bad' : '',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
        {...rest}
      >
        {renderedIcon && (
          <span
            className={[
              'inline-flex items-center justify-center shrink-0 transition-transform duration-150 ease-micro w-4 h-4',
              actionState === 'success' ? 'scale-105' : 'scale-100',
            ].join(' ')}
          >
            {renderedIcon}
          </span>
        )}
        {!iconOnly && children != null && <span>{children}</span>}
      </button>
    );
  }
);

Button.displayName = 'Button';
