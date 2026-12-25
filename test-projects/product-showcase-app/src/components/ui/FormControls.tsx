import React from 'react';
import { cn } from './cn';

const controlBase =
  'w-full rounded-input border bg-surface px-3.5 text-base sm:text-sm text-ink placeholder:text-[#6B685F] ' +
  'transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal focus-visible:border-signal ' +
  'disabled:opacity-55 disabled:bg-[#ECEAE4] disabled:cursor-not-allowed';

export interface FieldProps {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  className?: string;
  children: React.ReactNode;
}

export function Field({ id, label, hint, error, required, className, children }: FieldProps) {
  return (
    <div className={cn('space-y-1.5', className)}>
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-sm font-medium text-ink leading-snug">
          {label}
          {required && <span className="ml-0.5 text-signal-text" aria-hidden="true">*</span>}
        </label>
        {hint && !error && <span className="text-xs text-ink-secondary">{hint}</span>}
      </div>
      {children}
      {error && (
        <p id={`${id}-error`} role="alert" className="text-xs font-medium text-[#991B1B] leading-snug">
          {error}
        </p>
      )}
    </div>
  );
}

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(({ className, hasError, ...props }, ref) => (
  <input
    ref={ref}
    aria-invalid={hasError || undefined}
    className={cn(
      controlBase,
      'h-11 sm:h-9 py-1.5 leading-[1.4]',
      hasError ? 'border-[#991B1B] focus-visible:ring-[#991B1B]' : 'border-line-strong hover:border-ink/40',
      className,
    )}
    {...props}
  />
));

Input.displayName = 'Input';

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  hasError?: boolean;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, hasError, rows = 3, ...props }, ref) => (
    <textarea
      ref={ref}
      rows={rows}
      aria-invalid={hasError || undefined}
      className={cn(
        controlBase,
        'py-2.5 leading-relaxed resize-y min-h-[88px]',
        hasError ? 'border-[#991B1B] focus-visible:ring-[#991B1B]' : 'border-line-strong hover:border-ink/40',
        className,
      )}
      {...props}
    />
  ),
);

Textarea.displayName = 'Textarea';
