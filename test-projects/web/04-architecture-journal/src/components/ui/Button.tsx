import React from 'react';
import { AlertCircle, Check, Loader2 } from 'lucide-react';

export type ButtonActionState = 'idle' | 'loading' | 'success' | 'error';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'default' | 'compact';
  actionState?: ButtonActionState;
  icon?: React.ReactNode;
}

const VARIANT_CLASSES: Record<NonNullable<ButtonProps['variant']>, string> = {
  primary:
    'bg-ink-primary text-paper-mount border border-ink-primary hover:bg-laterite hover:border-laterite',
  secondary:
    'bg-paper-mount text-ink-primary border border-strong hover:border-ink-primary hover:bg-paper-folio',
  ghost:
    'bg-transparent text-ink-secondary border border-transparent hover:text-ink-primary hover:bg-paper-folio',
};

const SIZE_CLASSES: Record<NonNullable<ButtonProps['size']>, string> = {
  default: 'min-w-[44px] sm:min-w-0 h-11 sm:h-9 px-3.5 text-base sm:text-sm',
  compact: 'min-w-[44px] sm:min-w-0 h-11 sm:h-8 px-2.5 text-base sm:text-xs',
};

export const Button: React.FC<ButtonProps> = ({
  variant = 'secondary',
  size = 'default',
  actionState = 'idle',
  icon,
  children,
  className = '',
  disabled,
  type = 'button',
  ...rest
}) => {
  const isBusy = actionState === 'loading';

  const renderIconSlot = () => {
    if (!icon && actionState === 'idle') return null;

    return (
      <span className="relative inline-flex h-4 w-4 shrink-0 items-center justify-center">
        <span
          className={`absolute inset-0 inline-flex items-center justify-center transition-[transform,opacity] duration-150 ${
            actionState === 'idle' ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
          }`}
        >
          {icon}
        </span>
        <span
          className={`absolute inset-0 inline-flex items-center justify-center transition-[transform,opacity] duration-150 ${
            actionState === 'loading' ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
          }`}
        >
          {actionState === 'loading' && (
            <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.5} aria-hidden="true" />
          )}
        </span>
        <span
          className={`absolute inset-0 inline-flex items-center justify-center transition-[transform,opacity] duration-150 ${
            actionState === 'success' ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
          }`}
        >
          <Check
            className={`h-3.5 w-3.5 ${variant === 'primary' ? 'text-paper-mount' : 'text-laterite'}`}
            strokeWidth={1.75}
            aria-hidden="true"
          />
        </span>
        <span
          className={`absolute inset-0 inline-flex items-center justify-center transition-[transform,opacity] duration-150 ${
            actionState === 'error' ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
          }`}
        >
          <AlertCircle className="h-3.5 w-3.5 text-laterite" strokeWidth={1.6} aria-hidden="true" />
        </span>
      </span>
    );
  };

  return (
    <button
      type={type}
      disabled={disabled || isBusy}
      aria-busy={isBusy || undefined}
      className={`inline-flex items-center justify-center gap-2 rounded-[4px] font-medium leading-[1.4] py-1.5 whitespace-nowrap select-none transition-colors duration-150 active:scale-[0.985] disabled:opacity-55 disabled:pointer-events-none ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...rest}
    >
      {renderIconSlot()}
      {children && <span>{children}</span>}
    </button>
  );
};
