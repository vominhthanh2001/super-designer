import React, { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown, Clock, MapPin } from 'lucide-react';
import type { BranchInfo } from '../../data/coffeeData';

interface StoreComboboxProps {
  branches: BranchInfo[];
  selectedBranchId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectBranch: (branchId: string) => void;
}

interface MenuPosition {
  left: number;
  width: number;
  maxHeight: number;
  top?: number;
  bottom?: number;
  placement: 'bottom' | 'top';
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export const StoreCombobox: React.FC<StoreComboboxProps> = ({
  branches,
  selectedBranchId,
  open,
  onOpenChange,
  onSelectBranch,
}) => {
  const listboxId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const [mounted, setMounted] = useState(open);
  const [visible, setVisible] = useState(false);
  const [position, setPosition] = useState<MenuPosition | null>(null);
  const [activeIndex, setActiveIndex] = useState<number>(() =>
    Math.max(
      0,
      branches.findIndex((b) => b.id === selectedBranchId)
    )
  );

  const selectedBranch =
    branches.find((b) => b.id === selectedBranchId) ?? branches[0];

  const computePosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const margin = 12;
    const gap = 8;

    const width = Math.min(340, Math.max(248, vw - margin * 2));
    const rawLeft = rect.right - width;
    const left = Math.max(margin, Math.min(vw - width - margin, rawLeft));

    const spaceBelow = vh - rect.bottom - margin - gap;
    const spaceAbove = rect.top - margin - gap;
    const openBelow = spaceBelow >= 220 || spaceBelow >= spaceAbove;

    if (openBelow) {
      setPosition({
        left,
        width,
        top: rect.bottom + gap,
        maxHeight: Math.max(180, Math.min(360, spaceBelow)),
        placement: 'bottom',
      });
    } else {
      setPosition({
        left,
        width,
        bottom: vh - rect.top + gap,
        maxHeight: Math.max(180, Math.min(360, spaceAbove)),
        placement: 'top',
      });
    }
  }, []);

  useLayoutEffect(() => {
    if (open) {
      setActiveIndex(
        Math.max(
          0,
          branches.findIndex((b) => b.id === selectedBranchId)
        )
      );
      computePosition();
    }
  }, [open, branches, selectedBranchId, computePosition]);

  useEffect(() => {
    if (open) {
      setMounted(true);
      let raf2 = 0;
      const raf1 = requestAnimationFrame(() => {
        computePosition();
        raf2 = requestAnimationFrame(() => {
          setVisible(true);
        });
      });
      return () => {
        cancelAnimationFrame(raf1);
        if (raf2) cancelAnimationFrame(raf2);
      };
    }

    if (!mounted) return;
    setVisible(false);
    const delay = prefersReducedMotion() ? 0 : 180;
    const timer = window.setTimeout(() => {
      setMounted(false);
    }, delay);
    return () => window.clearTimeout(timer);
  }, [open, mounted, computePosition]);

  useEffect(() => {
    if (!open) return;

    const handleReposition = () => computePosition();

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (triggerRef.current?.contains(target)) return;
      if (menuRef.current?.contains(target)) return;
      onOpenChange(false);
    };

    // Capture-phase Escape with stopPropagation so nested menus never dismiss parent sheets/modals
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation();
        onOpenChange(false);
        triggerRef.current?.focus();
        return;
      }
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        event.stopPropagation();
        setActiveIndex((prev) => (prev + 1) % branches.length);
        return;
      }
      if (event.key === 'ArrowUp') {
        event.preventDefault();
        event.stopPropagation();
        setActiveIndex((prev) => (prev - 1 + branches.length) % branches.length);
        return;
      }
      if (event.key === 'Home') {
        event.preventDefault();
        event.stopPropagation();
        setActiveIndex(0);
        return;
      }
      if (event.key === 'End') {
        event.preventDefault();
        event.stopPropagation();
        setActiveIndex(branches.length - 1);
        return;
      }
      if (event.key === 'Enter' || event.key === ' ') {
        const target = event.target as HTMLElement | null;
        if (
          target === triggerRef.current ||
          (target && menuRef.current?.contains(target))
        ) {
          event.preventDefault();
          event.stopPropagation();
          const chosen = branches[activeIndex];
          if (chosen) {
            onSelectBranch(chosen.id);
          }
          onOpenChange(false);
          triggerRef.current?.focus();
        }
        return;
      }
      if (event.key === 'Tab') {
        onOpenChange(false);
      }
    };

    window.addEventListener('resize', handleReposition);
    window.addEventListener('scroll', handleReposition, true);
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown, true);

    return () => {
      window.removeEventListener('resize', handleReposition);
      window.removeEventListener('scroll', handleReposition, true);
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [open, branches, activeIndex, computePosition, onOpenChange, onSelectBranch]);

  const handleSelect = (branch: BranchInfo) => {
    onSelectBranch(branch.id);
    onOpenChange(false);
    triggerRef.current?.focus();
  };

  const handleTriggerKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (!open && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
      event.preventDefault();
      onOpenChange(true);
    }
  };

  const optionId = (idx: number) => `${listboxId}-opt-${idx}`;

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-activedescendant={open ? optionId(activeIndex) : undefined}
        aria-label={`Select pickup bar, currently ${selectedBranch.name}`}
        onClick={() => onOpenChange(!open)}
        onKeyDown={handleTriggerKeyDown}
        className="h-11 min-h-[44px] min-w-[44px] max-w-[216px] sm:max-w-[232px] px-2.5 sm:px-3 py-1.5 rounded-full bg-surface-elevated border border-line-strong hover:border-ink/30 active:scale-[0.985] inline-flex items-center gap-1 sm:gap-1.5 text-[12.5px] sm:text-[13px] leading-[1.4] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 shrink-0"
      >
        <MapPin className="h-3.5 w-3.5 text-accent shrink-0" strokeWidth={1.65} aria-hidden="true" />
        <span className="font-medium text-ink truncate">{selectedBranch.shortName}</span>
        <span className="font-mono text-[11.5px] sm:text-[12px] text-accent tabular-nums shrink-0">
          · {selectedBranch.waitLabel}
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-ink-secondary shrink-0 transition-transform duration-150 ${
            open ? 'rotate-180' : 'rotate-0'
          }`}
          strokeWidth={1.6}
          aria-hidden="true"
        />
      </button>

      {mounted &&
        position &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={menuRef}
            id={listboxId}
            role="listbox"
            aria-label="Alder Roasters pickup bars"
            style={{
              position: 'fixed',
              left: `${position.left}px`,
              width: `${position.width}px`,
              top: position.top !== undefined ? `${position.top}px` : undefined,
              bottom: position.bottom !== undefined ? `${position.bottom}px` : undefined,
              maxHeight: `${position.maxHeight}px`,
              zIndex: 50,
            }}
            className={[
              'ed-combobox-menu rounded-card bg-surface-elevated border border-line-strong shadow-popover overflow-y-auto overscroll-contain phone-scroll p-2 space-y-1.5',
              position.placement === 'bottom' ? 'origin-top-right' : 'origin-bottom-right',
              visible
                ? 'opacity-100 translate-y-0 scale-100 pointer-events-auto'
                : position.placement === 'bottom'
                  ? 'opacity-0 -translate-y-1.5 scale-[0.98] pointer-events-none'
                  : 'opacity-0 translate-y-1.5 scale-[0.98] pointer-events-none',
            ].join(' ')}
          >
            <div className="px-2 pt-1 pb-1.5 border-b border-line flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-secondary leading-[1.4]">
                Pickup bar
              </span>
              <span className="font-mono text-[11px] text-ink-tertiary tabular-nums leading-[1.4]">
                {branches.length} NYC bars
              </span>
            </div>

            {branches.map((branch, idx) => {
              const isSelected = branch.id === selectedBranchId;
              const isHighlighted = idx === activeIndex;

              return (
                <button
                  key={branch.id}
                  id={optionId(idx)}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => handleSelect(branch)}
                  className={[
                    'w-full min-h-[64px] p-2.5 rounded-xl border text-left transition-colors duration-150',
                    'flex items-start justify-between gap-2.5',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40',
                    isSelected
                      ? 'bg-accent-soft border-accent'
                      : isHighlighted
                        ? 'bg-surface-muted border-line-strong'
                        : 'bg-canvas/70 border-line hover:bg-surface-muted hover:border-line-strong',
                  ].join(' ')}
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                      <span className="text-[14px] font-semibold text-ink leading-[1.35]">
                        {branch.name}
                      </span>
                      <span className="text-[11.5px] text-ink-secondary leading-[1.35]">
                        · {branch.distanceLabel}
                      </span>
                    </div>

                    <p className="inline-flex items-center gap-1 text-[12px] font-medium text-accent leading-[1.4] tabular-nums">
                      <Clock className="h-3 w-3 shrink-0" strokeWidth={1.6} aria-hidden="true" />
                      <span>
                        Ready in {branch.waitLabel} · {branch.crowdNote}
                      </span>
                    </p>

                    <p className="text-[11.5px] text-ink-secondary leading-[1.4] truncate">
                      {branch.address} · <span className="tabular-nums">{branch.hours}</span>
                    </p>
                  </div>

                  <span
                    className={[
                      'mt-0.5 h-5 w-5 rounded-full shrink-0 inline-flex items-center justify-center border transition-colors duration-150',
                      isSelected
                        ? 'bg-accent border-accent text-accent-ink'
                        : 'bg-surface-elevated border-line-strong text-transparent',
                    ].join(' ')}
                    aria-hidden="true"
                  >
                    <Check className="h-3 w-3" strokeWidth={2.2} />
                  </span>
                </button>
              );
            })}
          </div>,
          document.body
        )}
    </>
  );
};
