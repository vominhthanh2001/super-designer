import { useEffect, useMemo, useState } from 'react';
import { Activity, Plus, Search, Trash2 } from 'lucide-react';
import type {
  AtmosphereTheme,
  AutomationRule,
  OpticalMode,
  OverlayTab,
  RoomStatus,
  SensorLogEntry,
  SmartRoom,
} from '../types/luma';
import { contrastOnCompositedChrome, formatRatio } from '../utils/contrast';
import {
  inspectEffects,
  runFpsBenchmark,
  type BenchmarkResult,
  type EffectsSnapshot,
} from '../utils/telemetry';
import {
  Button,
  Collapsible,
  Combobox,
  CopyableValue,
  Field,
  Input,
  OverlaySurface,
  PageTransition,
  RevealItem,
  RevealRegion,
  SegmentedTabs,
  StatePanel,
  StatusBadge,
  Switch,
  useRetainedValue,
  type ButtonActionState,
} from './ui';

export interface InspectorOverlaySheetProps {
  open: boolean;
  onClose: () => void;
  tab: OverlayTab;
  onTabChange: (tab: OverlayTab) => void;
  atmosphere: AtmosphereTheme;
  opticalMode: OpticalMode;
  onOpticalModeChange: (mode: OpticalMode) => void;
  rooms: SmartRoom[];
  automations: AutomationRule[];
  onToggleAutomation: (id: string) => void;
  onAddAutomation: (rule: Omit<AutomationRule, 'id' | 'lastRun' | 'enabled'>) => void;
  onDeleteAutomation: (id: string) => void;
  simulateNetworkFail: boolean;
  onSimulateNetworkFailChange: (next: boolean) => void;
  logs: SensorLogEntry[];
  readOnly: boolean;
}

const SHEET_TABS: Array<{ value: OverlayTab; label: string }> = [
  { value: 'automations', label: 'Kịch bản' },
  { value: 'logs', label: 'Nhật ký' },
  { value: 'optical', label: 'Quang học' },
];

const LOG_STATUS_OPTIONS: Array<{ value: 'all' | RoomStatus; label: string }> = [
  { value: 'all', label: 'Mọi trạng thái' },
  { value: 'ok', label: 'Ổn định' },
  { value: 'warn', label: 'Cảnh báo' },
  { value: 'bad', label: 'Ngoại tuyến' },
  { value: 'neutral', label: 'Chờ' },
];

