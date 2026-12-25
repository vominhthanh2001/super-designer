import React, { useEffect, useRef, useState } from 'react';
import { Type, Wifi } from 'lucide-react';
import type { AutomationRule, HubState, SmartHubProfile } from '../types';
import { MaterialSwitch } from './MaterialSwitch';
import { Button, type ButtonActionState } from './ui/Button';
import { Collapsible } from './ui/Collapsible';
import { Combobox, type ComboboxOption } from './ui/Combobox';
import { CopyableValue } from './ui/CopyableValue';

interface AutomationsTabProps {
  hub: SmartHubProfile;
  automations: AutomationRule[];
  isOffline: boolean;
  largeText: boolean;
  onToggleLargeText: () => void;
  hubState: HubState;
  onHubStateChange: (state: HubState) => void;
  onToggleRule: (ruleId: string) => void;
}

const PREVIEW_STATE_OPTIONS: ComboboxOption<HubState>[] = [
  { value: 'stable', label: 'Hoạt động bình thường', dotColor: '#1E6B47' },
  { value: 'syncing', label: 'Đang tải dữ liệu', dotColor: '#1E5E52' },
  { value: 'empty', label: 'Nhà chưa có thiết bị', dotColor: '#B46914' },
  { value: 'offline', label: 'Mất kết nối mạng', dotColor: '#B5352E' },
];

export const AutomationsTab: React.FC<AutomationsTabProps> = ({
  hub,
  automations,
  isOffline,
  largeText,
  onToggleLargeText,
  hubState,
  onHubStateChange,
  onToggleRule,
}) => {
  const [checkState, setCheckState] = useState<ButtonActionState>('idle');
  const [connectionLabel, setConnectionLabel] = useState<string>(
    'Kết nối ổn định · Phản hồi nhanh'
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
        setConnectionLabel('Đang mất mạng — kiểm tra lại Wi-Fi trong nhà');
      } else {
        setCheckState('success');
        setConnectionLabel('Kết nối ổn định · Phản hồi tức thì');
      }
      timerRef.current = window.setTimeout(() => setCheckState('idle'), 1400);
    }, 340);
  };

  return (
    <div className="space-y-4 px-3 py-3">
      {/* Everyday Family Automations */}
      <section aria-label="Lịch tự động trong nhà" className="space-y-2">
        <div className="flex items-baseline justify-between px-0.5">
          <h1 className="text-[14px] font-semibold leading-[1.4] text-ink">
            Lịch tự động giúp tiết kiệm &amp; an tâm
          </h1>
          <span className="font-mono text-[12px] tabular-nums text-ink-3">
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
                <p className="t-card-title text-[14px] font-semibold leading-[1.38] text-ink">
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
                ariaLabel={`Bật hoặc tắt lịch ${rule.title}`}
              />
            </div>
          ))}
        </div>
      </section>

      {/* Elder-Friendly Display Toggle */}
      <section
        aria-label="Cỡ chữ dễ đọc cho người lớn tuổi"
        className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-elevated p-3.5"
      >
        <div className="flex min-w-0 items-start gap-2.5">
          <Type
            strokeWidth={1.6}
            className="mt-0.5 h-5 w-5 shrink-0 text-accent"
            aria-hidden="true"
          />
          <div className="min-w-0">
            <p className="t-card-title text-[14.5px] font-semibold leading-[1.35] text-ink">
              Chữ lớn, dễ nhìn hơn
            </p>
            <p className="t-meta text-[12.5px] leading-[1.4] text-ink-2">
              Tăng cỡ chữ cho ông bà, cha mẹ
            </p>
          </div>
        </div>
        <MaterialSwitch
          checked={largeText}
          onChange={onToggleLargeText}
          ariaLabel="Bật hoặc tắt chế độ chữ lớn"
        />
      </section>

      {/* Collapsed Technical & Support Drawer (Zero Developer Chrome in Main Header!) */}
      <section
        aria-label="Thông tin kết nối và hỗ trợ kỹ thuật"
        className="rounded-2xl border border-line bg-elevated px-2 py-1"
      >
        <Collapsible
          defaultOpen={false}
          indent
          title="Kết nối & hỗ trợ kỹ thuật"
          trailing={isOffline ? 'Mất mạng' : 'Bình thường'}
        >
          <div className="space-y-3 pt-1">
            <div className="divide-y divide-line text-[13px]">
              <div className="flex items-center justify-between gap-2 py-2">
                <span className="text-ink-2">Bộ điều khiển</span>
                <span className="font-medium text-ink">
                  {hub.hubModel} · {hub.firmware}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 py-1">
                <span className="text-ink-2">Mã ghép nối thiết bị</span>
                <CopyableValue value={hub.matterCode} label="Mã ghép nối thiết bị" />
              </div>
              <div className="flex items-center justify-between gap-2 py-1">
                <span className="text-ink-2">Địa chỉ mạng nội bộ</span>
                <CopyableValue value={hub.localIp} label="Địa chỉ mạng nội bộ" />
              </div>
              <div className="flex items-center justify-between gap-2 py-2">
                <span className="text-ink-2">Trạng thái kết nối</span>
                <span className="text-right font-medium text-ink">
                  {isOffline ? 'Đang mất mạng' : connectionLabel}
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
              Kiểm tra kết nối trong nhà
            </Button>

            {/* Discreet prototype state preview tucked inside collapsed support area */}
            <div className="space-y-1.5 border-t border-line pt-3">
              <p className="text-[12px] font-medium leading-[1.4] text-ink-3">
                Thử trạng thái màn hình (dành cho kỹ thuật viên)
              </p>
              <Combobox
                options={PREVIEW_STATE_OPTIONS}
                value={hubState}
                onChange={onHubStateChange}
                ariaLabel="Thử trạng thái màn hình ứng dụng"
                fullWidth
              />
            </div>
          </div>
        </Collapsible>
      </section>
    </div>
  );
};
