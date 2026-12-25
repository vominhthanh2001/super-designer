import React from 'react';
import { Clock, MapPin, Phone } from 'lucide-react';
import type { BranchInfo } from '../data/coffeeData';
import { BrandLogo } from './ui/BrandLogo';
import { CopyableValue } from './ui/CopyableValue';

interface MemberTabProps {
  stampCount: number;
  branch: BranchInfo;
}

const TOTAL_STAMPS = 8;

const StampBeanGlyph: React.FC = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <ellipse cx="10" cy="10" rx="4.4" ry="6" stroke="#7C3F28" strokeWidth={1.4} />
    <path d="M10 4.3c-1.3 2.4-1.3 9 0 11.4" stroke="#7C3F28" strokeWidth={1.4} strokeLinecap="round" />
  </svg>
);

export const MemberTab: React.FC<MemberTabProps> = ({ stampCount, branch }) => {
  const filledCount = Math.max(0, Math.min(TOTAL_STAMPS, stampCount));
  const remaining = Math.max(0, TOTAL_STAMPS - filledCount);

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="font-display-vi text-[22px] font-medium text-ink">Thẻ thành viên</h1>
        <p className="text-[13px] text-ink-secondary leading-[1.5]">
          Mỗi ly đặt trước tích 1 dấu hạt. Đủ 8 dấu tặng 1 ly tự chọn tại quầy.
        </p>
      </div>

      {/* Tactile 8-Stamp Digital Bean Card (Tier 2 Wallet utility: instant mount) */}
      <section
        aria-label="Thẻ tích dấu 8 hạt"
        className="rounded-card bg-surface-elevated border border-line-strong p-5 space-y-5"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <BrandLogo compact />
            <p className="text-[13px] font-medium text-ink pt-1">
              Võ Minh Thành · Hạng Rang Mộc
            </p>
          </div>
          <div className="text-right">
            <span className="font-mono text-[20px] font-semibold text-accent tabular-nums">
              {filledCount}/{TOTAL_STAMPS}
            </span>
            <span className="block text-[11px] text-ink-secondary leading-[1.4]">dấu hạt</span>
          </div>
        </div>

        <div
          className="grid grid-cols-4 gap-2.5 py-3 border-y border-line"
          aria-label={`Đã tích ${filledCount} trên ${TOTAL_STAMPS} dấu hạt`}
        >
          {Array.from({ length: TOTAL_STAMPS }).map((_, idx) => {
            const isFilled = idx < filledCount;
            const isGiftSlot = idx === TOTAL_STAMPS - 1;
            return (
              <div
                key={idx}
                className={[
                  'aspect-square rounded-full flex flex-col items-center justify-center transition-colors duration-200',
                  isFilled
                    ? 'bg-accent-soft border border-accent-border'
                    : 'bg-canvas border border-dashed border-line-strong',
                ].join(' ')}
              >
                {isFilled ? (
                  <StampBeanGlyph />
                ) : (
                  <span className="font-mono text-[11px] text-ink-tertiary tabular-nums leading-[1.3] text-center">
                    {isGiftSlot ? 'Tặng' : `0${idx + 1}`}
                  </span>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-between gap-2 min-h-[44px]">
          <div className="min-w-0">
            <span className="block text-[11px] uppercase tracking-[0.06em] text-ink-secondary">
              Mã thẻ thành viên
            </span>
            <CopyableValue value="HATMOC-8419" label="mã thành viên" mono />
          </div>
          <span className="text-[12px] text-ink-secondary text-right leading-[1.45]">
            {remaining > 0 ? `Còn ${remaining} ly nhận quà` : 'Sẵn sàng đổi 1 ly miễn phí'}
          </span>
        </div>
      </section>

      {/* Selected Pickup Branch Contact Card (Tier 2 Utility reference: instant mount) */}
      <section
        aria-label="Thông tin quầy nhận hiện tại"
        className="rounded-card bg-surface-elevated border border-line p-4 space-y-3"
      >
        <div className="flex items-baseline justify-between gap-2 pb-2 border-b border-line">
          <h2 className="font-display-vi text-[17px] font-medium text-ink">{branch.name}</h2>
          <span className="inline-flex items-center gap-1 font-mono text-[12px] text-ink-secondary tabular-nums">
            <Clock className="h-3.5 w-3.5 text-accent" strokeWidth={1.5} aria-hidden="true" />
            {branch.hours}
          </span>
        </div>

        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2 min-h-[44px]">
            <div className="flex items-center gap-2 text-[13px] text-ink-secondary shrink-0">
              <Phone className="h-4 w-4 text-accent" strokeWidth={1.5} aria-hidden="true" />
              <span>Hotline quầy</span>
            </div>
            <CopyableValue value={branch.hotline} label="số điện thoại quầy" mono />
          </div>

          <div className="pt-2 border-t border-line space-y-1">
            <div className="flex items-center gap-2 text-[13px] text-ink-secondary">
              <MapPin className="h-4 w-4 text-accent shrink-0" strokeWidth={1.5} aria-hidden="true" />
              <span>Địa chỉ nhận tại quầy</span>
            </div>
            <div className="pl-6">
              <CopyableValue
                value={branch.address}
                label="địa chỉ quầy"
                mono={false}
                className="w-full justify-between"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
