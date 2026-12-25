import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface CopyableValueProps {
  value: string;
  label?: string;
  mono?: boolean;
  className?: string;
}

async function copyTextSafe(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below for restricted webviews
    }
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    textarea.style.pointerEvents = 'none';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export const CopyableValue: React.FC<CopyableValueProps> = ({
  value,
  label,
  mono = true,
  className = '',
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
    const ok = await copyTextSafe(value);
    if (!ok) return;
    setCopied(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied(false), 1200);
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={label ? `Sao chép ${label}` : `Sao chép ${value}`}
      title="Sao chép"
      className={`group inline-flex min-h-[48px] items-center gap-2 bg-transparent px-1 py-1 text-left text-ink transition-opacity duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-lg ${className}`}
    >
      <span
        className={`text-[13px] leading-[1.4] tabular-nums select-all ${
          mono ? 'font-mono font-medium' : 'font-medium'
        }`}
      >
        {value}
      </span>
      <span className="relative inline-flex h-4 w-4 shrink-0 items-center justify-center">
        <Copy
          strokeWidth={1.5}
          className={`icon-morph absolute h-3.5 w-3.5 text-ink-2 opacity-60 group-hover:opacity-100 ${
            copied ? 'opacity-0 scale-75' : 'scale-100'
          }`}
          aria-hidden="true"
        />
        <Check
          strokeWidth={1.75}
          className={`icon-morph absolute h-3.5 w-3.5 text-accent ${
            copied ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
          }`}
          aria-hidden="true"
        />
      </span>
    </button>
  );
};
