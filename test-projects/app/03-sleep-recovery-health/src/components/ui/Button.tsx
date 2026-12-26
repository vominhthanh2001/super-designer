import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { AlertCircle, Check, Loader2 } from 'lucide-react';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonActionState = 'idle' | 'loading' | 'success' | 'error';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  actionState?: ButtonActionState;
  icon?: ReactNode;
  fullWidth?: boolean;
  compact?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-accent text-accent-ink border border-accent/80 hover:bg-accent-bright font-semibold',
  secondary:
    'bg-elevated text-ink border border-line-strong hover:bg-hover specular-top font-medium',
  ghost:
    'bg-transparent text-ink-2 border border-transparent hover:bg-hover hover:text-ink font-medium',
  danger:
    'bg-danger/15 text-danger border border-danger-line hover:bg-danger/20 font-medium',
};

export function Button({
  variant = 'secondary',
  actionState = 'idle',
  icon,
  fullWidth = false,
  compact = false,
  disabled,
  className = '',
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  const isBusy = actionState === 'loading';
  const showSlot = Boolean(icon) || actionState !== 'idle';

  return (
    <button
      type={type}
      disabled={disabled || isBusy}
      aria-busy={isBusy || undefined}
      className={[
        'inline-flex items-center justify-center gap-2 rounded-xl',
        'min-h-[44px] min-w-[44px] px-3.5 py-2 text-[13.5px] leading-[1.4]',
        compact ? 'px-3 text-[13px]' : '',
        fullWidth ? 'w-full' : '',
        'transition-[transform,background-color,border-color,color,opacity] duration-150',
        'active:scale-[0.98] touch-manipulation select-none',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70 focus-visible:ring-offset-2 focus-visible:ring-offset-canvas',
        'disabled:opacity-55 disabled:pointer-events-none',
        VARIANT_CLASSES[variant],
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {showSlot && (
        <span className="relative inline-flex h-4 w-4 shrink-0 items-center justify-center" aria-hidden="true">
          <span
            className={`absolute inset-0 inline-flex items-center justify-center transition-[transform,opacity] duration-150 ${
              actionState === 'idle' ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
            }`}
          >
            {icon}
          </span>
          {actionState === 'loading' && (
            <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.6} />
          )}
          <span
            className={`absolute inset-0 inline-flex items-center justify-center transition-[transform,opacity] duration-150 ${
              actionState === 'success' ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
            }`}
          >
            <Check
              className={`h-4 w-4 ${variant === 'primary' ? 'text-accent-ink' : 'text-sage'}`}
              strokeWidth={1.85}
            />
          </span>
          <span
            className={`absolute inset-0 inline-flex items-center justify-center transition-[transform,opacity] duration-150 ${
              actionState === 'error' ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
            }`}
          >
            <AlertCircle
              className={`h-4 w-4 ${variant === 'primary' ? 'text-accent-ink' : 'text-danger'}`}
              strokeWidth={1.7}
            />
          </span>
        </span>
      )}
      <span className="truncate">{children}</span>
    </button>
  );
}
