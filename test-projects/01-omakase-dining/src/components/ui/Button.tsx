import React from 'react';
import { AlertCircle, Check, Loader2 } from 'lucide-react';

export type ButtonActionState = 'idle' | 'loading' | 'success' | 'error';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'standard' | 'compact';
  actionState?: ButtonActionState;
  leadingIcon?: React.ReactNode;
  trailingIcon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'standard',
  actionState = 'idle',
  leadingIcon,
  trailingIcon,
  className = '',
  children,
  disabled,
  type = 'button',
  ...rest
}) => {
  const sizeClass =
    size === 'compact'
      ? 'h-11 sm:h-8 px-3.5 text-[13px]'
      : 'h-11 sm:h-9 px-4 text-sm';

  const variantClass =
    variant === 'primary'
      ? 'bg-lacquer text-[#FCFBF8] border border-lacquer hover:bg-lacquer-hover hover:border-lacquer-hover'
      : variant === 'secondary'
      ? 'bg-paper-elevated text-ink-primary border border-hairline-strong hover:border-[#1A1816]/40 hover:bg-[#F3EFE6]'
      : 'bg-transparent text-ink-primary border border-transparent hover:bg-[#1A1816]/[0.05]';

  const isBusy = actionState === 'loading';

  const renderSlotIcon = (fallback: React.ReactNode) => {
    if (actionState === 'loading') {
      return <Loader2 className="h-4 w-4 animate-icon-spin" strokeWidth={1.35} aria-hidden="true" />;
    }
    if (actionState === 'success') {
      return <Check className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />;
    }
    if (actionState === 'error') {
      return <AlertCircle className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />;
    }
    return fallback;
  };

  const hasLeadingMorph = Boolean(leadingIcon) || (!trailingIcon && actionState !== 'idle');
  const hasTrailingMorph = Boolean(trailingIcon);

  return (
    <button
      type={type}
      disabled={disabled || isBusy}
      aria-busy={isBusy || undefined}
      className={[
        'inline-flex items-center justify-center gap-2 rounded-[6px] font-medium whitespace-nowrap select-none',
        'leading-[1.42] py-1.5 focus-editorial active:scale-[0.98]',
        'transition-[transform,background-color,border-color,color,opacity] duration-150',
        'disabled:opacity-50 disabled:pointer-events-none',
        sizeClass,
        variantClass,
        className,
      ].join(' ')}
      {...rest}
    >
      {hasLeadingMorph && (
        <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center">
          {renderSlotIcon(leadingIcon)}
        </span>
      )}
      <span>{children}</span>
      {hasTrailingMorph && (
        <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center">
          {!leadingIcon ? renderSlotIcon(trailingIcon) : trailingIcon}
        </span>
      )}
    </button>
  );
};
