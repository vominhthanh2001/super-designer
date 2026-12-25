import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface CopyableValueProps {
  value: string;
  displayText?: string;
  label: string;
  mono?: boolean;
  className?: string;
}

async function copyTextSafe(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback for sandboxed webviews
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
  displayText,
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

  const handleCopy = async (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    const ok = await copyTextSafe(value);
    if (ok) {
      setCopied(true);
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => setCopied(false), 1200);
    }
  };

  return (
    <span className={`inline-flex items-center gap-1.5 min-w-0 ${className}`}>
      <span
        className={[
          'min-w-0 leading-[1.45] text-ink',
          mono
            ? 'font-mono tabular-nums text-[13px] font-medium whitespace-nowrap'
            : 'text-[14px] break-words',
        ].join(' ')}
      >
        {displayText ?? value}
      </span>
      <button
        type="button"
        onClick={handleCopy}
        aria-label={copied ? `${label} đã sao chép` : `Sao chép ${label}`}
        title={label}
        className="inline-flex h-11 w-11 min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-lg bg-transparent text-ink-secondary opacity-60 hover:opacity-100 hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 transition-opacity duration-150"
      >
        <span className="relative h-4 w-4 inline-flex items-center justify-center">
          <Copy
            className={`ed-icon-morph absolute h-3.5 w-3.5 ${
              copied ? 'opacity-0 scale-75' : 'opacity-100 scale-100'
            }`}
            strokeWidth={1.5}
            aria-hidden={copied}
          />
          <Check
            className={`ed-icon-morph absolute h-3.5 w-3.5 text-accent ${
              copied ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
            }`}
            strokeWidth={1.9}
            aria-hidden={!copied}
          />
        </span>
      </button>
    </span>
  );
};
