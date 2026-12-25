import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { copyTextToClipboard } from './clipboard';
import { cn } from './cn';

export interface CopyableValueProps {
  value: string;
  label?: React.ReactNode;
  mono?: boolean;
  tone?: 'light' | 'dark';
  compact?: boolean;
  ariaLabel?: string;
  className?: string;
}

/**
 * Clean selective click-to-copy token.
 * Zero background fill/circle behind the copy icon on hover, zero badge/toast spam:
 * clicking morphs ONLY the icon itself (Copy -> Check for 1.2s).
 */
export function CopyableValue({
  value,
  label,
  mono = true,
  tone = 'light',
  compact = false,
  ariaLabel,
  className,
}: CopyableValueProps) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const ok = await copyTextToClipboard(value);
    if (!ok) return;
    setCopied(true);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied(false), 1200);
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={ariaLabel ?? `Sao chép ${value}`}
      title="Sao chép"
      className={cn(
        'group inline-flex items-center gap-1.5 rounded-[4px] bg-transparent border-0 p-0 max-w-full leading-[1.4]',
        'transition-opacity duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal',
        compact ? 'min-h-[44px] sm:min-h-[28px] text-xs' : 'min-h-[44px] sm:min-h-[30px] text-[13px]',
        mono && 'font-mono tabular-nums',
        tone === 'dark' ? 'text-ink-on-dark' : 'text-inherit',
        className,
      )}
    >
      <span className="truncate">{label ?? value}</span>
      <span className="inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center" aria-hidden="true">
        {copied ? (
          <Check
            className={cn('h-3.5 w-3.5', tone === 'dark' ? 'text-[#86EFAC]' : 'text-[#166534]')}
          />
        ) : (
          <Copy
            className={cn(
              'h-3.5 w-3.5 opacity-55 transition-opacity duration-150 group-hover:opacity-100',
              tone === 'dark' ? 'text-ink-on-dark-muted group-hover:text-ink-on-dark' : 'text-ink-secondary group-hover:text-ink',
            )}
          />
        )}
      </span>
    </button>
  );
}
