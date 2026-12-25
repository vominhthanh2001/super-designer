import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';

export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below for restricted IDE webviews
    }
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-9999px';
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
  label?: React.ReactNode;
  variant?: 'inline' | 'chip';
  title?: string;
  className?: string;
}

export function CopyableValue({
  value,
  label,
  variant = 'inline',
  title = 'Chạm để sao chép',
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

  if (variant === 'chip') {
    return (
      <button
        type="button"
        onClick={handleCopy}
        title={title}
        aria-label={`Sao chép ${value}`}
        className={`group inline-flex min-h-[44px] sm:min-h-[28px] items-center gap-1.5 rounded-[6px] border border-studio-border bg-studio-base px-2 py-1 font-mono text-[11px] leading-[1.4] tabular-nums transition-colors duration-150 ease-micro active:scale-[0.98] ${
          copied ? 'border-accent/60 text-[#6EE7B7]' : 'text-ink-secondary hover:border-studio-border-strong hover:text-ink-primary'
        } ${className}`}
      >
        <span className="whitespace-nowrap">{label ?? value}</span>
        {copied ? (
          <Check className="h-3 w-3 shrink-0 scale-110 text-accent transition-transform duration-150" aria-hidden="true" />
        ) : (
          <Copy
            className="h-3 w-3 shrink-0 text-ink-muted opacity-55 transition-opacity duration-150 group-hover:opacity-100 group-hover:text-ink-primary"
            aria-hidden="true"
          />
        )}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      title={title}
      aria-label={`Sao chép ${value}`}
      className={`group inline-flex min-h-[44px] sm:min-h-[28px] max-w-full items-center gap-1.5 py-1 text-left leading-[1.4] transition-colors duration-150 ease-micro active:scale-[0.98] ${className}`}
    >
      <span className="whitespace-nowrap">{label ?? value}</span>
      {copied ? (
        <Check className="h-3 w-3 shrink-0 scale-110 text-accent transition-transform duration-150" aria-hidden="true" />
      ) : (
        <Copy
          className="h-3 w-3 shrink-0 text-ink-muted opacity-55 transition-opacity duration-150 group-hover:opacity-100 group-hover:text-ink-primary"
          aria-hidden="true"
        />
      )}
    </button>
  );
}
