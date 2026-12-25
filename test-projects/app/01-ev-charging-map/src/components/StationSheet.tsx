import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  KeyRound,
  Lock,
  PlugZap,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import {
  formatVnd,
  type EvStation,
  type StationConnector,
  type SystemState,
} from '../data/evData';
import { Button, type ButtonActionState } from './ui/Button';
import { CopyableValue } from './ui/CopyableValue';
import { OverlaySurface } from './ui/OverlaySurface';
import { StatusBadge } from './ui/StatusBadge';
import { useRetainedValue } from './ui/useRetainedValue';

interface StationSheetProps {
  station: EvStation | null;
  systemState: SystemState;
  guestLocked: boolean;
  onClose: () => void;
  onStartSession: (station: EvStation, connector: StationConnector, manualCode?: string) => void;
  onOpenSecurityTab: () => void;
}

type HandshakeStage = 'idle' | 'connecting' | 'safety' | 'energizing' | 'stalled';

const HANDSHAKE_STEPS: { key: 'connecting' | 'safety' | 'energizing'; label: string }[] = [
  { key: 'connecting', label: 'Kết nối cổng sạc' },
  { key: 'safety', label: 'Kiểm tra khóa an toàn' },
  { key: 'energizing', label: 'Đang cấp dòng 118kW' },
];

