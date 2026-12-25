import React from 'react';
import { AlertCircle, Check, Loader2 } from 'lucide-react';

export type ButtonActionState = 'idle' | 'loading' | 'success' | 'error';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'md' | 'sm';
  icon?: React.ReactNode;
  actionState?: ButtonActionState;
  active?: boolean;
}

const VARIANT_CLASSES: Record<NonNullable<ButtonProps['variant']>, string> = {
  primary: 'bg-accent text-white border border-accent hover:bg-accent-hover disabled:bg-ink-3 disabled:border-ink-3',
  secondary:
    'bg-surface text-ink border border-line hover:border-line-strong hover:bg-subtle disabled:text-ink-3 disabled:bg-subtle',
  ghost: 'bg-transparent text-ink-2 border border-transparent hover:bg-subtle hover:text-ink disabled:text-ink-3',
  danger: 'bg-bad-bg text-bad-ink border border-bad-line hover:bg-red-100 disabled:opacity-60',
};

const SIZE_CLASSES: Record<NonNullable<ButtonProps['size']>, string> = {
  md: 'h-11 sm:h-9 px-3 text-[13px] gap-1.5',
  sm: 'h-11 sm:h-8 px-2.5 text-[12px] gap-1.5',
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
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
  },
  ref,
) {
  const isBusy = actionState === 'loading';
  const renderedIcon =
    actionState === 'loading' ? (
      <Loader2 className="w-3.5 h-3.5 shrink-0 spin-once-or-busy" aria-hidden="true" />
    ) : actionState === 'success' ? (
      <Check className="w-3.5 h-3.5 shrink-0 text-ok-ink" aria-hidden="true" />
    ) : actionState === 'error' ? (
      <AlertCircle className="w-3.5 h-3.5 shrink-0 text-bad-ink" aria-hidden="true" />
    ) : (
      icon
    );

  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || isBusy}
      className={[
        'inline-flex items-center justify-center rounded-md font-medium whitespace-nowrap shrink-0 leading-[1.45] py-1',
        'transition-colors duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 focus-visible:ring-offset-1',
        'disabled:cursor-not-allowed disabled:opacity-65',
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        active ? 'border-accent text-accent bg-accent-soft hover:bg-accent-soft' : '',
        className,
      ].join(' ')}
      {...rest}
    >
      {renderedIcon && <span className="inline-flex items-center justify-center shrink-0 icon-morph">{renderedIcon}</span>}
      {children}
    </button>
  );
});
