import React from 'react';
import { AlertCircle, Check, Loader2 } from 'lucide-react';

export type ButtonVariant = 'primary' | 'accent' | 'secondary' | 'dark' | 'ghost' | 'danger';
export type ButtonActionState = 'idle' | 'loading' | 'success' | 'error';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: 'md' | 'icon';
  icon?: React.ReactNode;
  actionState?: ButtonActionState;
  successLabel?: string;
  loadingLabel?: string;
  errorLabel?: string;
  fullWidth?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-graphite text-graphite-ink border border-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.10)] hover:bg-graphite-elev active:scale-[0.98]',
  accent:
    'bg-gradient-to-b from-[#E19744] to-[#C67626] text-[#12151A] font-semibold border border-[#A6601C]/50 shadow-[inset_0_1px_0_rgba(255,255,255,0.28)] hover:from-[#E7A050] hover:to-[#CE7D2B] active:scale-[0.98]',
  secondary:
    'bg-card text-ink border border-line-strong hover:bg-subtle active:scale-[0.98]',
  dark:
    'bg-[#1C2028] text-graphite-ink border border-white/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] hover:bg-[#252A35] active:scale-[0.98]',
  ghost:
    'bg-transparent text-ink-secondary border border-transparent hover:bg-subtle hover:text-ink active:scale-[0.98]',
  danger:
    'bg-[#9E2A2B] text-[#FCFBF8] border border-[#7E1F20] hover:bg-[#8A2223] active:scale-[0.98]',
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'secondary',
    size = 'md',
    icon,
    actionState = 'idle',
    successLabel,
    loadingLabel,
    errorLabel,
    fullWidth = false,
    disabled,
    className = '',
    children,
    type = 'button',
    ...rest
  },
  ref
) {
  const isBusy = actionState === 'loading';

  const renderIconSlot = () => {
    if (!icon && actionState === 'idle') return null;
    return (
      <span className="relative inline-flex items-center justify-center w-4 h-4 shrink-0">
        {actionState === 'loading' ? (
          <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.6} aria-hidden="true" />
        ) : actionState === 'success' ? (
          <Check className="w-4 h-4" strokeWidth={1.8} aria-hidden="true" />
        ) : actionState === 'error' ? (
          <AlertCircle className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
        ) : (
          icon
        )}
      </span>
    );
  };

  const labelContent =
    actionState === 'loading' && loadingLabel
      ? loadingLabel
      : actionState === 'success' && successLabel
      ? successLabel
      : actionState === 'error' && errorLabel
      ? errorLabel
      : children;

  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || isBusy}
      className={[
        'inline-flex items-center justify-center gap-2 rounded-[10px] font-medium text-[14px] leading-[1.4]',
        'transition-[transform,background-color,border-color,color,opacity] duration-150',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-1 focus-visible:ring-offset-canvas',
        'disabled:opacity-55 disabled:pointer-events-none select-none',
        size === 'icon' ? 'h-11 w-11 min-h-[44px] min-w-[44px] p-0' : 'h-11 min-h-[44px] min-w-[44px] px-3.5 py-1.5',
        fullWidth ? 'w-full' : '',
        VARIANT_CLASSES[variant],
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {renderIconSlot()}
      {labelContent && <span className="truncate">{labelContent}</span>}
    </button>
  );
});
