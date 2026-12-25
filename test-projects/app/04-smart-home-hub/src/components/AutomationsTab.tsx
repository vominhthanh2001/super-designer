import React, { useEffect, useRef, useState } from 'react';
import { Activity, Radio, Server } from 'lucide-react';
import type { AutomationRule, SmartHubProfile } from '../types';
import { MaterialSwitch } from './MaterialSwitch';
import { Button, type ButtonActionState } from './ui/Button';
import { CopyableValue } from './ui/CopyableValue';

interface AutomationsTabProps {
  hub: SmartHubProfile;
  automations: AutomationRule[];
  isOffline: boolean;
  onToggleRule: (ruleId: string) => void;
}

export const AutomationsTab: React.FC<AutomationsTabProps> = ({
  hub,
  automations,
  isOffline,
  onToggleRule,
}) => {
  const [pingState, setPingState] = useState<ButtonActionState>('idle');
  const [latencyMs, setLatencyMs] = useState<number | null>(12);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handlePing = () => {
    setPingState('loading');
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      if (isOffline) {
        setPingState('error');
        setLatencyMs(null);
      } else {
        setPingState('success');
        setLatencyMs(9 + Math.floor(Math.random() * 8));
      }
      timerRef.current = window.setTimeout(() => setPingState('idle'), 1400);
    }, 340);
  };

  return (
    <div className="space-y-4 px-3 py-3">
      {/* Automation Rules List */}
      <section aria-label="Quy tắc tự động hóa" className="space-y-2">
        <div className="flex items-baseline justify-between px-0.5">
          <h2 className="text-[13px] font-semibold leading-[1.4] text-ink-2">
            Tự động hóa tiết kiệm điện
          </h2>
          <span className="font-mono text-[11.5px] tabular-nums text-ink-3">
            {automations.filter((r) => r.enabled).length}/{automations.length} bật
          </span>
        </div>

        <div className="space-y-2">
          {automations.map((rule) => (
            <div
              key={rule.id}
              className={`flex items-center justify-between gap-2.5 rounded-2xl border p-3.5 transition-colors duration-150 ${
                rule.enabled
                  ? 'border-accent/30 bg-elevated'
                  : 'border-line bg-surface/75'
              }`}
            >
              <div className="min-w-0 space-y-1">
                <p className="text-[13.5px] font-semibold leading-[1.38] text-ink">
                  {rule.title}
                </p>
                <p className="text-[12px] leading-[1.4] text-ink-2">
                  {rule.scheduleOrTrigger}
                </p>
                <p className="font-mono text-[11px] leading-[1.4] tabular-nums text-ink-3">
                  {rule.roomLabel} · {rule.lastRun}
                </p>
              </div>

              <MaterialSwitch
                checked={rule.enabled}
                onChange={() => onToggleRule(rule.id)}
                ariaLabel={`Bật hoặc tắt kịch bản ${rule.title}`}
              />
            </div>
          ))}
        </div>
      </section>

      {/* Hub Hardware Info & Matter Diagnostics */}
      <section
        aria-label="Thông tin Hub nội bộ"
        className="rounded-2xl border border-line bg-elevated p-3.5 space-y-3"
      >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Server strokeWidth={1.5} className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
              <h2 className="truncate text-[14px] font-semibold leading-[1.4] text-ink">
                {hub.hubModel}
              </h2>
            </div>
            <span className="font-mono text-[11.5px] font-medium tabular-nums text-ink-2">
              {hub.firmware}
            </span>
          </div>

          <div className="divide-y divide-line border-t border-line">
            <div className="flex items-center justify-between gap-2 py-1">
              <span className="text-[12.5px] leading-[1.4] text-ink-2">
                Địa chỉ IP LAN
              </span>
              <CopyableValue value={hub.localIp} label="Địa chỉ IP LAN" />
            </div>
            <div className="flex items-center justify-between gap-2 py-1">
              <span className="text-[12.5px] leading-[1.4] text-ink-2">
                Mã ghép nối Matter
              </span>
              <CopyableValue value={hub.matterCode} label="Mã ghép nối Matter" />
            </div>
            <div className="flex items-center justify-between gap-2 py-2.5">
              <span className="inline-flex items-center gap-1.5 text-[12.5px] leading-[1.4] text-ink-2">
                <Radio strokeWidth={1.5} className="h-3.5 w-3.5 text-ink-3" aria-hidden="true" />
                Tín hiệu Thread
              </span>
              <span className="font-mono text-[12.5px] font-medium tabular-nums text-ink">
                {isOffline
                  ? 'Mất kết nối'
                  : `${hub.signalDbm} dBm · ${latencyMs !== null ? `${latencyMs} ms` : '—'}`}
              </span>
            </div>
          </div>

          <Button
            variant="tonal"
            size="sm"
            actionState={pingState}
            icon={<Activity strokeWidth={1.5} className="h-4 w-4" />}
            onClick={handlePing}
            className="w-full"
          >
            Kiểm tra độ trễ LAN
          </Button>
        </section>
    </div>
  );
};
