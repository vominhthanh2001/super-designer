import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  KeyRound,
  Lock,
  Navigation,
  PlugZap,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import {
  formatAvailabilityCue,
  formatUsd,
  PAYMENT_METHODS,
  VEHICLE_PROFILE,
  type EvStation,
  type StationConnector,
} from '../data/evData';
import { Button, type ButtonActionState } from './ui/Button';
import { Collapsible } from './ui/Collapsible';
import { Combobox } from './ui/Combobox';
import { CopyableValue } from './ui/CopyableValue';
import { OverlaySurface } from './ui/OverlaySurface';
import { StatusBadge } from './ui/StatusBadge';
import { useRetainedValue } from './ui/useRetainedValue';

interface StationSheetProps {
  station: EvStation | null;
  isOffline: boolean;
  guestLocked: boolean;
  paymentMethod: string;
  onChangePaymentMethod: (method: string) => void;
  onClose: () => void;
  onStartSession: (station: EvStation, connector: StationConnector, manualCode?: string) => void;
  onOpenSecurityTab: () => void;
}

type HandshakeStage = 'idle' | 'connecting' | 'safety' | 'energizing' | 'stalled';

const HANDSHAKE_STEPS: { key: 'connecting' | 'safety' | 'energizing'; label: string }[] = [
  { key: 'connecting', label: 'Connecting to charger' },
  { key: 'safety', label: 'Checking safety lock' },
  { key: 'energizing', label: 'Starting power flow' },
];

