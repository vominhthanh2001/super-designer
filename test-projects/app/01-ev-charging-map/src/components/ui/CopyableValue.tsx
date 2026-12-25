import { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface CopyableValueProps {
  value: string;
  label?: string;
  mono?: boolean;
  className?: string;
}

function fallbackCopy(text: string): boolean {
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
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
    let ok = false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(value);
        ok = true;
      }
    } catch {
      ok = false;
    }
    if (!ok) {
      fallbackCopy(value);
    }
    setCopied(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied(false), 1200);
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={label ? `Sao chép ${label}` : `Sao chép ${value}`}
      title={copied ? 'Đã sao chép' : 'Sao chép'}
      className={[
        'group inline-flex items-center gap-1.5 min-h-[44px] py-1 text-left bg-transparent border-0',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 rounded-md',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <span
        className={[
          'text-[13px] leading-[1.4] text-ink tabular-nums select-all',
          mono ? 'font-mono font-medium' : 'font-medium',
        ].join(' ')}
      >
        {value}
      </span>
      <span
        className={[
          'inline-flex items-center justify-center w-4 h-4 shrink-0 transition-[transform,opacity,color] duration-150',
          copied ? 'text-accent opacity-100 scale-105' : 'text-ink-subtle opacity-60 group-hover:opacity-100',
        ].join(' ')}
        aria-hidden="true"
      >
        {copied ? (
          <Check className="w-3.5 h-3.5" strokeWidth={2} />
        ) : (
          <Copy className="w-3.5 h-3.5" strokeWidth={1.5} />
        )}
      </span>
    </button>
  );
}
