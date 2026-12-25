import type { ReactNode } from 'react';
import { ArrowUpRight } from 'lucide-react';

interface InteractiveMediaCardProps {
  code: string;
  meta: string;
  title: string;
  sensoryHook: string;
  signatureFact: string;
  aspectClass: 'aspect-[3/4]' | 'aspect-[3/2]';
  media: ReactNode;
  cueLabel?: string;
  onInspect: () => void;
  className?: string;
}

export function InteractiveMediaCard({
  code,
  meta,
  title,
  sensoryHook,
  signatureFact,
  aspectClass,
  media,
  cueLabel = 'Xem chi tiết',
  onInspect,
  className = '',
}: InteractiveMediaCardProps) {
  return (
    <button
      type="button"
      onClick={onInspect}
      className={`group block w-full text-left surface-card rounded-[6px] overflow-hidden transition-colors duration-200 hover:border-[rgba(255,255,255,0.18)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tube-bright ${className}`}
    >
      <div className={`relative w-full ${aspectClass} overflow-hidden bg-surface-primary`}>
        <div className="w-full h-full mech-media-zoom group-hover:scale-[1.04] group-focus-visible:scale-[1.04]">
          {media}
        </div>

        {/* Directional contrast scrim for overlaid code & click cue */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#090A0C]/90 via-[#090A0C]/40 to-transparent"
        />

        {/* Top-left chassis registration stamp */}
        <div className="pointer-events-none absolute top-3.5 left-3.5 flex items-center gap-2">
          <span className="font-mono text-[11px] tracking-[0.08em] text-ink-primary bg-[#090A0C]/88 border border-[rgba(255,255,255,0.14)] px-2 py-1 leading-[1.45]">
            {code}
          </span>
        </div>

        {/* In-frame click-to-inspect cue (zero detached floating popup) */}
        <div className="pointer-events-none absolute bottom-3.5 right-3.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[2px] bg-[#090A0C]/90 border border-[rgba(217,130,43,0.42)] text-xs font-medium leading-[1.45] text-tube-bright opacity-90 sm:opacity-75 sm:translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 group-focus-visible:opacity-100 group-focus-visible:translate-y-0 transition-[transform,opacity] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]">
          <span>{cueLabel}</span>
          <ArrowUpRight
            className="w-3.5 h-3.5"
            strokeWidth={1.5}
            strokeLinecap="square"
            strokeLinejoin="miter"
          />
        </div>
      </div>

      {/* 3 scannable human cues: (1) Title + role/branch, (2) Sensory outcome, (3) Signature spec */}
      <div className="p-5 sm:p-6 border-t border-[rgba(255,255,255,0.08)]">
        <div className="flex items-center justify-between gap-3">
          <span className="font-mono text-[11px] uppercase tracking-[0.07em] text-ink-muted truncate">
            {meta}
          </span>
          <span className="h-[1px] flex-1 bg-[rgba(255,255,255,0.06)]" aria-hidden="true" />
        </div>
        <h3 className="mt-2 font-display text-lg sm:text-xl font-semibold leading-[1.28] text-ink-primary group-hover:text-tube-bright transition-colors duration-150">
          {title}
        </h3>
        <p className="mt-2 text-sm leading-[1.6] text-ink-secondary">
          {sensoryHook}
        </p>
        <p className="mt-3.5 pt-3 border-t border-[rgba(255,255,255,0.07)] font-mono text-xs text-ink-muted tabular-nums">
          {signatureFact}
        </p>
      </div>
    </button>
  );
}
