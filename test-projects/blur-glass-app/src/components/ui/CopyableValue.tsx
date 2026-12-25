import { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { copyTextToClipboard } from '../../utils/clipboard';

export interface CopyableValueProps {
  value: string;
  label?: string;
  display?: string;
  variant?: 'inline' | 'token';
  className?: string;
}

/**
 * Selective one-click copy trigger.
 * Keeps copy icon background completely transparent on hover and morphs ONLY
 * `Copy -> Check` in place for 1.2s (no text badge, no corner toast).
 */
export function CopyableValue({
  value,
  label,
  display,
  variant = 'inline',
  className = '',
}: CopyableValueProps) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const ok = await copyTextToClipboard(value);
    if (!ok) return;
    setCopied(true);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied(false), 1200);
  };

  const baseClass =
    variant === 'token'
      ? 'inline-flex items-center gap-1.5 px-2.5 py-1 min-h-[32px] sm:min-h-[28px] rounded-[6px] border border-[var(--border-hairline)] font-mono text-[11px] leading-[1.4] tabular-nums text-[var(--ink-primary)] max-w-full'
      : 'inline-flex items-center gap-1 py-0.5 leading-[1.4] font-mono tabular-nums whitespace-nowrap';

  return (
    <button
      type="button"
      onClick={handleCopy}
      title={copied ? 'Đã chép' : `Sao chép ${label ?? value}`}
      aria-label={copied ? `Đã chép ${label ?? value}` : `Sao chép ${label ?? value}`}
      className={[
        baseClass,
        'bg-transparent cursor-pointer opacity-80 hover:opacity-100 transition-[opacity,color] duration-120 focus-ring touch-manipulation shrink-0',
        className,
      ].join(' ')}
    >
      <span className={variant === 'token' ? 'truncate' : 'whitespace-nowrap'}>
        {display ?? value}
      </span>
      {copied ? (
        <Check
          aria-hidden="true"
          className="h-3 w-3 shrink-0 text-[var(--status-ok-fg)] transition-transform duration-150 scale-110"
        />
      ) : (
        <Copy
          aria-hidden="true"
          className="h-3 w-3 shrink-0 text-[var(--ink-muted)] opacity-60"
        />
      )}
    </button>
  );
}
