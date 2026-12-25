import { STUDIO_CONTACT } from '../data/studioData';
import { BrandLogo } from './ui/BrandLogo';
import { CopyableValue } from './ui/CopyableValue';

export function Footer() {
  return (
    <footer
      className="border-t border-[rgba(255,255,255,0.08)] bg-surface-primary/65 pt-14"
      style={{ paddingBottom: 'max(2.5rem, env(safe-area-inset-bottom))' }}
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pb-12 border-b border-[rgba(255,255,255,0.08)]">
          {/* Left 5 cols: Brand lockup & operating hours */}
          <div className="lg:col-span-5 space-y-4">
            <a
              href="#top"
              aria-label="Vang Âm Lab — Về đầu trang"
              className="inline-flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tube-bright rounded-[2px]"
            >
              <BrandLogo />
            </a>
            <p className="text-sm leading-[1.65] text-ink-secondary max-w-[40ch]">
              Phòng thu Mastering Analog và xưởng chế tác mạch đèn điện tử Lớp A tại Đà Nẵng &amp; Hà Nội.
            </p>
            <div className="space-y-1 pt-1 font-mono text-xs text-ink-muted">
              <p>{STUDIO_CONTACT.hours}</p>
              <p>Phòng nghe Hà Nội: {STUDIO_CONTACT.hanoiBranch}</p>
            </div>
          </div>

          {/* Right 6 cols (offset 7): Strictly 4 scoped CopyableValue targets */}
          <div className="lg:col-span-6 lg:col-start-7 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5">
            <div className="border-l border-[rgba(255,255,255,0.1)] pl-3.5">
              <p className="font-mono text-[11px] uppercase tracking-[0.07em] text-ink-muted">
                Điện thoại phòng thu
              </p>
              <CopyableValue
                value={STUDIO_CONTACT.phone}
                label="số điện thoại phòng thu"
                mono
              />
            </div>

            <div className="border-l border-[rgba(255,255,255,0.1)] pl-3.5">
              <p className="font-mono text-[11px] uppercase tracking-[0.07em] text-ink-muted">
                Email gửi bản phối
              </p>
              <CopyableValue
                value={STUDIO_CONTACT.email}
                label="email đặt lịch"
                mono
              />
            </div>

            <div className="border-l border-[rgba(255,255,255,0.1)] pl-3.5">
              <p className="font-mono text-[11px] uppercase tracking-[0.07em] text-ink-muted">
                Phòng tiêu âm R-02
              </p>
              <CopyableValue
                value={STUDIO_CONTACT.address}
                label="địa chỉ phòng thu"
              />
            </div>

            <div className="border-l border-[rgba(255,255,255,0.1)] pl-3.5">
              <p className="font-mono text-[11px] uppercase tracking-[0.07em] text-ink-muted">
                Mã tham chiếu đặt lịch
              </p>
              <CopyableValue
                value={STUDIO_CONTACT.bookingCode}
                label="mã tham chiếu phòng thu"
                mono
              />
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-wrap items-center justify-between gap-4 font-mono text-xs text-ink-muted">
          <p>© 2026 Vang Âm Lab · Chuẩn hiệu chuẩn analog Lớp A</p>
          <p className="tabular-nums">RIAA · 15 IPS NAB · 24-BIT / 96 KHZ</p>
        </div>
      </div>
    </footer>
  );
}
