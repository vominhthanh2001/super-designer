import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { copyText } from './clipboard';

interface CopyableValueProps {
  value: string;
  display?: React.ReactNode;
  label?: string;
  className?: string;
  iconOnly?: boolean;
}

/**
 * Clean one-click copy primitive (no hover background fill, no copied text pill,
 * no corner toast). Animates ONLY the inline Copy -> Check icon for 1.2s.
 */
export const CopyableValue: React.FC<CopyableValueProps> = ({
  value,
  display,
  label,
  className = '',
  iconOnly = false,
}) => {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const ok = await copyText(value);
    if (!ok) return;
    setCopied(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied(false), 1200);
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      title={label ? `Sao chép ${label}` : `Sao chép ${value}`}
      aria-label={label ? `Sao chép ${label}` : `Sao chép ${value}`}
      className={`group/copy inline-flex max-w-full items-center gap-1 bg-transparent py-0.5 text-left leading-[1.4] transition-colors duration-150 ${className}`}
    >
      {!iconOnly && <span className="truncate">{display ?? value}</span>}
      {copied ? (
        <Check
          className="animate-icon-pop h-3 w-3 shrink-0 text-ok"
          aria-hidden="true"
        />
      ) : (
        <Copy
          className={`h-3 w-3 shrink-0 text-ink-muted transition-opacity duration-150 ${
            iconOnly
              ? 'opacity-60 group-hover/copy:opacity-100 group-hover/copy:text-ink'
              : 'opacity-45 group-hover/copy:opacity-100 group-hover/copy:text-ink'
          }`}
          aria-hidden="true"
        />
      )}
    </button>
  );
};
