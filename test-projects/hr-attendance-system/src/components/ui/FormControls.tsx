import React from 'react';

const BASE_FIELD =
  'h-11 rounded-input border border-line-strong bg-surface py-1.5 text-base leading-[1.4] text-ink placeholder:text-ink-muted focus:border-accent sm:h-9 sm:text-sm';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className = '', hasError, ...props }, ref) => (
    <input
      ref={ref}
      aria-invalid={hasError || undefined}
      className={`${BASE_FIELD} px-3 ${hasError ? 'border-bad focus:border-bad' : ''} ${className}`}
      {...props}
    />
  )
);
Input.displayName = 'Input';
