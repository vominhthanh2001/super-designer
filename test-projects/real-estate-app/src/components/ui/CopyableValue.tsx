import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';

/**
 * Clipboard copy helper safe inside VS Code / Antigravity / Electron webviews.
 */
export async function copyTextWebviewSafe(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below when clipboard API is blocked in embedded webviews
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    ta.style.pointerEvents = 'none';
    document.body.appendChild(ta);
    ta.focus();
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
  copyText?: string;
  label?: string;
  className?: string;
  iconOnly?: boolean;
  children?: React.ReactNode;
}

export function CopyableValue({
  value,
  copyText,
  label,
  className = '',
  iconOnly = false,
  children,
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
    const ok = await copyTextWebviewSafe(copyText ?? value);
    if (!ok) return;
    setCopied(true);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied(false), 1200);
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      title={label ? `Sao chép ${label}` : 'Sao chép'}
      aria-label={label ? `Sao chép ${label}: ${copyText ?? value}` : `Sao chép ${copyText ?? value}`}
      className={[
        'group/copy inline-flex items-center gap-1.5 py-1 leading-[1.4] text-left bg-transparent',
        'transition-colors duration-150 focus-visible:outline-forest touch-manipulation max-w-full',
        copied ? 'text-forest' : '',
        className,
      ].join(' ')}
    >
      {!iconOnly ? <span className="truncate min-w-0">{children ?? value}</span> : null}
      <span className="inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center">
        {copied ? (
          <Check className="h-3.5 w-3.5 text-forest" aria-hidden="true" />
        ) : (
          <Copy
            className="h-3 w-3 opacity-55 group-hover/copy:opacity-100 transition-opacity duration-150"
            aria-hidden="true"
          />
        )}
      </span>
    </button>
  );
}
