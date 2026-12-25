import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';

export async function copyTextSafely(text: string): Promise<boolean> {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to execCommand for restricted webviews
    }
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    ta.style.left = '-9999px';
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
  label?: string;
  className?: string;
  mono?: boolean;
}

/**
 * Selective copy trigger for machine/contact tokens ONLY (Node ID, IP, Endpoint).
 * Transparent on hover (no pill/circle background), zero text badge, zero toast:
 * strictly an in-place Copy -> Check icon morph (1.2s).
 */
export function CopyableValue({
  value,
  label,
  className = '',
  mono = true,
}: CopyableValueProps) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const ok = await copyTextSafely(value);
    if (!ok) return;
    setCopied(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied(false), 1200);
  };

  return (
    <span className={`inline-flex items-center gap-1 min-w-0 max-w-full ${className}`.trim()}>
      <span
        className={[
          'truncate leading-[1.4]',
          mono ? 'font-mono tabular-nums' : '',
        ].join(' ')}
        title={value}
      >
        {label ?? value}
      </span>
      <button
        type="button"
        onClick={handleCopy}
        aria-label={`Sao chép ${value}`}
        title="Sao chép"
        className={[
          'inline-flex items-center justify-center shrink-0 p-1 min-w-[24px] min-h-[24px] rounded-sm',
          'bg-transparent border-0 transition-[opacity,color] duration-150 ease-micro',
          copied
            ? 'text-ok opacity-100'
            : 'text-ink-subtle opacity-55 hover:opacity-100 hover:text-ink',
        ].join(' ')}
      >
        {copied ? (
          <Check className="w-3.5 h-3.5" aria-hidden="true" />
        ) : (
          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
        )}
      </button>
    </span>
  );
}
