import React from 'react';

export interface FieldProps {
  label: string;
  htmlFor: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
  className?: string;
}

export function Field({ label, htmlFor, hint, error, children, className = '' }: FieldProps) {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={htmlFor} className="text-xs font-medium text-[var(--ink-secondary)]">
          {label}
        </label>
        {hint && (
          <span className="font-mono text-[11px] text-[var(--ink-muted)] tabular-nums">{hint}</span>
        )}
      </div>
      {children}
      {error && (
        <p role="alert" className="text-xs text-[var(--status-bad-fg)]">
          {error}
        </p>
      )}
    </div>
  );
}

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className = '', ...rest }, ref) => (
    <input
      ref={ref}
      className={[
        'w-full h-11 sm:h-9 px-3 rounded-input box-border',
        'text-base sm:text-sm leading-[1.4] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]',
        'bg-[var(--surface-solid)] border border-[var(--border-hairline)]',
        'transition-colors duration-100 hover:border-[var(--border-strong)] focus:border-[var(--accent)] focus-ring',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        className,
      ].join(' ')}
      {...rest}
    />
  )
);
Input.displayName = 'Input';

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className = '', ...rest }, ref) => (
  <textarea
    ref={ref}
    className={[
      'w-full px-3 py-2.5 rounded-input',
      'text-base sm:text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]',
      'bg-[var(--surface-solid)] border border-[var(--border-hairline)]',
      'transition-colors duration-100 hover:border-[var(--border-strong)] focus:border-[var(--accent)] focus-ring',
      'disabled:opacity-50 disabled:cursor-not-allowed',
      className,
    ].join(' ')}
    {...rest}
  />
));
Textarea.displayName = 'Textarea';

export interface RangeSliderProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  trackBackground: string;
}

export function RangeSlider({ trackBackground, className = '', style, ...rest }: RangeSliderProps) {
  return (
    <div className="relative flex items-center">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 h-2 rounded-full border border-[var(--border-hairline)]"
        style={{ background: trackBackground }}
      />
      <input
        type="range"
        className={`luma-slider relative z-10 ${className}`}
        style={{ ...style, background: 'transparent' }}
        {...rest}
      />
    </div>
  );
}
