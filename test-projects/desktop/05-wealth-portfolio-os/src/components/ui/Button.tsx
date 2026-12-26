import React from 'react';
import { AlertCircle, Check, Loader2 } from 'lucide-react';

export type ButtonActionState = 'idle' | 'loading' | 'success' | 'error';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'standard' | 'compact';
  icon?: React.ReactNode;
  actionState?: ButtonActionState;
  iconOnly?: boolean;
}

const VARIANT_CLASSES: Record<NonNullable<ButtonProps['variant']>, string> = {
  primary:
    'bg-brass text-[#090B0E] font-semibold border border-brass hover:bg-brass-hover disabled:opacity-45',
  secondary:
    'bg-elevated text-ink-primary font-medium border border-line hover:bg-hover hover:border-line-strong specular-top disabled:opacity-45',
  ghost:
    'bg-transparent text-ink-secondary font-medium border border-transparent hover:bg-hover hover:text-ink-primary disabled:opacity-45',
  danger:
    'bg-status-bad-bg text-status-bad font-medium border border-status-bad-border hover:bg-[#f07f7f]/20 disabled:opacity-45',
};

const SIZE_CLASSES: Record<NonNullable<ButtonProps['size']>, string> = {
  standard: 'min-h-[44px] min-w-[44px] h-11 sm:min-h-0 sm:min-w-0 sm:h-9 px-3 text-sm',
  compact: 'min-h-[44px] min-w-[44px] h-11 sm:min-h-0 sm:min-w-0 sm:h-8 px-2.5 text-xs',
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'secondary',
      size = 'standard',
      icon,
      actionState = 'idle',
      iconOnly = false,
      disabled,
      className = '',
      children,
      type = 'button',
      ...rest
    },
    ref
  ) => {
    const isBusy = actionState === 'loading';

    const renderSlotIcon = () => {
      if (actionState === 'loading') {
        return <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" strokeWidth={1.5} aria-hidden="true" />;
      }
      if (actionState === 'success') {
        return (
          <Check
            className={`h-3.5 w-3.5 shrink-0 ${variant === 'primary' ? 'text-[#090B0E]' : 'text-status-ok'}`}
            strokeWidth={1.8}
            aria-hidden="true"
          />
        );
      }
      if (actionState === 'error') {
        return (
          <AlertCircle
            className={`h-3.5 w-3.5 shrink-0 ${variant === 'primary' ? 'text-[#090B0E]' : 'text-status-bad'}`}
            strokeWidth={1.6}
            aria-hidden="true"
          />
        );
      }
      return icon ?? null;
    };

    const slot = renderSlotIcon();

    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || isBusy}
        data-action-state={actionState}
        className={[
          'inline-flex items-center justify-center gap-1.5 rounded-[6px] py-1.5 leading-[1.4] whitespace-nowrap select-none',
          'transition-[color,background-color,border-color,transform] duration-150 active:scale-[0.98]',
          'disabled:pointer-events-none',
          VARIANT_CLASSES[variant],
          iconOnly ? (size === 'compact' ? 'h-11 w-11 sm:h-8 sm:w-8 p-0' : 'h-11 w-11 sm:h-9 sm:w-9 p-0') : SIZE_CLASSES[size],
          className,
        ].join(' ')}
        {...rest}
      >
        {slot && (
          <span className="inline-flex h-4 w-4 items-center justify-center shrink-0">
            {slot}
          </span>
        )}
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';
