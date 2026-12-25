import React from 'react';
import { Button } from './Button';

export interface StatePanelProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  actionLoading?: boolean;
  secondaryLabel?: string;
  onSecondary?: () => void;
  tone?: 'neutral' | 'warn' | 'bad';
  className?: string;
}

export function StatePanel({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  actionLoading = false,
  secondaryLabel,
  onSecondary,
  tone = 'neutral',
  className = '',
}: StatePanelProps) {
  const iconColor =
    tone === 'bad'
      ? 'text-[var(--status-bad-fg)]'
      : tone === 'warn'
        ? 'text-[var(--status-warn-fg)]'
        : 'text-[var(--ink-muted)]';

  return (
    <div
      className={`flex flex-col items-center justify-center text-center px-6 py-10 gap-3 ${className}`}
    >
      <div className={iconColor} aria-hidden="true">
        {icon}
      </div>
      <div className="max-w-sm space-y-1">
        <p className="text-sm font-semibold leading-[1.35] text-[var(--ink-primary)]">{title}</p>
        <p className="text-xs leading-[1.5] text-[var(--ink-muted)]">{description}</p>
      </div>
      {(actionLabel || secondaryLabel) && (
        <div className="mt-1 flex flex-wrap items-center justify-center gap-2">
          {actionLabel && onAction && (
            <Button variant="primary" size="sm" loading={actionLoading} onClick={onAction}>
              {actionLabel}
            </Button>
          )}
          {secondaryLabel && onSecondary && (
            <Button variant="secondary" size="sm" onClick={onSecondary}>
              {secondaryLabel}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