export function StationSheet({
  station,
  systemState,
  guestLocked,
  onClose,
  onStartSession,
  onOpenSecurityTab,
}: StationSheetProps) {
  const displayStation = useRetainedValue(station);
  const [selectedConnectorId, setSelectedConnectorId] = useState<string>('');
  const [stage, setStage] = useState<HandshakeStage>('idle');
  const [showManualFallback, setShowManualFallback] = useState(false);
  const [manualCode, setManualCode] = useState('');
  const [manualError, setManualError] = useState('');
  const [manualSubmitState, setManualSubmitState] = useState<ButtonActionState>('idle');

  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
  };

  useEffect(() => {
    clearTimers();
    if (station) {
      const firstAvailable =
        station.connectors.find((c) => c.status === 'available') ?? station.connectors[0];
      setSelectedConnectorId(firstAvailable?.id ?? '');
      setStage('idle');
      setShowManualFallback(false);
      setManualCode('');
      setManualError('');
      setManualSubmitState('idle');
    }
    return () => clearTimers();
  }, [station]);

  if (!displayStation) return null;

  const activeConnector =
    displayStation.connectors.find((c) => c.id === selectedConnectorId) ??
    displayStation.connectors[0];

  const isBusy = stage === 'connecting' || stage === 'safety' || stage === 'energizing';
  const canStart =
    Boolean(activeConnector) &&
    activeConnector.status === 'available' &&
    !guestLocked &&
    !isBusy;

  const portTone =
    displayStation.availablePorts === 0
      ? 'bad'
      : displayStation.availablePorts === 1
        ? 'warn'
        : 'ok';

  const startHandshake = () => {
    if (!activeConnector || isBusy || guestLocked) return;
    clearTimers();
    setStage('connecting');
    setShowManualFallback(false);
    setManualError('');

    if (systemState === 'offline') {
      const t1 = window.setTimeout(() => setStage('safety'), 800);
      const t2 = window.setTimeout(() => {
        setStage('stalled');
        setShowManualFallback(true);
      }, 1800);
      timersRef.current = [t1, t2];
      return;
    }

    const t1 = window.setTimeout(() => setStage('safety'), 750);
    const t2 = window.setTimeout(() => setStage('energizing'), 1550);
    const tDone = window.setTimeout(() => {
      onStartSession(displayStation, activeConnector);
    }, 2350);
    timersRef.current = [t1, t2, tDone];
  };

  const handleManualConfirm = () => {
    const trimmed = manualCode.trim().toUpperCase();
    if (trimmed.length < 4) {
      setManualError('Nhập tối thiểu 4 ký tự mã in trên trụ.');
      setManualSubmitState('error');
      window.setTimeout(() => setManualSubmitState('idle'), 1400);
      return;
    }
    setManualError('');
    setManualSubmitState('loading');
    const t1 = window.setTimeout(() => {
      setManualSubmitState('success');
      const t2 = window.setTimeout(() => {
        if (activeConnector) {
          onStartSession(displayStation, activeConnector, trimmed);
        }
      }, 500);
      timersRef.current.push(t2);
    }, 550);
    timersRef.current.push(t1);
  };

  const energizedLabel = activeConnector
    ? `Đang cấp dòng ${Math.min(activeConnector.powerKw, 118)}kW`
    : 'Đang cấp dòng 118kW';

  return (
    <OverlaySurface
      open={Boolean(station)}
      onClose={() => {
        clearTimers();
        onClose();
      }}
      variant="bottom-sheet"
      title={displayStation.name}
      subtitle={displayStation.address}
      footer={
        <div className="space-y-2">
          {guestLocked ? (
            <Button
              variant="secondary"
              fullWidth
              icon={<Lock className="w-4 h-4" strokeWidth={1.5} />}
              onClick={() => {
                onClose();
                onOpenSecurityTab();
              }}
            >
              Mở khóa trụ trong Xe của tôi
            </Button>
          ) : (
            <Button
              variant="primary"
              fullWidth
              disabled={!canStart}
              actionState={isBusy ? 'loading' : 'idle'}
              icon={<Zap className="w-4 h-4" strokeWidth={1.6} />}
              onClick={startHandshake}
            >
              {stage === 'connecting'
                ? 'Kết nối cổng sạc...'
                : stage === 'safety'
                  ? 'Kiểm tra khóa an toàn...'
                  : stage === 'energizing'
                    ? energizedLabel
                    : activeConnector?.status === 'available'
                      ? `Bắt đầu sạc · ${formatVnd(activeConnector.pricePerKwh)}/kWh`
                      : 'Cổng đang bận — chọn cổng khác'}
            </Button>
          )}
        </div>
      }
    >
      <div className="space-y-4">
        {/* Top meta strip: status + station code copyable */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-line">
          <div className="flex items-center gap-2">
            <StatusBadge
              tone={portTone}
              label={`${displayStation.availablePorts}/${displayStation.totalPorts} cổng trống`}
            />
            <span className="text-[12.5px] font-mono tabular-nums text-ink-muted">
              {displayStation.distanceKm.toFixed(1)} km
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-[12px] text-ink-subtle">Mã trạm:</span>
            <CopyableValue value={displayStation.code} label="mã trạm" />
          </div>
        </div>

        {/* Tariff & parking quiet info */}
        <div className="grid grid-cols-2 gap-2.5 text-[12.5px]">
          <div className="pl-3 border-l-2 border-accent-line">
            <div className="text-ink-subtle leading-[1.35]">Đơn giá nhanh</div>
            <div className="font-mono font-semibold text-ink tabular-nums leading-[1.4] mt-0.5">
              {formatVnd(displayStation.pricePerKwh)}/kWh
            </div>
          </div>
          <div className="pl-3 border-l border-line">
            <div className="text-ink-subtle leading-[1.35]">Bãi đỗ xe</div>
            <div className="font-medium text-ink leading-[1.4] mt-0.5">
              {displayStation.parkingNote}
            </div>
          </div>
        </div>

        {/* Guest / Face ID Role-Lock warning */}
        {guestLocked && (
          <div className="rounded-xl border border-status-warn/30 bg-status-warn-bg px-3 py-2.5 flex items-start gap-2.5">
            <Lock className="w-4 h-4 shrink-0 text-status-warn mt-0.5" strokeWidth={1.6} />
            <div className="text-[12.5px] leading-[1.45] text-ink">
              <div className="font-semibold text-status-warn">Chế độ khách đang khóa trụ</div>
              <p className="text-ink-muted mt-0.5">
                Xác thực Face ID / Mã PIN chủ xe trước khi cấp dòng.
              </p>
            </div>
          </div>
        )}

        {/* Connector selector */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="text-[12.5px] font-semibold uppercase tracking-[0.04em] text-ink-subtle leading-[1.4]">
              Chọn cổng sạc
            </h3>
            <span className="text-[12px] text-ink-muted tabular-nums">
              {displayStation.connectors.length} đầu nối
            </span>
          </div>

          <div className="space-y-2" role="radiogroup" aria-label="Danh sách cổng sạc">
            {displayStation.connectors.map((conn) => {
              const isSelected = conn.id === activeConnector?.id;
              const isAvail = conn.status === 'available';
              return (
                <button
                  key={conn.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  disabled={isBusy}
                  onClick={() => setSelectedConnectorId(conn.id)}
                  className={[
                    'w-full min-h-[52px] px-3 py-2.5 rounded-xl border text-left flex items-center justify-between gap-2',
                    'transition-[transform,background-color,border-color] duration-150 active:scale-[0.99]',
                    isSelected
                      ? 'bg-accent-soft/70 border-accent text-ink'
                      : 'bg-canvas border-line hover:bg-surface-hover text-ink',
                  ].join(' ')}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <PlugZap
                      className={`w-4 h-4 shrink-0 ${isSelected ? 'text-accent' : 'text-ink-subtle'}`}
                      strokeWidth={1.5}
                    />
                    <div className="min-w-0">
                      <div className="text-[13.5px] font-semibold leading-[1.4] text-ink">
                        {conn.label}
                      </div>
                      <div className="text-[12px] font-mono tabular-nums text-ink-muted leading-[1.4]">
                        {formatVnd(conn.pricePerKwh)}/kWh
                      </div>
                    </div>
                  </div>
                  <StatusBadge
                    tone={isAvail ? 'ok' : 'neutral'}
                    label={isAvail ? 'Sẵn sàng' : 'Đang bận'}
                    withDot={isAvail}
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* Multi-stage hardware handshake progress */}
        {stage !== 'idle' && (
          <div className="rounded-xl border border-line-strong bg-canvas p-3 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12.5px] font-semibold text-ink leading-[1.4] flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-accent" strokeWidth={1.5} />
                Đồng bộ phần cứng trụ sạc
              </span>
              {stage === 'stalled' && (
                <StatusBadge tone="warn" label="Phản hồi chậm" />
              )}
            </div>

            <ol className="ml-2 pl-3 border-l border-line space-y-2">
              {HANDSHAKE_STEPS.map((step, index) => {
                const order =
                  stage === 'connecting'
                    ? 0
                    : stage === 'safety' || stage === 'stalled'
                      ? 1
                      : 2;
                const done = index < order;
                const current = index === order;
                const text =
                  step.key === 'energizing' ? energizedLabel : step.label;
                return (
                  <li
                    key={step.key}
                    className="flex items-center gap-2 text-[13px] leading-[1.4]"
                  >
                    {done ? (
                      <CheckCircle2
                        className="w-4 h-4 shrink-0 text-accent"
                        strokeWidth={1.75}
                      />
                    ) : current && stage === 'stalled' ? (
                      <AlertTriangle
                        className="w-4 h-4 shrink-0 text-status-warn"
                        strokeWidth={1.75}
                      />
                    ) : (
                      <span
                        className={`w-2 h-2 mx-1 rounded-full shrink-0 ${
                          current ? 'bg-accent' : 'bg-line-strong'
                        }`}
                      />
                    )}
                    <span
                      className={
                        done || current ? 'font-medium text-ink' : 'text-ink-subtle'
                      }
                    >
                      {text}
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>
        )}

        {/* 1.8s fallback or manual pillar code option */}
        <div className="pt-1">
          {!showManualFallback ? (
            <button
              type="button"
              onClick={() => setShowManualFallback(true)}
              className="min-h-[44px] py-1 inline-flex items-center gap-1.5 text-[13px] font-medium leading-[1.4] text-ink-muted hover:text-accent transition-colors duration-150"
            >
              <KeyRound className="w-3.5 h-3.5" strokeWidth={1.5} />
              Nhập mã trụ thủ công
            </button>
          ) : (
            <div className="rounded-xl border border-line-strong bg-canvas p-3 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="manual-pillar-code"
                  className="text-[13px] font-semibold text-ink leading-[1.4]"
                >
                  Nhập mã trụ thủ công
                </label>
                <span className="text-[11.5px] font-mono text-ink-subtle">
                  VD: {displayStation.code}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <input
                  id="manual-pillar-code"
                  type="text"
                  value={manualCode}
                  onChange={(e) => {
                    setManualCode(e.target.value);
                    if (manualError) setManualError('');
                  }}
                  placeholder={`Ví dụ ${displayStation.code}`}
                  className="flex-1 min-w-0 h-11 px-3 rounded-xl bg-surface border border-line-strong text-base font-mono text-ink placeholder:text-ink-subtle focus:outline-none focus:ring-2 focus:ring-accent/40"
                />
                <Button
                  variant="secondary"
                  actionState={manualSubmitState}
                  disabled={guestLocked}
                  onClick={handleManualConfirm}
                >
                  Xác nhận
                </Button>
              </div>
              {manualError && (
                <p className="text-[12px] text-status-bad leading-[1.4]">{manualError}</p>
              )}
            </div>
          )}
        </div>
      </div>
    </OverlaySurface>
  );
}
