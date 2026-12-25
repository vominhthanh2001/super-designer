import React from 'react';
import { ChevronDown, Type } from 'lucide-react';
import { BrandLogo } from './ui/BrandLogo';

interface TopBarProps {
  activeHomeName: string;
  onOpenHomeSwitcher: () => void;
  largeText: boolean;
  onToggleLargeText: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeHomeName,
  onOpenHomeSwitcher,
  largeText,
  onToggleLargeText,
}) => {
  return (
    <header className="safe-pt z-30 shrink-0 border-b border-line bg-canvas px-3 pb-1.5">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onOpenHomeSwitcher}
          aria-label={`Viewing ${activeHomeName}, tap to switch home`}
          className="inline-flex h-[48px] min-w-0 items-center gap-2.5 rounded-xl pr-2 text-left transition-colors duration-150 hover:bg-surface/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent active:scale-[0.98]"
        >
          <BrandLogo compact />
          <div className="min-w-0">
            <p className="text-[11px] font-medium leading-[1.3] tracking-[0.01em] text-ink-3">
              Hearth Home
            </p>
            <div className="flex items-center gap-1">
              <span className="truncate text-[15px] font-semibold leading-[1.3] tracking-[-0.015em] text-ink">
                {activeHomeName}
              </span>
              <ChevronDown
                strokeWidth={1.65}
                className="h-4 w-4 shrink-0 text-ink-2"
                aria-hidden="true"
              />
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={onToggleLargeText}
          aria-pressed={largeText}
          aria-label={largeText ? 'Disable large text mode' : 'Enable large text mode'}
          className={`inline-flex h-[46px] shrink-0 items-center gap-1.5 rounded-xl border px-3 text-[13px] font-semibold leading-[1.4] whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent active:scale-[0.98] ${
            largeText
              ? 'border-accent/40 bg-accent-soft text-accent-ink shadow-pill'
              : 'border-line bg-elevated text-ink-2 shadow-pill hover:border-line-strong hover:text-ink'
          }`}
        >
          <Type strokeWidth={1.65} className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Large Text</span>
        </button>
      </div>
    </header>
  );
};
