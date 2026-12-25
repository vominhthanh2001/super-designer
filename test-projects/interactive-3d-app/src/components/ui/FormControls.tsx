import React from 'react';

export interface FieldProps {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}

export function Field({ id, label, hint, error, children }: FieldProps) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-xs font-medium text-ink-secondary">
          {label}
        </label>
        {hint && !error && (
          <span className="text-xs text-ink-muted tabular-nums">{hint}</span>
        )}
      </div>
      {children}
      {error && (
        <p role="alert" className="text-xs text-[#FCA5A5]">
          {error}
        </p>
      )}
    </div>
  );
}

const CONTROL_BASE =
  'w-full h-11 sm:h-9 rounded-input border bg-studio-base px-3 py-1 text-base sm:text-sm leading-[1.4] text-ink-primary placeholder:text-ink-muted transition-colors duration-150 ease-micro disabled:opacity-50 disabled:cursor-not-allowed';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ invalid = false, className = '', ...rest }, ref) => (
    <input
      ref={ref}
      aria-invalid={invalid || undefined}
      className={`${CONTROL_BASE} ${
        invalid ? 'border-[#EF4444]' : 'border-studio-border hover:border-studio-border-strong focus:border-accent'
      } ${className}`}
      {...rest}
    />
  )
);
Input.displayName = 'Input';

export interface SliderProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  value: number;
  min?: number;
  max?: number;
}

export function Slider({ value, min = 0, max = 100, className = '', style, ...rest }: SliderProps) {
  const pct = max > min ? Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100)) : 0;
  return (
    <input
      type="range"
      min={min}
      max={max}
      value={value}
      style={{ ...style, ['--slider-pct' as string]: `${pct}%` }}
      className={`studio-slider ${className}`}
      {...rest}
    />
  );
}
