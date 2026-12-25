import React from 'react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  leadingIcon?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ leadingIcon, className = '', ...rest }, ref) => {
    return (
      <div className="relative flex items-center w-full">
        {leadingIcon && (
          <span
            className="pointer-events-none absolute left-3 inline-flex items-center text-ink-subtle"
            aria-hidden="true"
          >
            {leadingIcon}
          </span>
        )}
        <input
          ref={ref}
          className={[
            'h-11 sm:h-9 w-full rounded-md bg-inset border border-line text-ink placeholder:text-ink-subtle',
            'text-base sm:text-[13px] leading-[1.4]',
            leadingIcon ? 'pl-9 pr-3' : 'px-3',
            'transition-colors duration-150 ease-micro hover:border-line-strong focus:border-accent focus:outline-none',
            className,
          ].join(' ')}
          {...rest}
        />
      </div>
    );
  }
);

Input.displayName = 'Input';
