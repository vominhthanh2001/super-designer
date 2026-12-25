import React, { useEffect, useState } from 'react';
import { Download, Sun, WifiOff } from 'lucide-react';
import { Button, ButtonActionState } from './ui/Button';
import { CopyableValue } from './ui/CopyableValue';
import { OverlaySurface } from './ui/OverlaySurface';
import { useRetainedValue } from './ui/useRetainedValue';
import { QrMatrixSvg } from './QrMatrixSvg';

export interface QrPassPayload {
  id: string;
  title: string;
  routeLine: string;
  operator: string;
  code: string;
  pnr: string;
  gateTitle: string;
  gateValue: string;
  seatTitle: string;
  seatValue: string;
  timeTitle: string;
  timeValue: string;
  passenger: string;
  qrData: string;
  offlineReady: boolean;
}

interface QrPassSheetProps {
  pass: QrPassPayload | null;
  onClose: () => void;
  isOffline: boolean;
  portalContainer: HTMLElement | null;
  onSavedOffline: (id: string) => void;
}

export const QrPassSheet: React.FC<QrPassSheetProps> = ({
  pass,
  onClose,
  isOffline,
  portalContainer,
  onSavedOffline,
}) => {
  // Retain last non-null payload so sheet exits intact in one rigid motion
  const displayPass = useRetainedValue(pass);
  const [saveState, setSaveState] = useState<ButtonActionState>('idle');

  useEffect(() => {
    if (pass) {
      setSaveState('idle');
    }
  }, [pass]);

  const handleSaveOffline = () => {
    if (!displayPass || saveState === 'loading') return;
    setSaveState('loading');
    window.setTimeout(() => {
      onSavedOffline(displayPass.id);
      setSaveState('success');
      window.setTimeout(() => setSaveState('idle'), 1400);
    }, 520);
  };

  return (
    <OverlaySurface
      open={Boolean(pass)}
      onClose={onClose}
      title="Mã QR qua cửa kiểm soát"
      subtitle={displayPass ? `${displayPass.code} · ${displayPass.operator}` : undefined}
      placement="bottom-sheet"
      portalContainer={portalContainer}
    >
      {displayPass && (
        <div className="space-y-4">
          {/* Brightness & Offline readiness strip */}
          <div className="flex items-center justify-between gap-2 rounded-[10px] bg-subtle border border-line px-3 py-2">
            <div className="inline-flex items-center gap-2 text-[12.5px] font-medium text-ink leading-[1.4]">
              <Sun className="w-4 h-4 text-accent-ink shrink-0" strokeWidth={1.5} aria-hidden="true" />
              <span>Độ sáng tối đa cho máy quét</span>
            </div>
            {isOffline && (
              <span className="inline-flex items-center gap-1 rounded-full bg-accent-soft text-accent-ink px-2 py-1 text-[11px] font-semibold leading-[1.4]">
                <WifiOff className="w-3 h-3" strokeWidth={1.5} aria-hidden="true" />
                Ngoại tuyến
              </span>
            )}
          </div>

          {/* Crisp QR Ticket Card */}
          <div className="rounded-[16px] overflow-hidden border border-line-strong bg-card shadow-card">
            <div className="graphite-pass px-4 py-3 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-graphite-muted leading-[1.4]">
                  {displayPass.title}
                </div>
                <div className="font-display text-[17px] font-bold tracking-[-0.015em] text-graphite-ink leading-[1.3] truncate">
                  {displayPass.routeLine}
                </div>
              </div>
              <span className="font-mono text-[13px] font-bold px-2.5 py-1 rounded-[7px] bg-accent text-[#14171C] leading-[1.4] tabular-nums shrink-0">
                {displayPass.code}
              </span>
            </div>

            <div className="p-5 flex flex-col items-center bg-[#FCFBF8]">
              <div className="p-2.5 rounded-[12px] border border-line-strong bg-[#FCFBF8]">
                <QrMatrixSvg payload={displayPass.qrData} size={196} />
              </div>

              <div className="mt-3 flex items-center gap-2 text-[12px] text-ink-muted leading-[1.4]">
                <span>Mã đặt chỗ:</span>
                <CopyableValue
                  value={displayPass.pnr}
                  label="mã đặt chỗ"
                  tone="light"
                  className="text-[13.5px]"
                />
              </div>
            </div>

            {/* 3-column gate/seat/boarding summary */}
            <div className="grid grid-cols-3 border-t border-line bg-subtle/60 divide-x divide-line">
              <div className="px-3 py-2.5">
                <div className="text-[11px] uppercase tracking-[0.05em] text-ink-muted leading-[1.4]">
                  {displayPass.gateTitle}
                </div>
                <div className="font-mono text-[15px] font-bold text-accent-ink tabular-nums leading-[1.35]">
                  {displayPass.gateValue}
                </div>
              </div>
              <div className="px-3 py-2.5">
                <div className="text-[11px] uppercase tracking-[0.05em] text-ink-muted leading-[1.4]">
                  {displayPass.seatTitle}
                </div>
                <div className="font-mono text-[15px] font-bold text-ink tabular-nums leading-[1.35]">
                  {displayPass.seatValue}
                </div>
              </div>
              <div className="px-3 py-2.5">
                <div className="text-[11px] uppercase tracking-[0.05em] text-ink-muted leading-[1.4]">
                  {displayPass.timeTitle}
                </div>
                <div className="font-mono text-[15px] font-bold text-ink tabular-nums leading-[1.35]">
                  {displayPass.timeValue}
                </div>
              </div>
            </div>
          </div>

          <div className="text-[12px] text-ink-muted flex items-center justify-between px-0.5 leading-[1.4]">
            <span className="truncate font-medium text-ink-secondary">{displayPass.passenger}</span>
            <span className="shrink-0 font-mono tabular-nums">
              {displayPass.offlineReady ? 'Đã lưu sẵn' : 'Cần đồng bộ'}
            </span>
          </div>

          {/* In-place morph action buttons (zero toast spam) */}
          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <Button
              variant="primary"
              fullWidth
              icon={<Download className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />}
              actionState={saveState}
              loadingLabel="Đang lưu..."
              successLabel="Đã lưu máy"
              onClick={handleSaveOffline}
            >
              Lưu ngoại tuyến
            </Button>
            <Button variant="secondary" fullWidth onClick={onClose}>
              Đóng cửa sổ
            </Button>
          </div>
        </div>
      )}
    </OverlaySurface>
  );
};
