import React from 'react';
import { BrandLogo } from './ui/BrandLogo';
import { CopyableValue } from './ui/CopyableValue';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-paper-band border-t border-hairline pt-14 sm:pt-16 pb-[max(2.5rem,env(safe-area-inset-bottom))]">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-y-10 lg:gap-x-12 items-start">
          <div className="lg:col-span-4 space-y-4">
            <BrandLogo />
            <p className="text-sm text-ink-secondary leading-[1.6] max-w-[36ch]">
              Seasonal omakase in Portland&apos;s Pearl District. Open Tuesday through Sunday for two nightly seatings at 6:00 PM and 8:30 PM around our eight-seat black walnut counter.
            </p>
          </div>

          <div className="lg:col-span-7 lg:col-start-6 grid grid-cols-1 sm:grid-cols-3 gap-x-8 gap-y-6">
            <div className="pl-3.5 border-l border-hairline space-y-1">
              <p className="text-[11px] font-medium uppercase tracking-[0.07em] text-ink-muted leading-[1.42]">
                Reservations Desk
              </p>
              <CopyableValue value="+1 (503) 482-1940" label="phone number" mono />
            </div>

            <div className="pl-3.5 border-l border-hairline space-y-1">
              <p className="text-[11px] font-medium uppercase tracking-[0.07em] text-ink-muted leading-[1.42]">
                Inquiries
              </p>
              <CopyableValue value="reservations@kiricounter.com" label="email address" mono />
            </div>

            <div className="pl-3.5 border-l border-hairline space-y-1">
              <p className="text-[11px] font-medium uppercase tracking-[0.07em] text-ink-muted leading-[1.42]">
                Kitchen Address
              </p>
              <CopyableValue
                value="418 NW 11th Ave, Pearl District, Portland, OR"
                label="Kiri Counter address"
              />
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-hairline flex flex-wrap items-center justify-between gap-4 text-xs text-ink-muted">
          <span>© 2026 Kiri Counter · Seasonal Omakase</span>
          <span>Pearl District, Portland · Two blocks north of Jamison Square</span>
        </div>
      </div>
    </footer>
  );
};
