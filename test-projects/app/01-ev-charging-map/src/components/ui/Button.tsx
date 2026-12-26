import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { AlertCircle, Check, Loader2 } from 'lucide-react';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonActionState = 'idle' | 'loading' | 'success' | 'error';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  actionState?: ButtonActionState;
  icon?: ReactNode;
  fullWidth?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-accent text-surface border border-accent hover:bg-accent-strong disabled:opacity-50',
  secondary:
    'bg-surface text-ink border border-line-strong hover:bg-surface-hover disabled:opacity-50',
  ghost:
    'bg-transparent text-ink-muted border border-transparent hover:bg-surface-sub hover:text-ink disabled:opacity-50',
  danger:
    'bg-status-bad-bg text-status-bad border border-status-bad/25 hover:bg-status-bad/15 disabled:opacity-50',
};

export function Button({
  variant = 'secondary',
  actionState = 'idle',
  icon,
  fullWidth = false,
  className = '',
  disabled,
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  const isBusy = actionState === 'loading';

  const renderedIcon = (() => {
    if (actionState === 'loading') {
      return <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.5} aria-hidden="true" />;
    }
    if (actionState === 'success') {
      return <Check className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />;
    }
    if (actionState === 'error') {
      return <AlertCircle className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />;
    }
    return icon ?? null;
  })();

  return (
    <button
      type={type}
      disabled={disabled || isBusy}
      data-action-state={actionState}
      className={[
        'inline-flex items-center justify-center gap-2 h-11 min-h-[44px] min-w-[44px] px-3.5 py-2 rounded-xl',
        'text-[14px] font-medium leading-[1.4] whitespace-nowrap select-none',
        'transition-[transform,background-color,border-color,color,opacity] duration-150',
        'active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40',
        fullWidth ? 'w-full' : '',
        VARIANT_CLASSES[variant],
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {renderedIcon && (
        <span className="inline-flex items-center justify-center w-4 h-4 shrink-0">
          {renderedIcon}
        </span>
      )}
      {children}
    </button>
  );
}
