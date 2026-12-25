import React from 'react';
import { AlertCircle, Check, Loader2 } from 'lucide-react';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'md' | 'sm' | 'icon';
export type ButtonActionState = 'idle' | 'loading' | 'success' | 'error';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  actionState?: ButtonActionState;
  leadingIcon?: React.ReactNode;
  trailingIcon?: React.ReactNode;
  fullWidth?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-accent text-accent-ink border border-accent hover:bg-accent-hover active:scale-[0.985]',
  secondary:
    'bg-surface-elevated text-ink border border-line-strong hover:bg-surface-hover active:scale-[0.985]',
  ghost:
    'bg-transparent text-ink-secondary border border-transparent hover:bg-surface-muted hover:text-ink active:scale-[0.985]',
  danger:
    'bg-error-surface text-error-ink border border-error-border hover:bg-[#EFE0DC] active:scale-[0.985]',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  md: 'h-11 min-h-[44px] px-4 py-1.5 text-[14px] gap-2',
  sm: 'h-11 min-h-[44px] px-3 py-1.5 text-[13px] gap-1.5',
  icon: 'h-11 w-11 min-h-[44px] min-w-[44px] p-0',
};

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  actionState = 'idle',
  leadingIcon,
  trailingIcon,
  fullWidth = false,
  disabled,
  className = '',
  children,
  type = 'button',
  ...rest
}) => {
  const isBusy = actionState === 'loading';
  const showIconSlot = Boolean(leadingIcon) || actionState !== 'idle';

  return (
    <button
      type={type}
      disabled={disabled || isBusy}
      aria-busy={isBusy || undefined}
      className={[
        'inline-flex items-center justify-center rounded-xl font-medium leading-[1.4]',
        'transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 focus-visible:ring-offset-1 focus-visible:ring-offset-canvas',
        'disabled:opacity-55 disabled:pointer-events-none select-none',
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        fullWidth ? 'w-full' : '',
        className,
      ].join(' ')}
      {...rest}
    >
      {showIconSlot && (
        <span className="relative inline-flex h-4 w-4 shrink-0 items-center justify-center">
          <span
            className={`ed-icon-morph absolute inset-0 inline-flex items-center justify-center ${
              actionState === 'idle' ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
            }`}
            aria-hidden={actionState !== 'idle'}
          >
            {leadingIcon}
          </span>
          <span
            className={`ed-icon-morph absolute inset-0 inline-flex items-center justify-center ${
              actionState === 'loading' ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
            }`}
            aria-hidden={actionState !== 'loading'}
          >
            <Loader2 className={`h-4 w-4 ${isBusy ? 'animate-spin' : ''}`} strokeWidth={1.6} />
          </span>
          <span
            className={`ed-icon-morph absolute inset-0 inline-flex items-center justify-center ${
              actionState === 'success' ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
            }`}
            aria-hidden={actionState !== 'success'}
          >
            <Check className="h-4 w-4" strokeWidth={1.8} />
          </span>
          <span
            className={`ed-icon-morph absolute inset-0 inline-flex items-center justify-center ${
              actionState === 'error' ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
            }`}
            aria-hidden={actionState !== 'error'}
          >
            <AlertCircle className="h-4 w-4" strokeWidth={1.6} />
          </span>
        </span>
      )}
      {children && <span className="truncate leading-[1.45]">{children}</span>}
      {trailingIcon && <span className="shrink-0 inline-flex items-center">{trailingIcon}</span>}
    </button>
  );
};
