import React from 'react';

export interface SurfaceCardProps extends React.HTMLAttributes<HTMLElement> {
  as?: 'section' | 'div' | 'aside';
  padded?: boolean;
}

export const SurfaceCard = React.forwardRef<HTMLElement, SurfaceCardProps>(
  ({ as: Tag = 'section', padded = false, className = '', children, ...rest }, ref) => {
    const classes = [
      'rounded-card bg-[var(--surface-solid)] border border-[var(--border-hairline)]',
      padded ? 'p-4 sm:p-5' : '',
      className,
    ].join(' ');

    if (Tag === 'aside') {
      return (
        <aside ref={ref} className={classes} {...rest}>
          {children}
        </aside>
      );
    }
    if (Tag === 'div') {
      return (
        <div ref={ref as React.Ref<HTMLDivElement>} className={classes} {...rest}>
          {children}
        </div>
      );
    }
    return (
      <section ref={ref} className={classes} {...rest}>
        {children}
      </section>
    );
  }
);

SurfaceCard.displayName = 'SurfaceCard';

export interface SectionHeaderProps {
  title: string;
  context?: string;
  action?: React.ReactNode;
  className?: string;
}

export function SectionHeader({ title, context, action, className = '' }: SectionHeaderProps) {
  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-hairline)] ${className}`}
    >
      <div className="min-w-0">
        <h2 className="text-[15px] font-semibold leading-[1.3] text-[var(--ink-primary)]">
          {title}
        </h2>
        {context && (
          <p className="mt-0.5 text-xs text-[var(--ink-muted)] tabular-nums">{context}</p>
        )}
      </div>
      {action && <div className="flex items-center gap-2 shrink-0">{action}</div>}
    </div>
  );
}
