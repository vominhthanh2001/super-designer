import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';

export async function writeClipboardSafe(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below for restricted webview contexts
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-9999px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export interface CopyableValueProps {
  value: string;
  displayValue?: string;
  label?: string;
  className?: string;
  mono?: boolean;
  /** Quietly hide the copy icon until parent `.group` is hovered or button receives keyboard focus. */
  revealOnHover?: boolean;
  /** Place copy icon before text when right-aligned so trailing digits align flush right. */
  iconPosition?: 'right' | 'left';
}

/**
 * Strictly scoped copy trigger: transparent hover (zero background fill/circle),
 * in-place Copy -> Check icon morph only (zero text badge, zero corner toast).
 */
export const CopyableValue: React.FC<CopyableValueProps> = ({
  value,
  displayValue,
  label,
  className = '',
  mono = true,
  revealOnHover = false,
  iconPosition = 'right',
}) => {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const ok = await writeClipboardSafe(value);
    if (!ok) return;
    setCopied(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied(false), 1200);
  };

  const visibilityClass = copied
    ? 'opacity-100'
    : revealOnHover
      ? 'opacity-0 group-hover:opacity-65 hover:!opacity-100 focus-visible:opacity-100'
      : 'opacity-55 hover:opacity-100 focus-visible:opacity-100';

  return (
    <span
      className={`inline-flex items-center gap-1.5 max-w-full ${
        iconPosition === 'left' ? 'flex-row-reverse' : ''
      } ${className}`}
    >
      <span className={`${mono ? 'font-mono tabular-nums' : ''} truncate`}>
        {displayValue ?? value}
      </span>
      <button
        type="button"
        onClick={handleCopy}
        aria-label={label ? `Copy ${label}` : `Copy ${value}`}
        title={label ? `Copy ${label}` : 'Copy'}
        className={`inline-flex h-11 w-11 min-h-[44px] min-w-[44px] -my-2.5 sm:my-0 sm:h-6 sm:w-6 sm:min-h-0 sm:min-w-0 items-center justify-center shrink-0 text-ink-muted hover:text-ink-primary transition-opacity duration-150 ${visibilityClass}`}
      >
        {copied ? (
          <Check className="h-3.5 w-3.5 text-status-ok" strokeWidth={1.7} aria-hidden="true" />
        ) : (
          <Copy className="h-3.5 w-3.5" strokeWidth={1.4} aria-hidden="true" />
        )}
      </button>
    </span>
  );
};
