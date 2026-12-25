import type { LucideIcon } from 'lucide-react';
import { Button } from './Button';

export interface StatePanelProps {
  icon: LucideIcon;
  title: string;
  description: string;
  tone?: 'neutral' | 'error' | 'locked';
  actionLabel?: string;
  onAction?: () => void;
  secondaryLabel?: string;
  onSecondaryAction?: () => void;
  compact?: boolean;
}

export function StatePanel({
  icon: Icon,
  title,
  description,
  tone = 'neutral',
  actionLabel,
  onAction,
  secondaryLabel,
  onSecondaryAction,
  compact = false,
}: StatePanelProps) {
  const iconTone =
    tone === 'error'
      ? 'text-status-bad'
      : tone === 'locked'
        ? 'text-status-warn'
        : 'text-ink-muted';

  return (
    <div
      className={[
        'flex flex-col items-center justify-center text-center rounded-card border border-hairline bg-surface',
        compact ? 'px-5 py-8' : 'px-6 py-14',
      ].join(' ')}
    >
      <Icon className={`h-6 w-6 mb-3 ${iconTone}`} strokeWidth={1.75} aria-hidden="true" />
      <h3 className="text-sm font-semibold text-ink leading-[1.35]">{title}</h3>
      <p className="mt-1.5 max-w-[36ch] text-sm text-ink-secondary leading-[1.5]">
        {description}
      </p>
      {actionLabel || secondaryLabel ? (
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          {actionLabel && onAction ? (
            <Button variant={tone === 'error' ? 'primary' : 'primary'} size="sm" onClick={onAction}>
              {actionLabel}
            </Button>
          ) : null}
          {secondaryLabel && onSecondaryAction ? (
            <Button variant="secondary" size="sm" onClick={onSecondaryAction}>
              {secondaryLabel}
            </Button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
