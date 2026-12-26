import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface CopyableValueProps {
  value: string;
  label?: string;
  tone?: 'dark' | 'light';
  className?: string;
}

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback for embedded webviews
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.left = '-9999px';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}

export const CopyableValue: React.FC<CopyableValueProps> = ({
  value,
  label,
  tone = 'dark',
  className = '',
}) => {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const ok = await copyText(value);
    if (ok) {
      setCopied(true);
      if (timerRef.current) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setCopied(false), 1200);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={label ? `Copy ${label}: ${value}` : `Copy code ${value}`}
      title="Copy code"
      className={[
        'group inline-flex items-center gap-1.5 min-h-[44px] min-w-[44px] px-0.5 py-1 bg-transparent border-0 text-left',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-[4px]',
        tone === 'dark' ? 'text-graphite-ink' : 'text-ink',
        className,
      ].join(' ')}
    >
      <span className="font-mono font-semibold tracking-[0.06em] tabular-nums leading-[1.4]">
        {value}
      </span>
      <span
        className={[
          'inline-flex items-center justify-center w-4 h-4 shrink-0 transition-[opacity,transform,color] duration-150',
          copied
            ? tone === 'dark'
              ? 'opacity-100 text-accent-bright scale-105'
              : 'opacity-100 text-status-ok scale-105'
            : tone === 'dark'
            ? 'opacity-60 group-hover:opacity-100 text-graphite-muted'
            : 'opacity-55 group-hover:opacity-100 text-ink-muted',
        ].join(' ')}
      >
        {copied ? (
          <Check className="w-3.5 h-3.5" strokeWidth={1.8} aria-hidden="true" />
        ) : (
          <Copy className="w-3.5 h-3.5" strokeWidth={1.45} aria-hidden="true" />
        )}
      </span>
    </button>
  );
};
