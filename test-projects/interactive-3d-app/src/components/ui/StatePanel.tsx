import React from 'react';
import { Button } from './Button';

export interface StatePanelProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  secondaryLabel?: string;
  onSecondaryAction?: () => void;
  tone?: 'neutral' | 'warn' | 'bad';
  className?: string;
}

const TONE_BORDER = {
  neutral: 'border-studio-border text-ink-secondary',
  warn: 'border-[#F59E0B]/40 text-[#FCD34D]',
  bad: 'border-[#EF4444]/40 text-[#FCA5A5]',
};

export function StatePanel({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  secondaryLabel,
  onSecondaryAction,
  tone = 'neutral',
  className = '',
}: StatePanelProps) {
  return (
    <div
      role={tone === 'bad' ? 'alert' : 'status'}
      className={`flex max-w-sm flex-col items-center rounded-card border bg-studio-panel p-6 text-center ${TONE_BORDER[tone]} ${className}`}
    >
      <div className="mb-3 flex items-center justify-center text-current">{icon}</div>
      <h3 className="text-sm font-semibold leading-[1.35] text-ink-primary">{title}</h3>
      <p className="mt-1.5 text-xs leading-[1.5] text-ink-secondary">{description}</p>
      {(actionLabel || secondaryLabel) && (
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          {actionLabel && onAction && (
            <Button variant="primary" size="sm" onClick={onAction}>
              {actionLabel}
            </Button>
          )}
          {secondaryLabel && onSecondaryAction && (
            <Button variant="secondary" size="sm" onClick={onSecondaryAction}>
              {secondaryLabel}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
