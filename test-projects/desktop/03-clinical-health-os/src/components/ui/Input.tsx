import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  leadingIcon?: React.ReactNode;
  trailingHint?: React.ReactNode;
  wrapperClassName?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ leadingIcon, trailingHint, wrapperClassName = '', className = '', ...rest }, ref) => {
    return (
      <div className={`relative flex items-center ${wrapperClassName}`}>
        {leadingIcon && (
          <span
            className="pointer-events-none absolute left-2.5 flex items-center text-ink-muted"
            aria-hidden="true"
          >
            {leadingIcon}
          </span>
        )}
        <input
          ref={ref}
          className={`h-11 sm:h-9 w-full rounded-[6px] border border-line bg-surface text-base sm:text-sm leading-[1.4] text-ink-primary placeholder:text-ink-muted transition-colors duration-150 hover:border-line-strong focus:border-clinical focus:outline-none focus:ring-2 focus:ring-clinical/20 ${
            leadingIcon ? 'pl-8' : 'pl-3'
          } ${trailingHint ? 'pr-12' : 'pr-3'} ${className}`}
          {...rest}
        />
        {trailingHint && (
          <span
            className="pointer-events-none absolute right-2 flex items-center text-[11px] text-ink-muted"
            aria-hidden="true"
          >
            {trailingHint}
          </span>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
