import React from 'react';
import { BrandLogo } from './ui/BrandLogo';
import { CopyableValue } from './ui/CopyableValue';

interface FooterProps {
  bookingReferenceCode: string;
}

export const Footer: React.FC<FooterProps> = ({ bookingReferenceCode }) => {
  return (
    <footer className="bg-paper-band border-t border-hairline pt-14 sm:pt-16 pb-[max(2.5rem,env(safe-area-inset-bottom))]">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-y-10 lg:gap-x-12 items-start">
          <div className="lg:col-span-4 space-y-4">
            <BrandLogo />
            <p className="text-sm text-ink-secondary leading-[1.6] max-w-[34ch]">
              Bếp nếm vị theo mùa bên bờ nam sông Hương. Mở cửa Thứ Ba đến Chủ Nhật, phục vụ hai đợt 18:00 và 20:30.
            </p>
          </div>

          <div className="lg:col-span-7 lg:col-start-6 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6">
            <div className="pl-3.5 border-l border-hairline space-y-1">
              <p className="text-[11px] font-medium uppercase tracking-[0.07em] text-ink-muted leading-[1.42]">
                Điện thoại đặt bàn
              </p>
              <CopyableValue value="+84 234 382 1409" label="số điện thoại" mono />
            </div>

            <div className="pl-3.5 border-l border-hairline space-y-1">
              <p className="text-[11px] font-medium uppercase tracking-[0.07em] text-ink-muted leading-[1.42]">
                Hộp thư tiếp nhận
              </p>
              <CopyableValue value="datban@suongbep.vn" label="địa chỉ email" mono />
            </div>

            <div className="pl-3.5 border-l border-hairline space-y-1">
              <p className="text-[11px] font-medium uppercase tracking-[0.07em] text-ink-muted leading-[1.42]">
                Địa chỉ nhà bếp
              </p>
              <CopyableValue
                value="14 Lê Lợi, Phường Vĩnh Ninh, TP. Huế"
                label="địa chỉ Sương Bếp"
              />
            </div>

            <div className="pl-3.5 border-l border-hairline space-y-1">
              <p className="text-[11px] font-medium uppercase tracking-[0.07em] text-ink-muted leading-[1.42]">
                Mã tham chiếu đặt bàn
              </p>
              <CopyableValue
                value={bookingReferenceCode}
                label="mã tham chiếu đặt bàn"
                mono
              />
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-hairline flex flex-wrap items-center justify-between gap-4 text-xs text-ink-muted">
          <span>© 2026 Sương Bếp Huế · Thực đơn nếm vị theo mùa</span>
          <span className="font-mono tabular-nums">16.4637° N · 107.5909° E</span>
        </div>
      </div>
    </footer>
  );
};
