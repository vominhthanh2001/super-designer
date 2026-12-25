import React from 'react';
import { AlertCircle, Inbox, Lock } from 'lucide-react';
import { cn } from './cn';
import { Button } from './Button';

export type StateKind = 'empty' | 'error' | 'locked';

export interface StatePanelProps {
  kind: StateKind;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  secondaryLabel?: string;
  onSecondaryAction?: () => void;
  className?: string;
}

const iconMap: Record<StateKind, React.ElementType> = {
  empty: Inbox,
  error: AlertCircle,
  locked: Lock,
};

export function StatePanel({
  kind,
  title,
  description,
  actionLabel,
  onAction,
  secondaryLabel,
  onSecondaryAction,
  className,
}: StatePanelProps) {
  const Icon = iconMap[kind];
  const iconTone = kind === 'error' ? 'text-[#991B1B]' : 'text-ink-secondary';

  return (
    <div
      role={kind === 'error' ? 'alert' : 'status'}
      className={cn(
        'flex flex-col items-center justify-center rounded-card border border-line bg-surface px-6 py-12 text-center',
        className,
      )}
    >
      <Icon className={cn('h-6 w-6 mb-3', iconTone)} aria-hidden="true" />
      <h3 className="text-base font-semibold leading-snug text-ink">{title}</h3>
      <p className="mt-1.5 max-w-[44ch] text-sm leading-relaxed text-ink-secondary">{description}</p>
      {(actionLabel || secondaryLabel) && (
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
          {actionLabel && onAction && (
            <Button variant={kind === 'error' ? 'primary' : 'secondary'} size="sm" onClick={onAction}>
              {actionLabel}
            </Button>
          )}
          {secondaryLabel && onSecondaryAction && (
            <Button variant="ghost" size="sm" onClick={onSecondaryAction}>
              {secondaryLabel}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
