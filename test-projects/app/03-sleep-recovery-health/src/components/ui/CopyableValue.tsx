import { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface CopyableValueProps {
  value: string;
  label?: string;
  mono?: boolean;
  className?: string;
}

async function writeClipboard(text: string): Promise<void> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }
  } catch {
    // Fallback for sandboxed webviews
  }
  const el = document.createElement('textarea');
  el.value = text;
  el.setAttribute('readonly', '');
  el.style.position = 'fixed';
  el.style.opacity = '0';
  document.body.appendChild(el);
  el.select();
  try {
    document.execCommand('copy');
  } finally {
    document.body.removeChild(el);
  }
}

export function CopyableValue({
  value,
  label,
  mono = true,
  className = '',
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
    await writeClipboard(value);
    setCopied(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied(false), 1200);
  };

  return (
    <span className={`inline-flex items-center gap-1.5 min-w-0 ${className}`}>
      <span
        className={[
          'truncate leading-[1.4] text-ink',
          mono ? 'font-mono text-[12.5px] tabular-nums' : 'text-[13px]',
        ].join(' ')}
      >
        {value}
      </span>
      <button
        type="button"
        onClick={handleCopy}
        aria-label={label ? `Sao chép ${label}` : `Sao chép ${value}`}
        title={label ? `Sao chép ${label}` : 'Sao chép'}
        className="inline-flex h-11 w-11 -mr-2.5 shrink-0 items-center justify-center bg-transparent text-ink-3 opacity-65 hover:opacity-100 hover:text-ink active:scale-[0.95] transition-[transform,opacity,color] duration-150 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70 rounded-md"
      >
        <span className="relative inline-flex h-3.5 w-3.5 items-center justify-center" aria-hidden="true">
          <Copy
            className={`h-3.5 w-3.5 transition-[transform,opacity] duration-150 ${
              copied ? 'opacity-0 scale-75' : 'opacity-100 scale-100'
            }`}
            strokeWidth={1.45}
          />
          <Check
            className={`absolute inset-0 h-3.5 w-3.5 text-sage transition-[transform,opacity] duration-150 ${
              copied ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
            }`}
            strokeWidth={1.75}
          />
        </span>
      </button>
    </span>
  );
}
