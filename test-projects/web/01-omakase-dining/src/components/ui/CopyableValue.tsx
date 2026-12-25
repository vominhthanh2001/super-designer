import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface CopyableValueProps {
  value: string;
  label?: string;
  mono?: boolean;
  className?: string;
}

async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below for restricted webviews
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
  mono = false,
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

  const handleCopy = async (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    const ok = await copyToClipboard(value);
    if (!ok) return;
    setCopied(true);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => setCopied(false), 1200);
  };

  return (
    <span className={`inline-flex items-center gap-2 max-w-full ${className}`}>
      <span
        className={[
          'text-sm text-ink-primary leading-[1.45] break-words',
          mono ? 'font-mono tabular-nums tracking-[-0.01em]' : '',
        ].join(' ')}
      >
        {value}
      </span>
      <button
        type="button"
        onClick={handleCopy}
        aria-label={label ? `Sao chép ${label}` : `Sao chép ${value}`}
        title={label ? `Sao chép ${label}` : 'Sao chép'}
        className={[
          'inline-flex h-11 w-11 sm:h-7 sm:w-7 shrink-0 items-center justify-center rounded-[4px]',
          'bg-transparent text-ink-secondary opacity-60 hover:opacity-100 hover:text-lacquer',
          'focus-editorial transition-[opacity,color] duration-150',
        ].join(' ')}
      >
        <span className="relative inline-flex h-3.5 w-3.5 items-center justify-center">
          <Copy
            className={`absolute h-3.5 w-3.5 transition-[transform,opacity] duration-150 ${
              copied ? 'opacity-0 scale-75' : 'opacity-100 scale-100'
            }`}
            strokeWidth={1.35}
            aria-hidden="true"
          />
          <Check
            className={`absolute h-3.5 w-3.5 text-lacquer transition-[transform,opacity] duration-150 ${
              copied ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
            }`}
            strokeWidth={1.5}
            aria-hidden="true"
          />
        </span>
      </button>
    </span>
  );
};
