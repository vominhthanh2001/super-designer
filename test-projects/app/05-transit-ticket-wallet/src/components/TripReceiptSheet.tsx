import React from 'react';
import { Plane, TrainFront, TramFront } from 'lucide-react';
import { formatVnd, modeLabel, PastTrip } from '../data/transitData';
import { Button } from './ui/Button';
import { CopyableValue } from './ui/CopyableValue';
import { OverlaySurface } from './ui/OverlaySurface';
import { useRetainedValue } from './ui/useRetainedValue';

interface TripReceiptSheetProps {
  trip: PastTrip | null;
  onClose: () => void;
  portalContainer: HTMLElement | null;
}

export const TripReceiptSheet: React.FC<TripReceiptSheetProps> = ({
  trip,
  onClose,
  portalContainer,
}) => {
  const displayTrip = useRetainedValue(trip);

  return (
    <OverlaySurface
      open={Boolean(trip)}
      onClose={onClose}
      title="Chi tiết chuyến đã đi"
      subtitle={displayTrip ? `${displayTrip.operator} · ${displayTrip.date}` : undefined}
      placement="bottom-sheet"
      portalContainer={portalContainer}
    >
      {displayTrip && (
        <div className="space-y-4">
          <div className="rounded-[14px] border border-line-strong bg-canvas p-4 space-y-3">
            <div className="flex items-start justify-between gap-2.5">
              <div className="flex items-start gap-2.5 min-w-0">
                <span className="mt-0.5 text-accent-ink shrink-0">
                  {displayTrip.mode === 'flight' ? (
                    <Plane className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
                  ) : displayTrip.mode === 'metro' ? (
                    <TramFront className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
                  ) : (
                    <TrainFront className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
                  )}
                </span>
                <div className="min-w-0">
                  <h3 className="text-[15.5px] font-bold text-ink leading-[1.35]">
                    {displayTrip.routeTitle}
                  </h3>
                  <p className="text-[12.5px] text-ink-muted leading-[1.4] mt-0.5">
                    {modeLabel(displayTrip.mode)} · {displayTrip.code}
                  </p>
                </div>
              </div>
              <span className="font-mono text-[15px] font-bold text-accent-ink tabular-nums shrink-0 leading-[1.35]">
                {formatVnd(displayTrip.fareVnd)}
              </span>
            </div>

            <div className="pt-3 border-t border-line grid grid-cols-2 gap-3 text-[13px]">
              <div>
                <div className="text-[11.5px] text-ink-muted leading-[1.4]">Thời gian di chuyển</div>
                <div className="font-semibold text-ink tabular-nums leading-[1.4] mt-0.5">
                  {displayTrip.durationLabel}
                </div>
              </div>
              <div className="text-right">
                <div className="text-[11.5px] text-ink-muted leading-[1.4]">Quãng đường</div>
                <div className="font-mono font-semibold text-ink tabular-nums leading-[1.4] mt-0.5">
                  {displayTrip.distanceKm.toLocaleString('vi-VN')} km
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-[14px] border border-line bg-card p-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[13px] font-medium text-ink-muted leading-[1.4]">
                Mã đặt chỗ / Biên lai
              </span>
              <CopyableValue
                value={displayTrip.pnr}
                label="mã biên lai"
                tone="light"
                className="text-[14px]"
              />
            </div>

            <div className="ml-1 pl-3 border-l border-line-strong text-[13px] text-ink-secondary leading-[1.5]">
              {displayTrip.receiptNote}
            </div>
          </div>

          <Button variant="secondary" fullWidth onClick={onClose}>
            Đóng biên lai
          </Button>
        </div>
      )}
    </OverlaySurface>
  );
};
