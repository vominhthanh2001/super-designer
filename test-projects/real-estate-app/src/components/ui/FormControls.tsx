import React from 'react';

const controlBase =
  'w-full rounded-input border bg-surface text-ink text-base sm:text-sm transition-colors duration-150 ' +
  'placeholder:text-ink-muted focus:border-forest focus:outline-none focus:ring-1 focus:ring-forest ' +
  'disabled:bg-sunken disabled:text-ink-muted disabled:cursor-not-allowed';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ invalid = false, className = '', ...props }, ref) => (
    <input
      ref={ref}
      aria-invalid={invalid || undefined}
      className={[
        controlBase,
        'h-11 sm:h-9 px-3 py-1.5 leading-[1.4]',
        invalid ? 'border-status-bad focus:border-status-bad focus:ring-status-bad' : 'border-hairline hover:border-hairline-strong',
        className,
      ].join(' ')}
      {...props}
    />
  ),
);
Input.displayName = 'Input';

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ invalid = false, className = '', ...props }, ref) => (
    <textarea
      ref={ref}
      aria-invalid={invalid || undefined}
      className={[
        controlBase,
        'px-3 py-2.5 leading-relaxed resize-y',
        invalid ? 'border-status-bad focus:border-status-bad focus:ring-status-bad' : 'border-hairline hover:border-hairline-strong',
        className,
      ].join(' ')}
      {...props}
    />
  ),
);
Textarea.displayName = 'Textarea';

export interface FieldProps {
  label: string;
  htmlFor: string;
  error?: string;
  hint?: string;
  className?: string;
  children: React.ReactNode;
}

export function Field({ label, htmlFor, error, hint, className = '', children }: FieldProps) {
  return (
    <div className={`space-y-1.5 ${className}`}>
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={htmlFor} className="text-xs font-medium text-ink-secondary leading-[1.4]">
          {label}
        </label>
        {hint && !error ? (
          <span className="text-xs text-ink-muted leading-[1.3]">{hint}</span>
        ) : null}
      </div>
      {children}
      {error ? (
        <p role="alert" className="text-xs font-medium text-status-bad leading-[1.35]">
          {error}
        </p>
      ) : null}
    </div>
  );
}
