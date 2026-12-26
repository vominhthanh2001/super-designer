import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AlertCircle, Check, Loader2 } from 'lucide-react';

export type ButtonActionState = 'idle' | 'loading' | 'success' | 'error';

export function useActionMorph() {
  const [state, setState] = useState<ButtonActionState>('idle');
  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const trigger = useCallback(
    (onCommit?: () => boolean | void, durationMs = 340) => {
      if (state === 'loading') return;
      clearTimers();
      setState('loading');
      const t1 = window.setTimeout(() => {
        const result = onCommit ? onCommit() : true;
        if (result === false) {
          setState('error');
          const tErr = window.setTimeout(() => setState('idle'), 1600);
          timersRef.current.push(tErr);
        } else {
          setState('success');
          const tOk = window.setTimeout(() => setState('idle'), 1200);
          timersRef.current.push(tOk);
        }
      }, durationMs);
      timersRef.current.push(t1);
    },
    [clearTimers, state]
  );

  return { state, trigger };
}

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'md' | 'sm';
  icon?: React.ReactNode;
  actionState?: ButtonActionState;
}

const VARIANT_CLASSES: Record<NonNullable<ButtonProps['variant']>, string> = {
  primary:
    'bg-clinical text-surface border border-clinical hover:bg-clinical-hover disabled:opacity-50',
  secondary:
    'bg-surface text-ink-primary border border-line hover:bg-subtle hover:border-line-strong disabled:opacity-50',
  ghost:
    'bg-transparent text-ink-secondary border border-transparent hover:bg-band hover:text-ink-primary disabled:opacity-50',
  danger:
    'bg-status-badBg text-status-badInk border border-status-badBorder hover:bg-[#F9D9D5] disabled:opacity-50',
};

const SIZE_CLASSES: Record<NonNullable<ButtonProps['size']>, string> = {
  md: 'h-11 min-w-[44px] sm:h-9 sm:min-w-0 px-3.5 text-sm',
  sm: 'h-11 min-w-[44px] sm:h-8 sm:min-w-0 px-2.5 text-xs',
};

export const Button: React.FC<ButtonProps> = ({
  variant = 'secondary',
  size = 'md',
  icon,
  actionState = 'idle',
  disabled,
  className = '',
  children,
  type = 'button',
  ...rest
}) => {
  const isBusy = actionState === 'loading';

  const renderIconSlot = () => {
    if (!icon && actionState === 'idle') return null;
    return (
      <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center" aria-hidden="true">
        {actionState === 'loading' ? (
          <Loader2 className="h-4 w-4 inst-spinner" strokeWidth={1.5} />
        ) : actionState === 'success' ? (
          <Check className="h-4 w-4 text-current" strokeWidth={1.75} />
        ) : actionState === 'error' ? (
          <AlertCircle className="h-4 w-4 text-status-badInk" strokeWidth={1.5} />
        ) : (
          icon
        )}
      </span>
    );
  };

  return (
    <button
      type={type}
      disabled={disabled || isBusy}
      aria-busy={isBusy || undefined}
      className={`inline-flex items-center justify-center gap-1.5 rounded-[6px] font-medium leading-[1.4] py-1.5 whitespace-nowrap select-none transition-colors duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clinical/40 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...rest}
    >
      {renderIconSlot()}
      {children && <span>{children}</span>}
    </button>
  );
};

interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  variant?: 'secondary' | 'ghost';
  size?: 'md' | 'sm';
  actionState?: ButtonActionState;
  icon: React.ReactNode;
}

export const IconButton: React.FC<IconButtonProps> = ({
  label,
  variant = 'ghost',
  size = 'md',
  actionState = 'idle',
  icon,
  disabled,
  className = '',
  type = 'button',
  ...rest
}) => {
  const isBusy = actionState === 'loading';
  const dim = size === 'md' ? 'h-11 w-11 sm:h-9 sm:w-9' : 'h-11 w-11 sm:h-8 sm:w-8';

  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      disabled={disabled || isBusy}
      className={`inline-flex items-center justify-center rounded-[6px] transition-colors duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clinical/40 ${VARIANT_CLASSES[variant]} ${dim} ${className}`}
      {...rest}
    >
      {actionState === 'loading' ? (
        <Loader2 className="h-4 w-4 inst-spinner" strokeWidth={1.5} />
      ) : actionState === 'success' ? (
        <Check className="h-4 w-4 text-clinical" strokeWidth={1.75} />
      ) : actionState === 'error' ? (
        <AlertCircle className="h-4 w-4 text-status-badInk" strokeWidth={1.5} />
      ) : (
        icon
      )}
    </button>
  );
};
