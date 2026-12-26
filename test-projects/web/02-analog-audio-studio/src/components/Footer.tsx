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
              aria-label="Kestrel Mastering — Back to top"
              className="min-h-[44px] min-w-[44px] inline-flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tube-bright rounded-[2px]"
            >
              <BrandLogo />
            </a>
            <p className="text-sm leading-[1.65] text-ink-secondary max-w-[42ch]">
              Class-A analog mastering, acoustic tracking, and bespoke vacuum-tube hardware for artists and producers in Nashville &amp; London.
            </p>
            <p className="pt-1 font-mono text-xs text-ink-muted">
              Studio hours: {STUDIO_CONTACT.hours}
            </p>
          </div>

          {/* Right 6 cols (offset 7): Strictly 4 genuine paste-worthy contact/address targets */}
          <div className="lg:col-span-6 lg:col-start-7 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5">
            <div className="border-l border-[rgba(255,255,255,0.1)] pl-3.5">
              <p className="font-mono text-[11px] uppercase tracking-[0.07em] text-ink-muted">
                Booking Desk
              </p>
              <CopyableValue
                value={STUDIO_CONTACT.phone}
                label="studio booking phone"
                mono
              />
            </div>

            <div className="border-l border-[rgba(255,255,255,0.1)] pl-3.5">
              <p className="font-mono text-[11px] uppercase tracking-[0.07em] text-ink-muted">
                Pre-Master Desk
              </p>
              <CopyableValue
                value={STUDIO_CONTACT.email}
                label="pre-master submission email"
                mono
              />
            </div>

            <div className="border-l border-[rgba(255,255,255,0.1)] pl-3.5">
              <p className="font-mono text-[11px] uppercase tracking-[0.07em] text-ink-muted">
                Nashville · Studio A
              </p>
              <CopyableValue
                value={STUDIO_CONTACT.nashvilleAddress}
                label="Nashville studio address"
              />
            </div>

            <div className="border-l border-[rgba(255,255,255,0.1)] pl-3.5">
              <p className="font-mono text-[11px] uppercase tracking-[0.07em] text-ink-muted">
                London · Room B
              </p>
              <CopyableValue
                value={STUDIO_CONTACT.londonAddress}
                label="London studio address"
              />
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-wrap items-center justify-between gap-4 font-mono text-xs text-ink-muted">
          <p>© 2026 Kestrel Mastering · Class-A Analog Reference Calibration</p>
          <p className="tabular-nums">RIAA · 15 IPS NAB · 24-BIT / 96 KHZ</p>
        </div>
      </div>
    </footer>
  );
}
