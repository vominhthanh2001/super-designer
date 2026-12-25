import React from 'react';
import { cn } from './cn';

export interface SurfaceCardProps extends React.HTMLAttributes<HTMLDivElement> {
  tone?: 'surface' | 'obsidian';
}

export function SurfaceCard({ className, tone = 'surface', ...props }: SurfaceCardProps) {
  return (
    <div
      className={cn(
        'rounded-card border',
        tone === 'obsidian' ? 'bg-obsidian border-obsidian-line text-ink-on-dark' : 'bg-surface border-line text-ink',
        className,
      )}
      {...props}
    />
  );
}

export interface SectionHeaderProps {
  index?: string;
  title: string;
  meta?: string;
  action?: React.ReactNode;
  tone?: 'light' | 'dark';
  className?: string;
}

export function SectionHeader({ index, title, meta, action, tone = 'light', className }: SectionHeaderProps) {
  return (
    <div className={cn('flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between', className)}>
      <div className="min-w-0">
        {index && (
          <span
            className={cn(
              'block font-mono text-xs font-medium tracking-[0.06em] uppercase tabular-nums mb-1.5',
              tone === 'dark' ? 'text-ink-on-dark-muted' : 'text-ink-secondary',
            )}
          >
            {index}
          </span>
        )}
        <h2
          className={cn(
            'text-2xl sm:text-[32px] font-semibold tracking-[-0.02em] leading-[1.24]',
            tone === 'dark' ? 'text-ink-on-dark' : 'text-ink',
          )}
        >
          {title}
        </h2>
      </div>
      {(action || meta) && (
        <div className="flex items-center gap-3 shrink-0">
          {meta && (
            <span
              className={cn(
                'font-mono text-xs tabular-nums',
                tone === 'dark' ? 'text-ink-on-dark-muted' : 'text-ink-secondary',
              )}
            >
              {meta}
            </span>
          )}
          {action}
        </div>
      )}
    </div>
  );
}