export function InspectorOverlaySheet({
  open,
  onClose,
  tab,
  onTabChange,
  atmosphere,
  opticalMode,
  onOpticalModeChange,
  rooms,
  automations,
  onToggleAutomation,
  onAddAutomation,
  onDeleteAutomation,
  simulateNetworkFail,
  onSimulateNetworkFailChange,
  logs,
  readOnly,
}: InspectorOverlaySheetProps) {
  // Retain active tab snapshot throughout exit transition so modal closes in 1 rigid motion
  const displayTab = useRetainedValue(open ? tab : null, tab);

  // Automation form state
  const [newName, setNewName] = useState('');
  const [newRoomId, setNewRoomId] = useState(rooms[0]?.id ?? 'living');
  const [newTrigger, setNewTrigger] = useState('22:00 mỗi ngày');
  const [newAction, setNewAction] = useState('2700K · 20%');
  const [formError, setFormError] = useState('');
  const [saveState, setSaveState] = useState<ButtonActionState>('idle');

  // Editorial log filters (zero admin checkboxes / CSV import in Experience mode)
  const [logQuery, setLogQuery] = useState('');
  const [logStatus, setLogStatus] = useState<'all' | RoomStatus>('all');

  // Optical benchmark & post-commit blur inspection
  const [benchmark, setBenchmark] = useState<BenchmarkResult | null>(null);
  const [benchmarking, setBenchmarking] = useState(false);
  const [liveSnapshot, setLiveSnapshot] = useState<EffectsSnapshot | null>(null);

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => {
      setLiveSnapshot(inspectEffects());
    }, 260);
    return () => window.clearTimeout(timer);
  }, [open, opticalMode, tab, atmosphere.id]);

  const roomOptions = useMemo(
    () => rooms.map((r) => ({ value: r.id, label: r.name, hint: r.code })),
    [rooms]
  );

  const filteredLogs = useMemo(() => {
    const q = logQuery.trim().toLowerCase();
    return logs.filter((entry) => {
      if (logStatus !== 'all' && entry.status !== logStatus) return false;
      if (!q) return true;
      return (
        entry.roomName.toLowerCase().includes(q) ||
        entry.event.toLowerCase().includes(q) ||
        entry.actor.toLowerCase().includes(q)
      );
    });
  }, [logs, logQuery, logStatus]);

  const contrastRows = useMemo(() => {
    const micaAlpha = atmosphere.chromeAlphaMica;
    const solidAlpha = atmosphere.chromeAlphaSolid;
    const roles = [
      { label: 'Chữ chính', hex: atmosphere.inkPrimaryHex },
      { label: 'Chữ phụ', hex: atmosphere.inkSecondaryHex },
      { label: 'Nhãn mờ', hex: atmosphere.inkMutedHex },
      { label: 'Điểm nhấn', hex: atmosphere.accentHex },
    ];
    return roles.map((role) => ({
      ...role,
      micaWorst: contrastOnCompositedChrome(
        role.hex,
        atmosphere.chromeRgb,
        micaAlpha,
        atmosphere.backdropWorstHex
      ),
      solidChrome: contrastOnCompositedChrome(
        role.hex,
        atmosphere.chromeRgb,
        solidAlpha,
        atmosphere.backdropWorstHex
      ),
    }));
  }, [atmosphere]);

  const opticalTokens = useMemo(() => {
    const [r, g, b] = atmosphere.chromeRgb;
    const alpha =
      opticalMode === 'mica' ? atmosphere.chromeAlphaMica : atmosphere.chromeAlphaSolid;
    return [
      {
        label: 'Backdrop Filter',
        token:
          opticalMode === 'mica'
            ? 'backdrop-filter: blur(12px) saturate(1.18);'
            : 'backdrop-filter: none;',
      },
      {
        label: 'WebKit Prefix',
        token:
          opticalMode === 'mica'
            ? '-webkit-backdrop-filter: blur(12px) saturate(1.18);'
            : '-webkit-backdrop-filter: none;',
      },
      {
        label: 'Surface RGBA',
        token: `background-color: rgba(${r}, ${g}, ${b}, ${alpha});`,
      },
      {
        label: 'GPU Layer',
        token: 'transform: translateZ(0);',
      },
    ];
  }, [atmosphere, opticalMode]);

  const handleCreateRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (newName.trim().length < 3) {
      setFormError('Tên kịch bản cần ít nhất 3 ký tự.');
      setSaveState('error');
      window.setTimeout(() => setSaveState('idle'), 1400);
      return;
    }
    const targetRoom = rooms.find((r) => r.id === newRoomId) ?? rooms[0];
    if (!targetRoom) {
      setFormError('Chưa có phòng hợp lệ.');
      return;
    }
    onAddAutomation({
      name: newName.trim(),
      roomId: targetRoom.id,
      roomName: targetRoom.name,
      triggerLabel: newTrigger.trim() || 'Thủ công',
      actionLabel: newAction.trim() || '3400K · 50%',
    });
    setNewName('');
    setFormError('');
    setSaveState('success');
    window.setTimeout(() => setSaveState('idle'), 1200);
  };

  const handleRunBenchmark = async () => {
    setBenchmarking(true);
    try {
      const result = await runFpsBenchmark(2000);
      setBenchmark(result);
    } finally {
      setBenchmarking(false);
    }
  };

  const sheetTitle =
    displayTab === 'automations'
      ? 'Kịch bản tự động'
      : displayTab === 'logs'
        ? 'Nhật ký không gian'
        : 'Kiểm định quang học';

  const sheetContext =
    displayTab === 'automations'
      ? `${automations.filter((a) => a.enabled).length}/${automations.length} đang bật`
      : displayTab === 'logs'
        ? `${filteredLogs.length}/${logs.length} ghi nhận`
        : `${atmosphere.name} · ${opticalMode === 'mica' ? 'Mica 12px' : 'Đục 98%'}`;

  return (
    <OverlaySurface
      open={open}
      onClose={onClose}
      title={sheetTitle}
      context={sheetContext}
      placement="modal-center"
      maxWidthClass={displayTab === 'logs' ? 'md:max-w-[780px]' : 'md:max-w-[640px]'}
      opticalName="Spatial Glass Modal"
      headerSlot={
        <SegmentedTabs
          ariaLabel="Chuyển mục trong hộp điều khiển"
          fullWidth
          options={SHEET_TABS}
          value={displayTab}
          onChange={onTabChange}
        />
      }
      footer={
        <div className="flex items-center justify-between gap-3">
          <span className="font-mono text-[11px] tabular-nums text-[var(--ink-muted)]">
            Blur hiện tại: {opticalMode === 'solid' ? 0 : (liveSnapshot?.visibleBlurs ?? 1)}/2
          </span>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Đóng
          </Button>
        </div>
      }
    >
      <PageTransition transitionKey={displayTab}>
        {displayTab === 'automations' && (
          <div className="space-y-4">
            {/* Optimistic Rollback Test Toggle */}
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-[var(--border-hairline)]">
              <div>
                <p className="text-xs font-medium text-[var(--ink-primary)]">
                  Mô phỏng lỗi mạng khi bật/tắt
                </p>
                <p className="text-[11px] text-[var(--ink-muted)]">
                  Kiểm chứng hoàn tác optimistic UI
                </p>
              </div>
              <Switch
                checked={simulateNetworkFail}
                tone="danger"
                ariaLabel="Mô phỏng lỗi mạng"
                onChange={() => onSimulateNetworkFailChange(!simulateNetworkFail)}
              />
            </div>

            {/* Staggered List of Automations */}
            <ul className="divide-y divide-[var(--border-hairline)]" role="list">
              {automations.map((rule, idx) => (
                <li key={rule.id}>
                  <RevealItem index={idx} className="flex items-start justify-between gap-3 py-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium leading-[1.4] text-[var(--ink-primary)]">
                        {rule.name}
                      </p>
                      <p className="mt-0.5 text-xs text-[var(--ink-muted)] truncate">
                        {rule.roomName}
                      </p>
                      <p className="mt-1 font-mono text-[11px] tabular-nums text-[var(--ink-secondary)]">
                        {rule.triggerLabel} → {rule.actionLabel} · Lần cuối {rule.lastRun}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <Switch
                        checked={rule.enabled}
                        disabled={readOnly}
                        ariaLabel={`${rule.enabled ? 'Tắt' : 'Bật'} ${rule.name}`}
                        onChange={() => onToggleAutomation(rule.id)}
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        disabled={readOnly}
                        aria-label={`Xóa ${rule.name}`}
                        onClick={() => onDeleteAutomation(rule.id)}
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </Button>
                    </div>
                  </RevealItem>
                </li>
              ))}
            </ul>

            {/* Collapsible Create Form */}
            <Collapsible
              title="Thêm kịch bản mới"
              defaultOpen={false}
              indent
              className="pt-3 border-t border-[var(--border-hairline)]"
            >
              <form onSubmit={handleCreateRule} className="pt-2 pb-1 space-y-3">
                <Field label="Tên kịch bản" htmlFor="auto-name" error={formError}>
                  <Input
                    id="auto-name"
                    placeholder="Ví dụ: Hạ đèn phòng khách lúc 22h"
                    value={newName}
                    disabled={readOnly}
                    aria-invalid={Boolean(formError)}
                    onChange={(e) => {
                      setNewName(e.target.value);
                      if (formError) setFormError('');
                    }}
                  />
                </Field>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Field label="Không gian" htmlFor="auto-room">
                    <Combobox
                      id="auto-room"
                      ariaLabel="Chọn không gian"
                      searchable
                      options={roomOptions}
                      value={newRoomId}
                      disabled={readOnly}
                      onChange={setNewRoomId}
                    />
                  </Field>
                  <Field label="Điều kiện" htmlFor="auto-trigger">
                    <Input
                      id="auto-trigger"
                      value={newTrigger}
                      disabled={readOnly}
                      onChange={(e) => setNewTrigger(e.target.value)}
                    />
                  </Field>
                </div>
                <Field label="Hành động" htmlFor="auto-action">
                  <Input
                    id="auto-action"
                    value={newAction}
                    disabled={readOnly}
                    onChange={(e) => setNewAction(e.target.value)}
                  />
                </Field>
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  actionState={saveState}
                  icon={<Plus className="h-4 w-4 shrink-0" aria-hidden="true" />}
                  disabled={readOnly}
                  className="w-full"
                >
                  <span>{saveState === 'success' ? 'Đã lưu kịch bản' : 'Lưu kịch bản'}</span>
                </Button>
              </form>
            </Collapsible>
          </div>
        )}

        {displayTab === 'logs' && (
          <RevealRegion direction="from-bottom" className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
              <div className="relative flex-1 min-w-0">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]"
                  aria-hidden="true"
                />
                <Input
                  type="search"
                  aria-label="Tìm trong nhật ký"
                  placeholder="Tìm phòng, sự kiện, người thao tác..."
                  value={logQuery}
                  onChange={(e) => setLogQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
              <Combobox
                ariaLabel="Lọc trạng thái nhật ký"
                options={LOG_STATUS_OPTIONS}
                value={logStatus}
                onChange={setLogStatus}
                menuAlign="right"
                className="sm:w-[168px]"
              />
            </div>

            {filteredLogs.length === 0 ? (
              <StatePanel
                icon={<Search className="h-6 w-6" />}
                title="Không có bản ghi phù hợp"
                description="Điều chỉnh từ khóa hoặc xóa bộ lọc trạng thái."
                actionLabel="Đặt lại bộ lọc"
                onAction={() => {
                  setLogQuery('');
                  setLogStatus('all');
                }}
              />
            ) : (
              <>
                {/* Calm Editorial 5-Column Ledger (Desktop) */}
                <div className="hidden sm:block overflow-x-auto rounded-input border border-[var(--border-hairline)] bg-[var(--surface-solid)]">
                  <table className="w-full border-collapse text-left tabular-nums">
                    <thead className="sticky top-0 z-10 bg-[var(--surface-solid-subtle)] border-b border-[var(--border-hairline)]">
                      <tr>
                        <th className="sticky left-0 z-20 bg-[var(--surface-solid-subtle)] px-3.5 py-2.5 text-[11px] font-semibold text-[var(--ink-secondary)] whitespace-nowrap">
                          Thời gian
                        </th>
                        <th className="px-3.5 py-2.5 text-[11px] font-semibold text-[var(--ink-secondary)]">
                          Không gian
                        </th>
                        <th className="px-3.5 py-2.5 text-[11px] font-semibold text-[var(--ink-secondary)]">
                          Sự kiện
                        </th>
                        <th className="px-3.5 py-2.5 text-right text-[11px] font-semibold text-[var(--ink-secondary)] whitespace-nowrap">
                          Giá trị
                        </th>
                        <th className="px-3.5 py-2.5 text-right text-[11px] font-semibold text-[var(--ink-secondary)] whitespace-nowrap">
                          Trạng thái
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-hairline)]">
                      {filteredLogs.map((entry) => (
                        <tr key={entry.id} className="hover:bg-[var(--surface-solid-hover)] transition-colors duration-150">
                          <td className="sticky left-0 z-10 bg-[var(--surface-solid)] px-3.5 py-3 font-mono text-xs text-[var(--ink-muted)] whitespace-nowrap">
                            {entry.timestamp}
                          </td>
                          <td className="px-3.5 py-3 min-w-[180px]">
                            <p className="text-xs font-medium text-[var(--ink-primary)] leading-[1.4]">
                              {entry.roomName}
                            </p>
                            <p className="text-[11px] text-[var(--ink-muted)]">{entry.actor}</p>
                          </td>
                          <td className="px-3.5 py-3 text-xs text-[var(--ink-secondary)]">
                            {entry.event}
                          </td>
                          <td className="px-3.5 py-3 text-right font-mono text-xs whitespace-nowrap">
                            <span className="block font-medium text-[var(--ink-primary)]">
                              {entry.valueText}
                            </span>
                            <span className="block text-[11px] text-[var(--ink-muted)]">
                              {entry.deltaText}
                            </span>
                          </td>
                          <td className="px-3.5 py-3 text-right whitespace-nowrap">
                            <StatusBadge status={entry.status} label={entry.statusLabel} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Mobile Editorial Stacked Ledger */}
                <ul
                  className="sm:hidden divide-y divide-[var(--border-hairline)] rounded-input border border-[var(--border-hairline)] bg-[var(--surface-solid)]"
                  role="list"
                >
                  {filteredLogs.map((entry) => (
                    <li key={entry.id} className="px-3.5 py-3 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs tabular-nums text-[var(--ink-muted)]">
                          {entry.timestamp}
                        </span>
                        <StatusBadge status={entry.status} label={entry.statusLabel} />
                      </div>
                      <p className="text-sm font-medium text-[var(--ink-primary)] leading-[1.4]">
                        {entry.event}
                      </p>
                      <p className="text-xs text-[var(--ink-muted)]">{entry.roomName}</p>
                      <div className="flex items-center justify-between gap-2 pt-0.5 text-xs">
                        <span className="text-[var(--ink-secondary)]">{entry.actor}</span>
                        <span className="font-mono tabular-nums text-[var(--ink-primary)]">
                          {entry.valueText} ({entry.deltaText})
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </RevealRegion>
        )}

        {displayTab === 'optical' && (
          <div className="space-y-5">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-[var(--ink-primary)]">
                Chế độ vật liệu bề mặt
              </p>
              <SegmentedTabs
                ariaLabel="Chuyển đổi vật liệu kính trong kiểm định"
                fullWidth
                options={[
                  { value: 'mica', label: 'Frosted Mica (12px)' },
                  { value: 'solid', label: 'High-Contrast Đục' },
                ]}
                value={opticalMode}
                onChange={onOpticalModeChange}
              />
            </div>

            {/* Real WCAG AA Contrast Matrix */}
            <div className="space-y-2">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-xs font-semibold text-[var(--ink-primary)]">
                  Tương phản thực đo (WCAG 2.1)
                </h3>
                <span className="font-mono text-[11px] tabular-nums text-[var(--ink-muted)]">
                  Alpha{' '}
                  {opticalMode === 'mica'
                    ? atmosphere.chromeAlphaMica
                    : atmosphere.chromeAlphaSolid}
                </span>
              </div>
              <div className="overflow-x-auto rounded-input border border-[var(--border-hairline)] bg-[var(--surface-solid)]">
                <table className="w-full border-collapse text-left tabular-nums">
                  <thead className="bg-[var(--surface-solid-subtle)] border-b border-[var(--border-hairline)]">
                    <tr>
                      <th className="px-3 py-2 text-[11px] font-semibold text-[var(--ink-secondary)]">
                        Vai trò chữ
                      </th>
                      <th className="px-3 py-2 text-right text-[11px] font-semibold text-[var(--ink-secondary)]">
                        Mica (xấu nhất)
                      </th>
                      <th className="px-3 py-2 text-right text-[11px] font-semibold text-[var(--ink-secondary)]">
                        Đục 98%
                      </th>
                      <th className="px-3 py-2 text-right text-[11px] font-semibold text-[var(--ink-secondary)]">
                        Chuẩn AA
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-hairline)]">
                    {contrastRows.map((row) => {
                      const activeRatio = opticalMode === 'mica' ? row.micaWorst : row.solidChrome;
                      const passes = activeRatio >= 4.5;
                      return (
                        <tr key={row.label}>
                          <td className="px-3 py-2 text-xs text-[var(--ink-primary)]">
                            <span className="inline-flex items-center gap-2">
                              <span
                                aria-hidden="true"
                                className="h-3 w-3 shrink-0 rounded-full border border-[var(--border-strong)]"
                                style={{ backgroundColor: row.hex }}
                              />
                              <span>{row.label}</span>
                            </span>
                          </td>
                          <td className="px-3 py-2 text-right font-mono text-xs text-[var(--ink-primary)]">
                            {formatRatio(row.micaWorst)}
                          </td>
                          <td className="px-3 py-2 text-right font-mono text-xs text-[var(--ink-secondary)]">
                            {formatRatio(row.solidChrome)}
                          </td>
                          <td className="px-3 py-2 text-right">
                            <StatusBadge
                              status={passes ? 'ok' : 'bad'}
                              label={passes ? 'Đạt AA' : 'Dưới 4.5'}
                            />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Collapsible Selective Copyable CSS Tokens */}
            <Collapsible
              title="Token CSS quang học"
              defaultOpen={false}
              indent
              className="pt-2 border-t border-[var(--border-hairline)]"
              bodyClassName="pt-2 pb-1 space-y-2"
            >
              {opticalTokens.map((item) => (
                <div
                  key={item.label}
                  className="flex flex-wrap items-center justify-between gap-2 text-xs"
                >
                  <span className="text-[var(--ink-muted)] shrink-0">{item.label}</span>
                  <CopyableValue variant="token" value={item.token} label={item.label} />
                </div>
              ))}
            </Collapsible>

            {/* Live Compositor Telemetry */}
            <div className="space-y-3 pt-2 border-t border-[var(--border-hairline)]">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-semibold text-[var(--ink-primary)]">
                  Ngân sách Blur & FPS thực tế
                </h3>
                <Button
                  variant="primary"
                  size="sm"
                  loading={benchmarking}
                  icon={<Activity className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
                  onClick={handleRunBenchmark}
                  className="min-w-[116px]"
                >
                  <span>{benchmarking ? 'Đang đo…' : 'Đo 2 giây'}</span>
                </Button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-3 rounded-input border border-[var(--border-hairline)] bg-[var(--surface-solid)] p-3.5 font-mono tabular-nums">
                <div>
                  <span className="block font-sans text-[11px] text-[var(--ink-muted)]">FPS TB</span>
                  <span className="text-sm font-semibold text-[var(--ink-primary)]">
                    {benchmark ? `${benchmark.avgFps} FPS` : 'Chưa đo'}
                  </span>
                </div>
                <div>
                  <span className="block font-sans text-[11px] text-[var(--ink-muted)]">p95 Frame</span>
                  <span className="text-sm font-semibold text-[var(--ink-primary)]">
                    {benchmark ? `${benchmark.p95FrameMs} ms` : '—'}
                  </span>
                </div>
                <div>
                  <span className="block font-sans text-[11px] text-[var(--ink-muted)]">
                    Khung &gt;50ms
                  </span>
                  <span className="text-sm font-semibold text-[var(--ink-primary)]">
                    {benchmark ? benchmark.longOver50ms : '—'}
                  </span>
                </div>
                <div>
                  <span className="block font-sans text-[11px] text-[var(--ink-muted)]">
                    Blur hiển thị
                  </span>
                  <span className="text-sm font-semibold text-[var(--ink-primary)]">
                    {benchmark ? benchmark.visibleBlurs : liveSnapshot?.visibleBlurs ?? 0} / 2
                  </span>
                </div>
                <div>
                  <span className="block font-sans text-[11px] text-[var(--ink-muted)]">
                    Blur cuộn / nặng
                  </span>
                  <span className="text-sm font-semibold text-[var(--ink-primary)]">
                    {benchmark
                      ? `${benchmark.scrollingBlurs} / ${benchmark.heavyBlurs}`
                      : `${liveSnapshot?.scrollingBlurs ?? 0} / ${liveSnapshot?.heavyBlurs ?? 0}`}
                  </span>
                </div>
                <div>
                  <span className="block font-sans text-[11px] text-[var(--ink-muted)]">
                    will-change / idle∞
                  </span>
                  <span className="text-sm font-semibold text-[var(--ink-primary)]">
                    {benchmark
                      ? `${benchmark.willChangeCount} / ${benchmark.infiniteAnimations}`
                      : `${liveSnapshot?.willChangeCount ?? 0} / ${liveSnapshot?.infiniteAnimations ?? 0}`}
                  </span>
                </div>
              </div>

              {liveSnapshot && liveSnapshot.blurDetails.length > 0 && (
                <ul className="space-y-1 text-xs font-mono tabular-nums text-[var(--ink-secondary)]">
                  {liveSnapshot.blurDetails.map((item, idx) => (
                    <li key={`${item.label}-${idx}`} className="flex justify-between">
                      <span>{item.label}</span>
                      <span className="text-[var(--ink-muted)]">blur({item.radiusPx}px)</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </PageTransition>
    </OverlaySurface>
  );
}
