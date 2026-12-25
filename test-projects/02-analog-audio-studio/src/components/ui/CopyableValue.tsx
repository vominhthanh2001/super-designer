import { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface CopyableValueProps {
  value: string;
  label: string;
  mono?: boolean;
  className?: string;
}

async function writeClipboardText(text: string): Promise<boolean> {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below for restricted webview contexts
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

export function CopyableValue({
  value,
  label,
  mono = false,
  className = '',
}: CopyableValueProps) {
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
    const ok = await writeClipboardText(value);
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
    <button
      type="button"
      onClick={handleCopy}
      aria-label={`Sao chép ${label}: ${value}`}
      className={`group inline-flex items-center gap-2 min-h-[44px] sm:min-h-[32px] py-1 text-left text-ink-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tube-bright rounded-[2px] ${className}`}
    >
      <span
        className={`leading-[1.45] transition-colors duration-150 group-hover:text-tube-bright ${
          mono ? 'font-mono text-[13px] tabular-nums' : 'text-sm'
        }`}
      >
        {value}
      </span>
      <span
        aria-hidden="true"
        className="relative inline-flex items-center justify-center w-4 h-4 shrink-0 text-ink-muted opacity-60 group-hover:opacity-100 group-hover:text-tube-bright transition-[opacity,color] duration-150"
      >
        <Copy
          className={`w-3.5 h-3.5 transition-[transform,opacity] duration-150 ${
            copied ? 'opacity-0 scale-75' : 'opacity-100 scale-100'
          }`}
          strokeWidth={1.4}
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
        <Check
          className={`w-3.5 h-3.5 absolute text-tube-bright transition-[transform,opacity] duration-150 ${
            copied ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
          }`}
          strokeWidth={1.7}
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
      </span>
    </button>
  );
}
