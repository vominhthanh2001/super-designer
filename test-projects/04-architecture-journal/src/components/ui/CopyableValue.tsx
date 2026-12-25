import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface CopyableValueProps {
  value: string;
  label?: string;
  mono?: boolean;
  className?: string;
}

async function copyTextReliable(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback for restricted webview contexts
    }
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.top = '-9999px';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}

/**
 * Strictly scoped click-to-copy primitive:
 * - Zero hover background behind the icon (subtle ink/opacity shift only).
 * - Click triggers ONLY an in-place Copy -> Check icon morph (1.2s), zero badge/toast spam.
 */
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
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopy = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const ok = await copyTextReliable(value);
    if (!ok) return;
    setCopied(true);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setCopied(false);
      timerRef.current = null;
    }, 1200);
  };

  return (
    <span className={`inline-flex items-start gap-2 max-w-full ${className}`}>
      <span
        className={`break-words leading-[1.5] text-ink-primary ${
          mono ? 'tabular-mono text-[13px]' : 'text-sm'
        }`}
      >
        {value}
      </span>
      <button
        type="button"
        onClick={handleCopy}
        aria-label={label ? `Sao chép ${label}` : 'Sao chép giá trị'}
        title={label ? `Sao chép ${label}` : 'Sao chép'}
        className="relative inline-flex h-11 w-11 sm:h-7 sm:w-7 -my-2.5 sm:-my-0.5 shrink-0 items-center justify-center text-ink-secondary opacity-60 hover:opacity-100 hover:text-ink-primary transition-opacity duration-150 focus-visible:opacity-100"
      >
        <Copy
          className={`h-3.5 w-3.5 transition-[transform,opacity] duration-150 ${
            copied ? 'opacity-0 scale-75' : 'opacity-100 scale-100'
          }`}
          strokeWidth={1.45}
          aria-hidden="true"
        />
        <Check
          className={`absolute h-3.5 w-3.5 text-laterite transition-[transform,opacity] duration-150 ${
            copied ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
          }`}
          strokeWidth={1.75}
          aria-hidden="true"
        />
      </button>
    </span>
  );
};
