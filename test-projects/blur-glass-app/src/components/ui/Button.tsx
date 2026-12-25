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
  active?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[var(--accent)] text-[var(--accent-ink)] border border-transparent hover:bg-[var(--accent-hover)]',
  secondary:
    'bg-[var(--surface-solid-subtle)] text-[var(--ink-primary)] border border-[var(--border-hairline)] hover:bg-[var(--surface-solid-hover)] hover:border-[var(--border-strong)]',
  ghost:
    'bg-transparent text-[var(--ink-secondary)] border border-transparent hover:bg-[var(--surface-solid-hover)] hover:text-[var(--ink-primary)]',
  danger:
    'bg-[var(--status-bad-bg)] text-[var(--status-bad-fg)] border border-[var(--status-bad-dot)]/30 hover:bg-[var(--status-bad-dot)]/20',
};

// Synchronized toolbar height tokens: h-11 (44px) mobile / h-9 (36px) desktop exact parity
const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-11 sm:h-9 px-3 text-sm sm:text-xs font-medium rounded-input gap-1.5 leading-[1.4]',
  md: 'h-11 sm:h-9 px-4 text-sm font-medium rounded-input gap-2 leading-[1.4]',
  icon: 'h-11 w-11 sm:h-9 sm:w-9 p-0 rounded-input leading-[1.4]',
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'secondary',
      size = 'md',
      loading = false,
      actionState,
      icon,
      active = false,
      disabled,
      className = '',
      type = 'button',
      children,
      ...rest
    },
    ref
  ) => {
    const resolvedState: ButtonActionState = loading ? 'loading' : (actionState ?? 'idle');
    const isBusy = resolvedState === 'loading';

    const activeClasses = active
      ? 'bg-[var(--accent-soft)] text-[var(--accent)] border-[var(--accent)]/40'
      : '';

    const statusClasses =
      resolvedState === 'success'
        ? '!border-[var(--status-ok-dot)]/40 !text-[var(--status-ok-fg)]'
        : resolvedState === 'error'
          ? '!border-[var(--status-bad-dot)]/40 !text-[var(--status-bad-fg)]'
          : '';

    const renderedIcon =
      resolvedState === 'loading' ? (
        <Loader2 className="h-3.5 w-3.5 shrink-0 anim-spin" aria-hidden="true" />
      ) : resolvedState === 'success' ? (
        <Check className="h-3.5 w-3.5 shrink-0 text-[var(--status-ok-fg)]" aria-hidden="true" />
      ) : resolvedState === 'error' ? (
        <AlertCircle className="h-3.5 w-3.5 shrink-0 text-[var(--status-bad-fg)]" aria-hidden="true" />
      ) : (
        icon
      );

    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || isBusy}
        aria-busy={isBusy || undefined}
        className={[
          'inline-flex items-center justify-center whitespace-nowrap select-none touch-manipulation box-border',
          'transition-[background-color,border-color,color,transform] duration-100 ease-out active:scale-[0.98]',
          'focus-ring disabled:opacity-50 disabled:pointer-events-none',
          VARIANT_CLASSES[variant],
          SIZE_CLASSES[size],
          active ? activeClasses : '',
          statusClasses,
          className,
        ].join(' ')}
        {...rest}
      >
        {renderedIcon}
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';
