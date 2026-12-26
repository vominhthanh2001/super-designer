import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';

export function copyTextSafely(value: string): boolean {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(value).catch(() => {
      fallbackCopy(value);
    });
    return true;
  }
  return fallbackCopy(value);
}

function fallbackCopy(value: string): boolean {
  try {
    const ta = document.createElement('textarea');
    ta.value = value;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    ta.style.pointerEvents = 'none';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

interface CopyableValueProps {
  value: string;
  display?: string;
  mono?: boolean;
  label?: string;
  revealOnGroupHover?: boolean;
  className?: string;
}

export const CopyableValue: React.FC<CopyableValueProps> = ({
  value,
  display,
  mono = true,
  label = 'Copy value',
  revealOnGroupHover = false,
  className = '',
}) => {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      e.stopPropagation();
      copyTextSafely(value);
      setCopied(true);
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setCopied(false), 1200);
    },
    [value]
  );

  const visibilityClass = copied
    ? 'opacity-100'
    : revealOnGroupHover
      ? 'opacity-0 group-hover:opacity-65 hover:!opacity-100 focus-visible:opacity-100'
      : 'opacity-55 hover:opacity-100 focus-visible:opacity-100';

  return (
    <span className={`inline-flex items-center gap-1 min-w-0 ${className}`}>
      <span className={`truncate ${mono ? 'tabular-mono' : ''}`}>{display ?? value}</span>
      <button
        type="button"
        onClick={handleCopy}
        aria-label={label}
        title={label}
        className={`${
          revealOnGroupHover
            ? 'hidden sm:inline-flex h-6 w-6'
            : 'inline-flex h-11 w-11 -my-2.5 sm:my-0 sm:h-6 sm:w-6'
        } shrink-0 items-center justify-center bg-transparent text-ink-muted transition-opacity duration-150 hover:text-ink-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clinical/35 ${visibilityClass}`}
      >
        {copied ? (
          <Check className="h-3.5 w-3.5 text-clinical" strokeWidth={1.75} aria-hidden="true" />
        ) : (
          <Copy className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
        )}
      </button>
    </span>
  );
};
