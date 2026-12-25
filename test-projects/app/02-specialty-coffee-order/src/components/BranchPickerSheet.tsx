import React from 'react';
import { Check, Clock, MapPin } from 'lucide-react';
import { BRANCHES, type BranchInfo } from '../data/coffeeData';
import { OverlaySurface } from './ui/OverlaySurface';

interface BranchPickerSheetProps {
  open: boolean;
  selectedBranchId: string;
  onSelectBranch: (branchId: string) => void;
  onClose: () => void;
}

export const BranchPickerSheet: React.FC<BranchPickerSheetProps> = ({
  open,
  selectedBranchId,
  onSelectBranch,
  onClose,
}) => {
  const handlePick = (branch: BranchInfo) => {
    onSelectBranch(branch.id);
    onClose();
  };

  return (
    <OverlaySurface
      open={open}
      onClose={onClose}
      title="Chọn quầy nhận đồ uống"
      subtitle="Đặt trước trên máy, ghé quầy lấy ngay không phải xếp hàng"
    >
      <div className="space-y-2.5" role="radiogroup" aria-label="Danh sách quầy Hạt Mộc">
        {BRANCHES.map((branch) => {
          const isSelected = branch.id === selectedBranchId;
          return (
            <button
              key={branch.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => handlePick(branch)}
              className={[
                'w-full min-h-[72px] p-3.5 rounded-card border text-left transition-colors duration-150',
                'flex items-start justify-between gap-3 active:scale-[0.99]',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40',
                isSelected
                  ? 'bg-accent-soft border-accent'
                  : 'bg-surface-elevated border-line hover:border-line-strong',
              ].join(' ')}
            >
              <div className="min-w-0 space-y-1">
                {/* Cue 1: What counter & distance */}
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <span className="text-[15px] font-semibold text-ink leading-[1.4]">
                    {branch.name}
                  </span>
                  <span className="text-[12px] text-ink-secondary leading-[1.4]">
                    · {branch.distanceLabel}
                  </span>
                </div>

                {/* Cue 2: Human wait outcome */}
                <p className="inline-flex items-center gap-1.5 text-[13px] font-medium text-accent leading-[1.45]">
                  <Clock className="h-3.5 w-3.5 shrink-0" strokeWidth={1.55} aria-hidden="true" />
                  <span className="tabular-nums">
                    Xong trong {branch.waitLabel} · {branch.crowdNote}
                  </span>
                </p>

                {/* Cue 3: Address & hours */}
                <p className="flex items-start gap-1.5 text-[12px] text-ink-secondary leading-[1.45]">
                  <MapPin
                    className="h-3.5 w-3.5 shrink-0 mt-0.5 text-ink-tertiary"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                  <span>
                    {branch.address} · <span className="tabular-nums">{branch.hours}</span>
                  </span>
                </p>
              </div>

              <span
                className={[
                  'mt-0.5 h-6 w-6 rounded-full shrink-0 inline-flex items-center justify-center border transition-colors duration-150',
                  isSelected
                    ? 'bg-accent border-accent text-accent-ink'
                    : 'bg-canvas border-line-strong text-transparent',
                ].join(' ')}
                aria-hidden="true"
              >
                <Check className="h-3.5 w-3.5" strokeWidth={2} />
              </span>
            </button>
          );
        })}
      </div>
    </OverlaySurface>
  );
};
