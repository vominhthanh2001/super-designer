import React from 'react';

interface SkeletonProps {
  className?: string;
  style?: React.CSSProperties;
}

export const Skeleton: React.FC<SkeletonProps> = ({ className = '', style }) => (
  <div className={`skeleton-bar ${className}`} style={style} aria-hidden="true" />
);

interface StatePanelProps {
  icon: React.ReactNode;
  title: string;
  description: React.ReactNode;
  actions?: React.ReactNode;
  dashed?: boolean;
  alert?: boolean;
  dangerBorder?: boolean;
}

export const StatePanel: React.FC<StatePanelProps> = ({
  icon,
  title,
  description,
  actions,
  dashed = false,
  alert = false,
  dangerBorder = false,
}) => (
  <div
    className={`flex min-h-[280px] flex-col items-center justify-center rounded-card border bg-surface px-6 py-12 text-center ${
      dangerBorder
        ? 'border-bad/25'
        : dashed
        ? 'border-dashed border-line-strong'
        : 'border-line'
    }`}
    role={alert ? 'alert' : undefined}
  >
    {icon}
    <h3 className="mt-3 text-base font-semibold text-ink">{title}</h3>
    <p className="mt-1 max-w-md text-sm text-ink-muted">{description}</p>
    {actions && <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">{actions}</div>}
  </div>
);