export function StationSheet({
  station,
  isOffline,
  guestLocked,
  paymentMethod,
  onChangePaymentMethod,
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
  const [routeState, setRouteState] = useState<ButtonActionState>('idle');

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
      setRouteState('idle');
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

    if (isOffline) {
      const t1 = window.setTimeout(() => setStage('safety'), 750);
      const t2 = window.setTimeout(() => {
        setStage('stalled');
        setShowManualFallback(true);
      }, 1750);
      timersRef.current = [t1, t2];
      return;
    }

    const t1 = window.setTimeout(() => setStage('safety'), 700);
    const t2 = window.setTimeout(() => setStage('energizing'), 1450);
    const tDone = window.setTimeout(() => {
      onStartSession(displayStation, activeConnector);
    }, 2200);
    timersRef.current = [t1, t2, tDone];
  };

  const handleManualConfirm = () => {
    const trimmed = manualCode.trim().toUpperCase();
    if (trimmed.length < 4) {
      setManualError('Enter at least 4 characters from the charger label.');
      setManualSubmitState('error');
      const tErr = window.setTimeout(() => setManualSubmitState('idle'), 1400);
      timersRef.current.push(tErr);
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
      }, 480);
      timersRef.current.push(t2);
    }, 520);
    timersRef.current.push(t1);
  };

  const handleRouteGuide = () => {
    if (routeState !== 'idle') return;
    setRouteState('success');
    const t = window.setTimeout(() => setRouteState('idle'), 1400);
    timersRef.current.push(t);
  };

  return (
    <OverlaySurface
      open={Boolean(station)}
      onClose={() => {
        clearTimers();
        onClose();
      }}
      variant="bottom-sheet"
      title={displayStation.name}
      subtitle={`${displayStation.address} · ${displayStation.driveMinutes} min drive`}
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
              Unlock charging in My EV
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
                ? 'Connecting to charger...'
                : stage === 'safety'
                  ? 'Checking safety lock...'
                  : stage === 'energizing'
                    ? 'Starting charge...'
                    : activeConnector?.status === 'available'
                      ? `Start charging · ${activeConnector.bayName}`
                      : 'Bay in use — pick another bay'}
            </Button>
          )}
        </div>
      }
    >
      <div className="space-y-4">
        {/* Top human verdict strip + 1-tap directions cue */}
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-line">
          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <StatusBadge tone={portTone} label={formatAvailabilityCue(displayStation)} />
              <span className="text-[12.5px] font-medium text-ink-muted leading-[1.4] tabular-nums">
                {displayStation.speedSummary}
              </span>
            </div>
            <p className="text-[12.5px] text-ink-muted leading-[1.4]">
              {displayStation.parkingNote}
            </p>
          </div>

          <Button
            variant="secondary"
            actionState={routeState}
            icon={<Navigation className="w-4 h-4" strokeWidth={1.5} />}
            onClick={handleRouteGuide}
            className="shrink-0 px-3"
          >
            {routeState === 'success' ? 'Route pinned' : 'Directions'}
          </Button>
        </div>

        {/* Guest / Face ID Role-Lock warning */}
        {guestLocked && (
          <div className="rounded-xl border border-status-warn/30 bg-status-warn-bg px-3 py-2.5 flex items-start gap-2.5">
            <Lock className="w-4 h-4 shrink-0 text-status-warn mt-0.5" strokeWidth={1.6} />
            <div className="text-[12.5px] leading-[1.45] text-ink">
              <div className="font-semibold text-status-warn">Guest charging lock active</div>
              <p className="text-ink-muted mt-0.5">
                Verify with owner Face ID or PIN before unlocking this charger.
              </p>
            </div>
          </div>
        )}

        {/* Everyday human connector selector */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="text-[13px] font-semibold text-ink leading-[1.4]">
              Choose an open bay
            </h3>
            <span className="text-[12px] text-ink-muted leading-[1.4] tabular-nums">
              {displayStation.availablePorts}/{displayStation.totalPorts} open
            </span>
          </div>

          <div className="space-y-2" role="radiogroup" aria-label="Available charging bays">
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
                    'w-full min-h-[56px] px-3 py-2.5 rounded-xl border text-left flex items-center justify-between gap-2',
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
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <div className="text-[14px] font-semibold leading-[1.38] text-ink">
                        {conn.bayName} · {conn.humanSpeedLabel}
                      </div>
                      <div className="text-[12.5px] font-mono tabular-nums text-ink-muted leading-[1.4]">
                        {formatUsd(conn.pricePerKwh)}/kWh
                      </div>
                    </div>
                  </div>
                  <StatusBadge
                    tone={isAvail ? 'ok' : 'neutral'}
                    label={isAvail ? 'Ready' : 'In use'}
                    withDot={isAvail}
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* Payment method selector (Portal Combobox with nested Escape isolation) */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[13px] font-semibold text-ink leading-[1.4]">Pay with</span>
            <span className="text-[12px] text-ink-muted leading-[1.4]">
              {guestLocked ? 'Locked by owner' : 'Auto-pay after unplug'}
            </span>
          </div>
          <Combobox
            value={paymentMethod}
            options={PAYMENT_METHODS}
            onChange={onChangePaymentMethod}
            disabled={guestLocked || isBusy}
            ariaLabel="Payment method for this session"
          />
        </div>

        {/* Multi-stage hardware handshake progress */}
        {stage !== 'idle' && (
          <div className="rounded-xl border border-line-strong bg-canvas p-3 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[13px] font-semibold text-ink leading-[1.4] flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-accent" strokeWidth={1.5} aria-hidden="true" />
                Starting charger
              </span>
              {stage === 'stalled' && <StatusBadge tone="warn" label="Weak signal" />}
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
                return (
                  <li key={step.key} className="flex items-center gap-2 text-[13px] leading-[1.4]">
                    {done ? (
                      <CheckCircle2
                        className="w-4 h-4 shrink-0 text-accent"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    ) : current && stage === 'stalled' ? (
                      <AlertTriangle
                        className="w-4 h-4 shrink-0 text-status-warn"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    ) : (
                      <span
                        className="relative inline-flex w-2 h-2 mx-1 shrink-0"
                        aria-hidden="true"
                      >
                        {current && (
                          <span className="live-badge-pulse absolute inset-0 rounded-full bg-accent" />
                        )}
                        <span
                          className={`relative w-2 h-2 rounded-full ${
                            current ? 'bg-accent' : 'bg-line-strong'
                          }`}
                        />
                      </span>
                    )}
                    <span className={done || current ? 'font-medium text-ink' : 'text-ink-subtle'}>
                      {step.label}
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>
        )}

        {/* Progressive disclosure: technical specs & copyable station code */}
        <div className="border-t border-line pt-1">
          <Collapsible
            indent
            trigger={
              <span className="text-[13px] font-medium text-ink-muted leading-[1.4]">
                Amenities & charger specs
              </span>
            }
          >
            <div className="space-y-1.5 text-[12.5px]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-ink-muted">Station ID</span>
                <CopyableValue value={displayStation.code} label="station ID" />
              </div>
              <div className="flex items-center justify-between gap-2 py-0.5">
                <span className="text-ink-muted">Amenities</span>
                <span className="text-ink font-medium text-right">{displayStation.amenityNote}</span>
              </div>
              <div className="flex items-center justify-between gap-2 py-0.5">
                <span className="text-ink-muted">Connector</span>
                <span className="font-mono tabular-nums text-ink">
                  {activeConnector?.standard ?? 'CCS / NACS'} · up to{' '}
                  {activeConnector?.powerKw ?? displayStation.maxPowerKw} kW
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 py-0.5">
                <span className="text-ink-muted">Compatibility</span>
                <span className="text-accent font-medium">Fits {VEHICLE_PROFILE.model}</span>
              </div>
            </div>
          </Collapsible>
        </div>

        {/* Manual charger code fallback */}
        <div>
          {!showManualFallback ? (
            <button
              type="button"
              onClick={() => setShowManualFallback(true)}
              className="min-h-[44px] min-w-[44px] py-1 inline-flex items-center gap-1.5 text-[13px] font-medium leading-[1.4] text-ink-muted hover:text-accent transition-colors duration-150"
            >
              <KeyRound className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
              Enter charger code manually
            </button>
          ) : (
            <div className="rounded-xl border border-line-strong bg-canvas p-3 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="manual-pillar-code"
                  className="text-[13px] font-semibold text-ink leading-[1.4]"
                >
                  Enter charger code
                </label>
                <span className="text-[12px] font-mono text-ink-subtle">
                  e.g. {displayStation.code}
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
                  placeholder={`e.g. ${displayStation.code}`}
                  className="flex-1 min-w-0 h-11 px-3 rounded-xl bg-surface border border-line-strong text-base font-mono text-ink placeholder:text-ink-subtle focus:outline-none focus:ring-2 focus:ring-accent/40"
                />
                <Button
                  variant="secondary"
                  actionState={manualSubmitState}
                  disabled={guestLocked}
                  onClick={handleManualConfirm}
                >
                  Confirm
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
