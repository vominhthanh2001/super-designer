import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { AlertCircle, Check, Loader2 } from 'lucide-react';

export type ButtonActionState = 'idle' | 'loading' | 'success' | 'error';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'md' | 'sm';
  icon?: ReactNode;
  actionState?: ButtonActionState;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<NonNullable<ButtonProps['variant']>, string> = {
  primary:
    'bg-tube text-canvas font-medium border border-tube-bright/50 hover:bg-tube-bright active:scale-[0.98]',
  secondary:
    'bg-surface-elevated text-ink-primary font-medium border border-[rgba(255,255,255,0.12)] hover:bg-surface-hover hover:border-[rgba(255,255,255,0.2)] active:scale-[0.98]',
  ghost:
    'bg-transparent text-ink-secondary font-medium border border-transparent hover:text-ink-primary hover:bg-surface-elevated/70 active:scale-[0.98]',
};

const SIZE_CLASSES: Record<NonNullable<ButtonProps['size']>, string> = {
  md: 'min-h-[44px] min-w-[44px] h-11 sm:min-h-0 sm:min-w-0 sm:h-9 px-4 text-sm',
  sm: 'min-h-[44px] min-w-[44px] h-11 sm:min-h-0 sm:min-w-0 sm:h-8 px-3 text-[13px]',
};

export function Button({
  variant = 'secondary',
  size = 'md',
  icon,
  actionState = 'idle',
  disabled,
  className = '',
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  const hasIconSlot = Boolean(icon) || actionState !== 'idle';
  const isBusy = actionState === 'loading';

  return (
    <button
      type={type}
      disabled={disabled || isBusy}
      aria-busy={isBusy || undefined}
      className={`inline-flex items-center justify-center gap-2 rounded-[4px] leading-[1.4] py-1.5 whitespace-nowrap transition-[transform,background-color,border-color,color] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tube-bright focus-visible:ring-offset-2 focus-visible:ring-offset-canvas disabled:opacity-55 disabled:pointer-events-none ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...rest}
    >
      {hasIconSlot && (
        <span className="relative inline-flex items-center justify-center w-4 h-4 shrink-0" aria-hidden="true">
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
              <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.6} />
            )}
          </span>
          <span
            className={`absolute inset-0 inline-flex items-center justify-center transition-[transform,opacity] duration-150 ${
              actionState === 'success' ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
            }`}
          >
            <Check className="w-4 h-4" strokeWidth={1.8} strokeLinecap="square" strokeLinejoin="miter" />
          </span>
          <span
            className={`absolute inset-0 inline-flex items-center justify-center transition-[transform,opacity] duration-150 ${
              actionState === 'error' ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
            }`}
          >
            <AlertCircle className="w-4 h-4" strokeWidth={1.6} />
          </span>
        </span>
      )}
      <span>{children}</span>
    </button>
  );
}
