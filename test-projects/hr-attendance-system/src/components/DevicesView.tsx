import React, { useLayoutEffect, useRef, useState } from 'react';
import { Activity, RefreshCw, Router } from 'lucide-react';
import { METHOD_LABELS } from '../data/fixtures';
import type { DeviceLog, TerminalDevice } from '../types';
import { Button, CopyableValue, RevealRegion, StatusBadge, type ButtonActionState } from './ui';

interface DevicesViewProps {
  terminals: TerminalDevice[];
  logs: DeviceLog[];
  onPingTerminal: (id: string) => void;
  onInspectEmployee: (employeeId: string) => void;
}

export const DevicesView: React.FC<DevicesViewProps> = ({
  terminals,
  logs,
  onPingTerminal,
  onInspectEmployee,
}) => {
  const [branchFilter, setBranchFilter] = useState<string>('Tất cả');
  const [pingStates, setPingStates] = useState<Record<string, ButtonActionState>>({});
  const [isLogScrolled, setIsLogScrolled] = useState(false);
  const [logTheadH, setLogTheadH] = useState(37);
  const logTheadRef = useRef<HTMLTableSectionElement | null>(null);
  const branches = ['Tất cả', 'VP TP.HCM', 'VP Hà Nội', 'NM Bình Dương'];

  useLayoutEffect(() => {
    if (logTheadRef.current) setLogTheadH(logTheadRef.current.offsetHeight);
  }, [logs.length]);

  const handlePing = (id: string) => {
    setPingStates((prev) => ({ ...prev, [id]: 'loading' }));
    window.setTimeout(() => {
      onPingTerminal(id);
      setPingStates((prev) => ({ ...prev, [id]: 'success' }));
      window.setTimeout(() => {
        setPingStates((prev) => ({ ...prev, [id]: 'idle' }));
      }, 1200);
    }, 320);
  };

  const filteredTerminals =
    branchFilter === 'Tất cả'
      ? terminals
      : terminals.filter((t) => t.branch === branchFilter);

  return (
    <div className="space-y-4">
      <RevealRegion direction="from-top">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {branches.map((b) => (
            <Button
              key={b}
              size="sm"
              variant="secondary"
              onClick={() => setBranchFilter(b)}
              className={
                branchFilter === b
                  ? 'border-accent bg-accent-soft text-accent hover:bg-accent-soft'
                  : 'border-line text-ink-secondary'
              }
            >
              {b}
            </Button>
          ))}
        </div>
        <span className="font-mono text-xs text-ink-muted tabular-nums">
          {terminals.filter((t) => t.status === 'online').length}/{terminals.length} trực tuyến
        </span>
      </div>
      </RevealRegion>

      {/* Terminals grid */}
      <RevealRegion direction="from-right" delayMs={40}>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {filteredTerminals.map((t) => (
          <div
            key={t.id}
            className="flex flex-col justify-between rounded-card border border-line bg-surface p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <Router className="h-4 w-4 shrink-0 text-ink-secondary" aria-hidden="true" />
                  <h3 className="truncate text-sm font-semibold text-ink">{t.name}</h3>
                </div>
                <div className="mt-1 space-y-0.5 text-xs text-ink-muted">
                  <CopyableValue value={t.id} label="mã thiết bị" className="font-mono text-xs text-ink-muted" />
                  <p className="truncate font-mono text-[11px]">{t.branch} · {t.type}</p>
                </div>
              </div>
              <StatusBadge
                compact
                tone={t.status === 'online' ? 'ok' : t.status === 'degraded' ? 'warn' : 'bad'}
                label={t.status === 'online' ? 'Ổn định' : t.status === 'degraded' ? 'Chậm' : 'Ngoại tuyến'}
              />
            </div>

            <dl className="mt-4 grid grid-cols-3 divide-x divide-line border-t border-line pt-3 text-center font-mono text-xs tabular-nums">
              <div>
                <dt className="font-sans text-[11px] text-ink-muted">Độ trễ</dt>
                <dd className="mt-0.5 font-semibold text-ink">
                  {t.status === 'offline' ? '—' : `${t.latencyMs}ms`}
                </dd>
              </div>
              <div>
                <dt className="font-sans text-[11px] text-ink-muted">Lượt quét</dt>
                <dd className="mt-0.5 font-semibold text-ink">{t.todayScans}</dd>
              </div>
              <div>
                <dt className="font-sans text-[11px] text-ink-muted">Heartbeat</dt>
                <dd className="mt-0.5 text-ink-secondary">{t.lastHeartbeat}</dd>
              </div>
            </dl>

            <div className="mt-3 flex items-center justify-between border-t border-line pt-3">
              <span className="font-mono text-[11px] text-ink-muted">{t.firmware}</span>
              <Button
                variant="secondary"
                size="sm"
                actionState={pingStates[t.id] ?? 'idle'}
                leadingIcon={<RefreshCw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
                onClick={() => handlePing(t.id)}
                className="min-w-[144px]"
              >
                {pingStates[t.id] === 'loading'
                  ? 'Đang kiểm tra…'
                  : pingStates[t.id] === 'success'
                  ? 'Đã đồng bộ'
                  : 'Kiểm tra kết nối'}
              </Button>
            </div>
          </div>
        ))}
      </div>
      </RevealRegion>

      {/* Full Monospace Log Table */}
      <RevealRegion direction="from-bottom" delayMs={70}>
      <section className="overflow-hidden rounded-card border border-line bg-surface">
        <div className="flex items-center justify-between border-b border-line px-4 py-3">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-accent" aria-hidden="true" />
            <h2 className="text-sm font-semibold text-ink">Nhật ký sự kiện thiết bị hôm nay</h2>
          </div>
          <span className="font-mono text-xs text-ink-muted tabular-nums">{logs.length} bản ghi</span>
        </div>
        {/* Desktop sticky-header table */}
        <div className="relative hidden md:block">
          <div
            aria-hidden="true"
            data-stuck={isLogScrolled ? 'true' : 'false'}
            className="sticky-stuck-shadow pointer-events-none absolute inset-x-0 z-20 h-2"
            style={{ top: logTheadH }}
          />
          <div
            data-lenis-prevent=""
            onScroll={(e) => {
              const stuck = e.currentTarget.scrollTop > 2;
              setIsLogScrolled((prev) => (prev === stuck ? prev : stuck));
            }}
            className="thin-scroll max-h-[480px] overflow-auto"
          >
            <table className="w-full min-w-[680px] border-collapse text-left text-xs tabular-nums">
              <thead
                ref={logTheadRef}
                data-stuck={isLogScrolled ? 'true' : 'false'}
                className="sticky-thead sticky top-0 z-10 border-b border-line bg-subtle font-semibold uppercase tracking-wide text-ink-secondary"
              >
              <tr>
                <th className="px-4 py-2.5">Thời gian</th>
                <th className="px-3 py-2.5">Thiết bị</th>
                <th className="px-3 py-2.5">Nhân viên</th>
                <th className="px-3 py-2.5">Phương thức</th>
                <th className="px-3 py-2.5 text-right">Tin cậy</th>
                <th className="px-4 py-2.5">Ghi chú</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {logs.map((l) => (
                <tr
                  key={l.id}
                  className="cursor-pointer transition-colors duration-150 hover:bg-subtle"
                  onClick={() => onInspectEmployee(l.employeeId)}
                >
                  <td className="whitespace-nowrap px-4 py-2.5 font-mono text-ink">{l.timestamp}</td>
                  <td className="whitespace-nowrap px-3 py-2.5 text-ink-secondary">
                    {l.gate} · {l.branch}
                  </td>
                  <td className="px-3 py-2.5 font-medium text-ink">
                    {l.employeeName}{' '}
                    <CopyableValue
                      value={l.employeeId}
                      display={`(${l.employeeId})`}
                      label="mã NV"
                      className="font-mono text-[11px] font-normal text-ink-muted"
                    />
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5 text-ink-secondary">{METHOD_LABELS[l.method]}</td>
                  <td className="whitespace-nowrap px-3 py-2.5 text-right font-mono">
                    {l.confidence !== null ? (
                      <span className={l.confidence < 80 ? 'font-semibold text-bad' : 'text-ink'}>
                        {l.confidence.toFixed(1)}%
                      </span>
                    ) : (
                      <span className="text-ink-muted">—</span>
                    )}
                  </td>
                  <td className="px-4 py-2.5 text-ink-muted">{l.note}</td>
                </tr>
              ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Mobile stacked summary cards (zero horizontal scroll table) */}
        <div className="divide-y divide-line md:hidden">
          {logs.map((l) => (
            <button
              key={l.id}
              type="button"
              onClick={() => onInspectEmployee(l.employeeId)}
              className="flex min-h-[60px] w-full flex-col gap-1 px-4 py-3 text-left transition-colors duration-150 active:bg-subtle"
            >
              <div className="flex w-full items-baseline justify-between gap-2">
                <span className="truncate text-[13.5px] font-medium text-ink">{l.employeeName}</span>
                <span className="shrink-0 font-mono text-[11px] text-ink-muted tabular-nums">
                  {l.timestamp}
                </span>
              </div>
              <div className="flex w-full items-center justify-between gap-2 text-xs text-ink-secondary">
                <span className="truncate">
                  {l.gate} · {METHOD_LABELS[l.method]}
                </span>
                {l.confidence !== null ? (
                  <span
                    className={`shrink-0 font-mono text-[11px] font-semibold tabular-nums ${
                      l.confidence < 80 ? 'text-bad' : 'text-ink'
                    }`}
                  >
                    {l.confidence.toFixed(1)}%
                  </span>
                ) : (
                  <span className="shrink-0 font-mono text-[11px] text-ink-muted">{l.employeeId}</span>
                )}
              </div>
              <p className="text-[11.5px] text-ink-muted">{l.note}</p>
            </button>
          ))}
        </div>
      </section>
      </RevealRegion>
    </div>
  );
};
