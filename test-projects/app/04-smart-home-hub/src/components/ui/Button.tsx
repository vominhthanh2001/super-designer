import React from 'react';
import { AlertCircle, Check, Loader2 } from 'lucide-react';

export type ButtonActionState = 'idle' | 'loading' | 'success' | 'error';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'tonal' | 'ghost' | 'danger';
  size?: 'md' | 'sm' | 'xs';
  icon?: React.ReactNode;
  actionState?: ButtonActionState;
  active?: boolean;
}

const VARIANT_CLASSES: Record<NonNullable<ButtonProps['variant']>, string> = {
  primary:
    'bg-accent text-[#FDFCF9] border border-accent shadow-pill hover:bg-accent-hover active:scale-[0.98]',
  secondary:
    'bg-elevated text-ink border border-line shadow-pill hover:border-line-strong hover:bg-[#FAF7F1] active:scale-[0.98]',
  tonal:
    'bg-surface text-ink border border-line hover:bg-surface-high active:scale-[0.98]',
  ghost:
    'bg-transparent text-ink-2 border border-transparent hover:bg-surface/80 hover:text-ink active:scale-[0.98]',
  danger:
    'bg-status-bad-bg text-status-bad-ink border border-status-bad-dot/25 hover:bg-status-bad-bg/80 active:scale-[0.98]',
};

export const Button: React.FC<ButtonProps> = ({
  variant = 'secondary',
  size = 'md',
  icon,
  actionState = 'idle',
  active = false,
  className = '',
  children,
  disabled,
  type = 'button',
  ...rest
}) => {
  const isBusy = actionState === 'loading';
  const activeRing = active
    ? 'bg-accent-soft text-accent-ink border border-accent/40 shadow-card-active'
    : VARIANT_CLASSES[variant];

  const sizeClass =
    size === 'xs'
      ? 'min-h-[48px] px-1.5 py-2 text-[12.5px] gap-1'
      : size === 'sm'
        ? 'min-h-[48px] px-3 py-2 text-[13px] gap-2'
        : 'min-h-[48px] px-3.5 py-2 text-[14px] gap-2';

  const hasIconSlot = Boolean(icon) || actionState !== 'idle';
  const alignClass = className.includes('justify-') ? '' : 'justify-center';

  return (
    <button
      type={type}
      disabled={disabled || isBusy}
      className={`inline-flex items-center ${alignClass} rounded-xl font-medium leading-[1.4] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-1 focus-visible:ring-offset-canvas disabled:opacity-50 disabled:pointer-events-none select-none ${sizeClass} ${activeRing} ${className}`}
      {...rest}
    >
      {hasIconSlot && (
        <span className="relative inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center">
          <span
            className={`icon-morph absolute inset-0 inline-flex items-center justify-center ${
              actionState === 'idle' ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
            }`}
            aria-hidden={actionState !== 'idle'}
          >
            {icon}
          </span>
          <span
            className={`icon-morph absolute inset-0 inline-flex items-center justify-center ${
              actionState === 'loading' ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
            }`}
            aria-hidden={actionState !== 'loading'}
          >
            <Loader2
              className={`h-[16px] w-[16px] ${actionState === 'loading' ? 'animate-spin' : ''}`}
              strokeWidth={1.5}
            />
          </span>
          <span
            className={`icon-morph absolute inset-0 inline-flex items-center justify-center text-status-ok-dot ${
              actionState === 'success' ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
            }`}
            aria-hidden={actionState !== 'success'}
          >
            <Check className="h-[16px] w-[16px]" strokeWidth={1.75} />
          </span>
          <span
            className={`icon-morph absolute inset-0 inline-flex items-center justify-center text-status-bad-dot ${
              actionState === 'error' ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
            }`}
            aria-hidden={actionState !== 'error'}
          >
            <AlertCircle className="h-[16px] w-[16px]" strokeWidth={1.75} />
          </span>
        </span>
      )}
      {children && <span className="truncate">{children}</span>}
    </button>
  );
};
