import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  leadingIcon?: React.ReactNode;
  trailing?: React.ReactNode;
  wrapperClassName?: string;
}

/**
 * Shared Input matching exact toolbar height parity (h-11 sm:h-9) and
 * enforcing text-base sm:text-sm to prevent iOS Safari focus auto-zoom.
 */
export const Input = React.forwardRef<HTMLInputElement, InputProps>(function Input(
  { leadingIcon, trailing, wrapperClassName = '', className = '', ...rest },
  ref,
) {
  return (
    <div className={`relative flex items-center ${wrapperClassName}`}>
      {leadingIcon && (
        <span className="pointer-events-none absolute left-3 text-ink-muted flex items-center">
          {leadingIcon}
        </span>
      )}
      <input
        ref={ref}
        className={[
          'h-11 sm:h-9 w-full rounded-control border border-line-strong bg-surface text-base sm:text-sm text-ink placeholder:text-ink-muted/80 leading-[1.4]',
          'transition-colors duration-150 hover:border-ink/45 focus:outline-none focus:border-kiln focus:ring-2 focus:ring-kiln/20',
          leadingIcon ? 'pl-9' : 'pl-3',
          trailing ? 'pr-9' : 'pr-3',
          className,
        ].join(' ')}
        {...rest}
      />
      {trailing && <span className="absolute right-1.5 flex items-center">{trailing}</span>}
    </div>
  );
});
