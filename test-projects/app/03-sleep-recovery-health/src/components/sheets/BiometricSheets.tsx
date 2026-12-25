import { useEffect, useRef, useState } from 'react';
import { Save } from 'lucide-react';
import type { BiometricAnomaly, NightRecord } from '../../data/biometrics';
import { Button, type ButtonActionState } from '../ui/Button';
import { CopyableValue } from '../ui/CopyableValue';
import { OverlaySurface } from '../ui/OverlaySurface';
import { StatusBadge, type StatusTone } from '../ui/StatusBadge';
import { useRetainedValue } from '../ui/useRetainedValue';

interface JournalSheetProps {
  night: NightRecord | null;
  draft: string;
  onDraftChange: (value: string) => void;
  onSave: (nightId: string, value: string) => void;
  onClose: () => void;
  bleDisconnected: boolean;
}

const QUICK_TAGS = ['Tắt màn hình sớm', 'Đi bộ tối', 'Cà phê chiều', 'Tập nặng'];

export function JournalSheet({
  night,
  draft,
  onDraftChange,
  onSave,
  onClose,
  bleDisconnected,
}: JournalSheetProps) {
  const displayNight = useRetainedValue(night);
  const [saveState, setSaveState] = useState<ButtonActionState>('idle');
  const timerA = useRef<number | null>(null);
  const timerB = useRef<number | null>(null);

  useEffect(() => {
    if (night) setSaveState('idle');
    return () => {
      if (timerA.current) window.clearTimeout(timerA.current);
      if (timerB.current) window.clearTimeout(timerB.current);
    };
  }, [night]);

  const handleSave = () => {
    if (!displayNight || saveState === 'loading') return;
    setSaveState('loading');
    timerA.current = window.setTimeout(() => {
      onSave(displayNight.id, draft);
      setSaveState('success');
      timerB.current = window.setTimeout(() => {
        onClose();
      }, 650);
    }, 360);
  };

  const appendTag = (tag: string) => {
    const next = draft.trim() ? `${draft.trim()} · ${tag}` : tag;
    onDraftChange(next);
  };

  return (
    <OverlaySurface
      open={Boolean(night)}
      onClose={onClose}
      title={displayNight ? `Nhật ký đêm ${displayNight.shortDate}` : 'Nhật ký giấc ngủ'}
      subtitle={displayNight ? `${displayNight.bedtimeLabel} → ${displayNight.waketimeLabel}` : undefined}
      footer={
        <div className="flex items-center gap-2.5">
          <Button variant="ghost" onClick={onClose} className="flex-1">
            Đóng
          </Button>
          <Button
            variant="primary"
            actionState={saveState}
            icon={<Save className="h-4 w-4" strokeWidth={1.6} />}
            onClick={handleSave}
            className="flex-[1.5]"
          >
            {saveState === 'loading'
              ? 'Đang lưu…'
              : saveState === 'success'
                ? 'Đã lưu'
                : 'Lưu nhật ký'}
          </Button>
        </div>
      }
    >
      {displayNight && (
        <div className="space-y-3.5">
          {bleDisconnected && (
            <div className="rounded-xl bg-accent/10 border border-accent-line px-3 py-2 text-[12.5px] leading-[1.45] text-accent">
              Đang ngoại tuyến BLE — bản nháp được lưu cục bộ trên máy.
            </div>
          )}

          <div>
            <label
              htmlFor="sleep-journal-input"
              className="block text-[12.5px] font-medium text-ink-2 mb-1.5 leading-[1.4]"
            >
              Ghi nhận cảm giác khi thức dậy
            </label>
            <textarea
              id="sleep-journal-input"
              rows={4}
              value={draft}
              onChange={(e) => onDraftChange(e.target.value)}
              placeholder="Ví dụ: ngủ sâu ngay sau 15 phút, sáng tỉnh táo..."
              className="w-full rounded-xl bg-canvas border border-line-strong px-3.5 py-2.5 text-base leading-[1.5] text-ink placeholder:text-ink-3 focus:outline-none focus:ring-2 focus:ring-accent/70 resize-none"
            />
          </div>

          <div className="space-y-1.5">
            <p className="text-[12px] text-ink-3 leading-[1.4]">Thẻ ghi nhanh</p>
            <div className="flex flex-wrap gap-2">
              {QUICK_TAGS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => appendTag(tag)}
                  className="min-h-[44px] rounded-xl bg-elevated border border-line px-3 py-1.5 text-[12.5px] leading-[1.4] text-ink-2 hover:bg-hover hover:text-ink active:scale-[0.98] transition-colors touch-manipulation"
                >
                  + {tag}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </OverlaySurface>
  );
}

interface AnomalyDetailSheetProps {
  anomaly: BiometricAnomaly | null;
  privacyLocked: boolean;
  onClose: () => void;
}

function severityTone(sev: BiometricAnomaly['severity']): StatusTone {
  if (sev === 'ok') return 'sage';
  if (sev === 'bad') return 'danger';
  return 'accent';
}

export function AnomalyDetailSheet({
  anomaly,
  privacyLocked,
  onClose,
}: AnomalyDetailSheetProps) {
  const displayItem = useRetainedValue(anomaly);

  return (
    <OverlaySurface
      open={Boolean(anomaly)}
      onClose={onClose}
      title="Chi tiết biến động sinh trắc"
      subtitle={displayItem?.timestamp}
      footer={
        <Button variant="secondary" fullWidth onClick={onClose}>
          Đã hiểu
        </Button>
      }
    >
      {displayItem && (
        <div className="space-y-4">
          <div className="flex items-start justify-between gap-2.5">
            <h3 className="text-[14.5px] font-medium leading-[1.45] text-ink">
              {displayItem.title}
            </h3>
            <StatusBadge
              tone={severityTone(displayItem.severity)}
              label={displayItem.statusLabel}
              dot
            />
          </div>

          <div className="rounded-xl bg-canvas border border-line p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2 text-[12.5px]">
              <span className="text-ink-3">Chỉ số ghi nhận</span>
              <span className="font-mono font-medium tabular-nums text-ink">
                {privacyLocked ? 'Đang ẩn' : displayItem.metricSummary}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 text-[12.5px]">
              <span className="text-ink-3">Độ lệch nền</span>
              <span className="font-mono font-medium tabular-nums text-accent">
                {privacyLocked ? '••' : displayItem.deltaLabel}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 text-[12.5px] pt-1 border-t border-line">
              <span className="text-ink-3">Mã sự kiện</span>
              <CopyableValue value={displayItem.code} label="mã sự kiện sinh trắc" />
            </div>
          </div>

          <div className="ml-2 pl-3.5 border-l border-line-strong space-y-2.5 text-[13px] leading-[1.55]">
            <div>
              <p className="text-[11.5px] font-medium uppercase tracking-[0.05em] text-ink-3">
                Bối cảnh cảm biến
              </p>
              <p className="mt-1 text-ink-2">{displayItem.context}</p>
            </div>
            <div>
              <p className="text-[11.5px] font-medium uppercase tracking-[0.05em] text-ink-3">
                Khuyến nghị phục hồi
              </p>
              <p className="mt-1 text-ink">{displayItem.recommendation}</p>
            </div>
          </div>
        </div>
      )}
    </OverlaySurface>
  );
}
