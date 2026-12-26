import React from 'react';
import { Clock, MapPin, Phone } from 'lucide-react';
import {
  type BranchInfo,
  SUGAR_OPTIONS,
  type SugarOptionId,
} from '../data/coffeeData';
import { BrandLogo } from './ui/BrandLogo';
import { Button } from './ui/Button';
import { CopyableValue } from './ui/CopyableValue';
import { PickupQrCode } from './ui/PickupQrCode';
import { SegmentedTabs, type SegmentedTabItem } from './ui/SegmentedTabs';

interface MemberTabProps {
  stampCount: number;
  branch: BranchInfo;
  preferredSugar: SugarOptionId;
  onChangePreferredSugar: (sugar: SugarOptionId) => void;
  onOpenBranchPicker: () => void;
}

const SUGAR_TABS: SegmentedTabItem<SugarOptionId>[] = SUGAR_OPTIONS.map((opt) => ({
  value: opt.id,
  label: opt.label,
}));

export const MemberTab: React.FC<MemberTabProps> = ({
  stampCount,
  branch,
  preferredSugar,
  onChangePreferredSugar,
  onOpenBranchPicker,
}) => {
  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="font-display-editorial text-[22px] font-medium text-ink">
          Account &amp; Bar
        </h1>
        <p className="text-[13px] text-ink-secondary leading-[1.5]">
          Member scan pass, default taste preference, and pickup bar details.
        </p>
      </div>

      {/* Member QR Pass Card */}
      <section
        aria-label="Alder Roasters member pass"
        className="rounded-card bg-surface-elevated border border-line-strong p-4 space-y-4"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 space-y-1.5">
            <BrandLogo compact />
            <p className="text-[15px] font-semibold text-ink leading-[1.4] pt-1">
              Claire Bennett
            </p>
            <p className="text-[12.5px] text-ink-secondary leading-[1.45] tabular-nums">
              Roastery Member · {stampCount} {stampCount === 1 ? 'bean' : 'beans'}
            </p>
          </div>
          <PickupQrCode
            seed="ALDER-8419"
            size={72}
            label="Member QR pass ALDER-8419"
          />
        </div>

        <div className="pt-3 border-t border-line flex items-center justify-between gap-3 min-h-[44px]">
          <div className="min-w-0">
            <span className="block text-[11px] uppercase tracking-[0.06em] text-ink-secondary leading-[1.4]">
              Member ID
            </span>
            <CopyableValue value="ALDER-8419" label="member ID" mono />
          </div>
          <span className="text-[12px] text-ink-secondary text-right leading-[1.45] shrink-0">
            Scan at the register
          </span>
        </div>
      </section>

      {/* Default Taste Preference */}
      <section
        aria-label="Default sweetness preference"
        className="rounded-card bg-surface-elevated border border-line p-4 space-y-3"
      >
        <div className="space-y-0.5">
          <h2 className="font-display-editorial text-[17px] font-medium text-ink">
            Default sweetness
          </h2>
          <p className="text-[12.5px] text-ink-secondary leading-[1.45]">
            Pre-selected whenever you customize a drink.
          </p>
        </div>

        <SegmentedTabs
          items={SUGAR_TABS}
          value={preferredSugar}
          onChange={onChangePreferredSugar}
          ariaLabel="Default sweetness"
        />
      </section>

      {/* Selected Pickup Branch Contact Card */}
      <section
        aria-label="Current pickup bar details"
        className="rounded-card bg-surface-elevated border border-line p-4 space-y-3"
      >
        <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-line">
          <div className="min-w-0">
            <h2 className="font-display-editorial text-[17px] font-medium text-ink">
              {branch.name}
            </h2>
            <p className="text-[12px] text-accent font-medium leading-[1.45] tabular-nums mt-0.5">
              Ready in {branch.waitLabel} · {branch.crowdNote}
            </p>
          </div>
          <span className="inline-flex items-center gap-1 font-mono text-[12px] text-ink-secondary tabular-nums shrink-0 pt-0.5">
            <Clock className="h-3.5 w-3.5 text-accent" strokeWidth={1.5} aria-hidden="true" />
            {branch.hours}
          </span>
        </div>

        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2 min-h-[44px]">
            <div className="flex items-center gap-2 text-[13px] text-ink-secondary shrink-0">
              <Phone className="h-4 w-4 text-accent" strokeWidth={1.5} aria-hidden="true" />
              <span>Bar phone</span>
            </div>
            <CopyableValue value={branch.hotline} label="bar phone number" mono />
          </div>

          <div className="pt-2 border-t border-line space-y-1">
            <div className="flex items-center gap-2 text-[13px] text-ink-secondary">
              <MapPin className="h-4 w-4 text-accent shrink-0" strokeWidth={1.5} aria-hidden="true" />
              <span>Pickup address</span>
            </div>
            <div className="pl-6">
              <CopyableValue
                value={branch.address}
                label="pickup address"
                mono={false}
                className="w-full justify-between"
              />
            </div>
          </div>
        </div>

        <div className="pt-2 border-t border-line">
          <Button
            variant="secondary"
            fullWidth
            onPointerDown={(e) => e.stopPropagation()}
            onClick={onOpenBranchPicker}
          >
            Switch Alder Roasters bar
          </Button>
        </div>
      </section>
    </div>
  );
};
