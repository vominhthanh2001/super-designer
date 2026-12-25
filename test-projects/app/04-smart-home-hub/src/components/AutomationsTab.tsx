import React, { useEffect, useRef, useState } from 'react';
import { Type, Wifi } from 'lucide-react';
import type { AutomationRule, SmartHubProfile } from '../types';
import { MaterialSwitch } from './MaterialSwitch';
import { Button, type ButtonActionState } from './ui/Button';
import { Collapsible } from './ui/Collapsible';
import { CopyableValue } from './ui/CopyableValue';

interface AutomationsTabProps {
  hub: SmartHubProfile;
  automations: AutomationRule[];
  isOffline: boolean;
  largeText: boolean;
  onToggleLargeText: () => void;
  onToggleRule: (ruleId: string) => void;
}

export const AutomationsTab: React.FC<AutomationsTabProps> = ({
  hub,
  automations,
  isOffline,
  largeText,
  onToggleLargeText,
  onToggleRule,
}) => {
  const [checkState, setCheckState] = useState<ButtonActionState>('idle');
  const [connectionLabel, setConnectionLabel] = useState<string>(
    'Connected · Fast local response'
  );
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleCheckConnection = () => {
    setCheckState('loading');
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      if (isOffline) {
        setCheckState('error');
        setConnectionLabel('Offline — check your home Wi-Fi router');
      } else {
        setCheckState('success');
        setConnectionLabel('Connected · Instant local response');
      }
      timerRef.current = window.setTimeout(() => setCheckState('idle'), 1400);
    }, 340);
  };

  return (
    <div className="space-y-3.5 px-3 py-3">
      {/* Everyday Family Routines */}
      <section aria-label="Home routines" className="space-y-2">
        <div className="flex items-baseline justify-between px-0.5">
          <h1 className="text-[14px] font-semibold leading-[1.4] text-ink">
            Routines for comfort &amp; peace of mind
          </h1>
          <span className="font-mono text-[12px] tabular-nums text-ink-3">
            {automations.filter((r) => r.enabled).length}/{automations.length} on
          </span>
        </div>

        <div className="space-y-2">
          {automations.map((rule) => (
            <div
              key={rule.id}
              className={`flex items-center justify-between gap-2.5 rounded-[18px] border p-3.5 transition-colors duration-150 ${
                rule.enabled
                  ? 'border-accent/30 bg-elevated shadow-card-active'
                  : 'border-line bg-surface/85'
              }`}
            >
              <div className="min-w-0 space-y-1">
                <p className="t-card-title text-[14px] font-semibold leading-[1.35] text-ink">
                  {rule.title}
                </p>
                <p className="t-meta text-[12.5px] leading-[1.42] text-ink-2">
                  {rule.plainSummary}
                </p>
                <p className="text-[11.5px] leading-[1.4] text-ink-3">
                  {rule.roomLabel} · {rule.lastRun}
                </p>
              </div>

              <MaterialSwitch
                checked={rule.enabled}
                onChange={() => onToggleRule(rule.id)}
                ariaLabel={`Toggle routine ${rule.title}`}
              />
            </div>
          ))}
        </div>
      </section>

      {/* Elder-Friendly Display Toggle */}
      <section
        aria-label="Large text accessibility"
        className="flex items-center justify-between gap-3 rounded-[18px] border border-line bg-elevated p-3.5 shadow-card"
      >
        <div className="flex min-w-0 items-start gap-2.5">
          <Type
            strokeWidth={1.65}
            className="mt-0.5 h-5 w-5 shrink-0 text-accent"
            aria-hidden="true"
          />
          <div className="min-w-0">
            <p className="t-card-title text-[14.5px] font-semibold leading-[1.35] text-ink">
              Large Text
            </p>
            <p className="t-meta text-[12.5px] leading-[1.4] text-ink-2">
              Bigger, clearer labels for effortless reading
            </p>
          </div>
        </div>
        <MaterialSwitch
          checked={largeText}
          onChange={onToggleLargeText}
          ariaLabel="Toggle large text mode"
        />
      </section>

      {/* Collapsed Hub & Connection Details */}
      <section
        aria-label="Connection and hub details"
        className="rounded-[18px] border border-line bg-elevated px-2 py-1 shadow-card"
      >
        <Collapsible
          defaultOpen={false}
          indent
          title="Connection & hub details"
          trailing={isOffline ? 'Offline' : 'Healthy'}
        >
          <div className="space-y-3 pt-1">
            <div className="divide-y divide-line text-[13px]">
              <div className="flex items-center justify-between gap-2 py-2">
                <span className="text-ink-2">Home hub</span>
                <span className="font-medium text-ink">
                  {hub.hubModel} · {hub.firmware}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 py-1">
                <span className="text-ink-2">Matter pairing code</span>
                <CopyableValue value={hub.matterCode} label="Matter pairing code" />
              </div>
              <div className="flex items-center justify-between gap-2 py-1">
                <span className="text-ink-2">Local network IP</span>
                <CopyableValue value={hub.localIp} label="Local network IP" />
              </div>
              <div className="flex items-center justify-between gap-2 py-2">
                <span className="text-ink-2">Hub status</span>
                <span className="text-right font-medium text-ink">
                  {isOffline ? 'Offline' : connectionLabel}
                </span>
              </div>
            </div>

            <Button
              variant="tonal"
              size="sm"
              actionState={checkState}
              icon={<Wifi strokeWidth={1.55} className="h-4 w-4" />}
              onClick={handleCheckConnection}
              className="w-full"
            >
              Check home connection
            </Button>
          </div>
        </Collapsible>
      </section>
    </div>
  );
};
