import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { safeCopyText } from '../../utils/format';

interface CopyableValueProps {
  value: string;
  label?: string;
  className?: string;
  mono?: boolean;
  children?: React.ReactNode;
}

/**
 * Strictly scoped click-to-copy primitive:
 * - Zero background fill behind the copy icon on hover
 * - In-place Copy -> Check icon morph (1.2s), zero corner toast spam
 */
export function CopyableValue({ value, label, className = '', mono = false, children }: CopyableValueProps) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const ok = await safeCopyText(value);
    if (!ok) return;
    setCopied(true);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied(false), 1200);
  };

  return (
    <span className={`inline-flex items-center gap-1 group/copy max-w-full ${className}`}>
      <span className={`truncate ${mono ? 'font-mono tabular-nums' : ''}`}>{children ?? value}</span>
      <button
        type="button"
        onClick={handleCopy}
        title={label ? `Sao chép ${label}` : 'Sao chép'}
        aria-label={label ? `Sao chép ${label}` : `Sao chép ${value}`}
        className="inline-flex items-center justify-center shrink-0 p-0.5 text-ink-3 opacity-55 hover:opacity-100 hover:text-ink transition-opacity focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent rounded-sm"
      >
        {copied ? (
          <Check className="w-3.5 h-3.5 text-ok-ink icon-morph" aria-hidden="true" />
        ) : (
          <Copy className="w-3.5 h-3.5 icon-morph" aria-hidden="true" />
        )}
      </button>
    </span>
  );
}
