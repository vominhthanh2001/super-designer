import React from 'react';
import { ArrowUpRight } from 'lucide-react';

interface InteractiveMediaCardProps {
  media: React.ReactNode;
  cueLabel?: string;
  disabled?: boolean;
  onSelect: () => void;
  children: React.ReactNode;
  className?: string;
}

export const InteractiveMediaCard: React.FC<InteractiveMediaCardProps> = ({
  media,
  cueLabel = 'Tùy chỉnh',
  disabled = false,
  onSelect,
  children,
  className = '',
}) => {
  return (
    <button
      type="button"
      onClick={onSelect}
      disabled={disabled}
      className={[
        'group w-full text-left rounded-card bg-surface-elevated border border-line',
        'transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40',
        disabled
          ? 'opacity-75 cursor-not-allowed'
          : 'hover:border-line-strong active:scale-[0.99] cursor-pointer',
        'flex flex-col overflow-hidden',
        className,
      ].join(' ')}
    >
      <div className="relative aspect-square w-full overflow-hidden bg-[#F3EEE5] border-b border-line">
        <div
          className={`h-full w-full ed-media-zoom ${
            disabled ? 'opacity-70' : 'group-hover:scale-[1.04]'
          }`}
        >
          {media}
        </div>
        {!disabled && (
          <span
            aria-hidden="true"
            className="ed-card-cue pointer-events-none absolute right-2.5 bottom-2.5 inline-flex items-center gap-1 rounded-full bg-surface-elevated/95 border border-line-strong px-2.5 py-1 text-[11px] font-medium leading-[1.45] text-ink opacity-90 sm:opacity-0 sm:translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 group-focus-visible:opacity-100 group-focus-visible:translate-y-0"
          >
            <span>{cueLabel}</span>
            <ArrowUpRight className="h-3 w-3 text-accent" strokeWidth={1.6} />
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-3.5">{children}</div>
    </button>
  );
};
