import React, { useState, useRef, useEffect } from 'react';
import { Copy, Check } from 'lucide-react';
import { copyToClipboard } from '../../lib/format';

interface CopyableValueProps {
  value: string;
  label?: string;
  display?: React.ReactNode;
  className?: string;
  mono?: boolean;
  wrap?: boolean;
}

/**
 * Selective one-click copy primitive strictly for high-utility values (SKUs, codes, phones, emails, addresses).
 * Zero hover background behind the copy icon and zero toast/text pill — ONLY an in-place Copy -> Check morph.
 */
export function CopyableValue({
  value,
  label,
  display,
  className = '',
  mono = false,
  wrap = false,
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
    const ok = await copyToClipboard(value);
    if (!ok) return;
    setCopied(true);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied(false), 1200);
  };

  return (
    <span className={`inline-flex ${wrap ? 'items-start' : 'items-center'} gap-1.5 min-w-0 ${className}`}>
      <span className={`${wrap ? 'leading-[1.48]' : 'truncate'} ${mono ? 'font-mono tabular-nums' : ''}`}>
        {display ?? value}
      </span>
      <button
        type="button"
        onClick={handleCopy}
        aria-label={label ? `Sao chép ${label}` : `Sao chép ${value}`}
        title={label ? `Sao chép ${label}` : 'Sao chép'}
        className="relative inline-flex w-6 h-6 sm:w-5 sm:h-5 shrink-0 items-center justify-center rounded text-ink-muted opacity-60 hover:opacity-100 hover:text-ink transition-[opacity,color] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/25 touch-manipulation"
      >
        <Copy
          className={`w-3.5 h-3.5 transition-[transform,opacity] duration-150 ${
            copied ? 'opacity-0 scale-75' : 'opacity-100 scale-100'
          }`}
          aria-hidden="true"
        />
        <Check
          className={`w-3.5 h-3.5 text-kiln absolute transition-[transform,opacity] duration-150 ${
            copied ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
          }`}
          aria-hidden="true"
        />
      </button>
    </span>
  );
}
