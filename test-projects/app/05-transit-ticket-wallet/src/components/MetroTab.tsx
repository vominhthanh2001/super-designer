import React, { useMemo, useState } from 'react';
import { ArrowUpDown, QrCode, TramFront } from 'lucide-react';
import {
  computeMetroQuote,
  formatVnd,
  METRO_LINE_1_STATIONS,
} from '../data/transitData';
import { MetroSchematicCanvas } from './MetroSchematicCanvas';
import { QrPassPayload } from './QrPassSheet';
import { Button } from './ui/Button';
import { SegmentedTabs } from './ui/SegmentedTabs';

interface MetroTabProps {
  onOpenMetroQr: (payload: QrPassPayload) => void;
}

export const MetroTab: React.FC<MetroTabProps> = ({ onOpenMetroQr }) => {
  const [fromIdx, setFromIdx] = useState(0); // Bến Thành
  const [toIdx, setToIdx] = useState(5); // Thảo Điền
  const [selectionTarget, setSelectionTarget] = useState<'from' | 'to'>('to');

  const fromStation = METRO_LINE_1_STATIONS[fromIdx];
  const toStation = METRO_LINE_1_STATIONS[toIdx];

  const quote = useMemo(() => computeMetroQuote(fromIdx, toIdx), [fromIdx, toIdx]);

  const handleSelectStation = (idx: number) => {
    if (selectionTarget === 'from') {
      setFromIdx(idx);
      if (idx === toIdx) {
        setToIdx(idx === METRO_LINE_1_STATIONS.length - 1 ? idx - 1 : idx + 1);
      }
      setSelectionTarget('to');
    } else {
      if (idx === fromIdx) {
        setFromIdx(idx === 0 ? 1 : idx - 1);
      }
      setToIdx(idx);
    }
  };

  const handleSwap = () => {
    setFromIdx(toIdx);
    setToIdx(fromIdx);
  };

  const handleOpenTapPass = () => {
    const code = `M1-${String(fromIdx + 1).padStart(2, '0')}${String(toIdx + 1).padStart(2, '0')}`;
    onOpenMetroQr({
      id: `metro-${fromStation.code}-${toStation.code}`,
      title: 'VÉ LƯỢT METRO TUYẾN 1 TP.HCM',
      routeLine: `${fromStation.name} → ${toStation.name}`,
      operator: 'HURC1 · Chạm qua cổng tự động',
      code,
      pnr: `M1${fromStation.code}${toStation.code}`,
      gateTitle: 'Tuyến / Ke',
      gateValue: toIdx >= fromIdx ? 'Hướng Suối Tiên' : 'Hướng Bến Thành',
      seatTitle: 'Số trạm',
      seatValue: `${quote.stops} trạm`,
      timeTitle: 'Giá vé',
      timeValue: formatVnd(quote.fareVnd),
      passenger: `Dự kiến ${quote.minutes} phút · ${quote.distanceKm.toFixed(1)} km`,
      qrData: `LOTRINH|METRO-L1|${fromStation.code}-${toStation.code}|STOPS:${quote.stops}|VND:${quote.fareVnd}`,
      offlineReady: true,
    });
  };

  return (
    <div className="space-y-3.5">
      {/* Live Tap-to-Ride Matte-Graphite Metro Pass */}
      <section
        aria-label="Vé lượt Metro Tuyến 1"
        className="graphite-pass rounded-[18px] p-4 space-y-3.5"
      >
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2 min-w-0">
              <TramFront className="w-4 h-4 text-accent-bright shrink-0" strokeWidth={1.5} aria-hidden="true" />
              <span className="text-[12.5px] font-semibold text-graphite-ink leading-[1.4] truncate">
                Metro Tuyến 1 · Bến Thành ↔ Suối Tiên
              </span>
            </div>
            <span className="font-mono text-[11px] font-semibold px-2 py-1 rounded-[6px] bg-white/10 text-graphite-ink leading-[1.4] shrink-0">
              L1 · NFC
            </span>
          </div>

          {/* Origin -> Destination station box */}
          <div className="graphite-pass-elev rounded-[12px] p-3 flex items-center justify-between gap-2">
            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-2 h-2 rounded-full bg-accent-bright shrink-0" aria-hidden="true" />
                <span className="text-[11px] uppercase tracking-[0.05em] text-graphite-muted shrink-0">
                  Đi
                </span>
                <span className="text-[13.5px] font-bold text-graphite-ink leading-[1.45] truncate">
                  {fromStation.name}
                </span>
              </div>
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-2 h-2 rounded-full bg-graphite-ink shrink-0" aria-hidden="true" />
                <span className="text-[11px] uppercase tracking-[0.05em] text-graphite-muted shrink-0">
                  Đến
                </span>
                <span className="text-[13.5px] font-bold text-graphite-ink leading-[1.45] truncate">
                  {toStation.name}
                </span>
              </div>
            </div>

            <Button
              variant="secondary"
              size="icon"
              aria-label="Đổi chiều ga đi và ga đến"
              title="Đổi chiều"
              icon={<ArrowUpDown className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />}
              onClick={handleSwap}
              className="bg-[#14171C] text-graphite-ink border-white/15 hover:bg-white/10 shrink-0"
            />
          </div>

          {/* Calculated fare, minutes & stops telemetry */}
          <div className="grid grid-cols-3 gap-2">
            <div className="graphite-pass-elev rounded-[10px] px-2.5 py-2">
              <div className="text-[11px] uppercase tracking-[0.04em] text-graphite-muted leading-[1.4]">
                Giá vé lượt
              </div>
              <div className="font-mono text-[16px] font-bold text-accent-bright tabular-nums leading-[1.35]">
                {formatVnd(quote.fareVnd)}
              </div>
            </div>
            <div className="graphite-pass-elev rounded-[10px] px-2.5 py-2">
              <div className="text-[11px] uppercase tracking-[0.04em] text-graphite-muted leading-[1.4]">
                Thời gian
              </div>
              <div className="font-mono text-[16px] font-bold text-graphite-ink tabular-nums leading-[1.35]">
                {quote.minutes} phút
              </div>
            </div>
            <div className="graphite-pass-elev rounded-[10px] px-2.5 py-2">
              <div className="text-[11px] uppercase tracking-[0.04em] text-graphite-muted leading-[1.4]">
                Quãng đường
              </div>
              <div className="font-mono text-[16px] font-bold text-graphite-ink tabular-nums leading-[1.35]">
                {quote.distanceKm.toFixed(1)} km
              </div>
            </div>
          </div>

          <Button
            variant="accent"
            fullWidth
            icon={<QrCode className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />}
            onClick={handleOpenTapPass}
          >
            Mở mã QR qua cổng · {formatVnd(quote.fareVnd)}
          </Button>
      </section>

      {/* Station Picker Target Toggle */}
      <SegmentedTabs
        ariaLabel="Chế độ chọn ga Metro"
        value={selectionTarget}
        onChange={setSelectionTarget}
        items={[
          { value: 'from', label: `Ga đi: ${fromStation.code}` },
          { value: 'to', label: `Ga đến: ${toStation.code}` },
        ]}
      />

      {/* Interactive HiDPI Canvas Schematic (14 stations) */}
      <MetroSchematicCanvas
        fromIndex={fromIdx}
        toIndex={toIdx}
        selectionTarget={selectionTarget}
        onSelectStation={handleSelectStation}
      />
    </div>
  );
};
