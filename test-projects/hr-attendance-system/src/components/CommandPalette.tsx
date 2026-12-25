import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, ScanFace, Search, Users, X } from 'lucide-react';
import type { Employee, NavSection } from '../types';
import { Button, OverlaySheet } from './ui';

interface CommandPaletteProps {
  open: boolean;
  employees: Employee[];
  onClose: () => void;
  onNavigate: (section: NavSection) => void;
  onSelectEmployee: (employeeId: string) => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  open,
  employees,
  onClose,
  onNavigate,
  onSelectEmployee,
}) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) setQuery('');
  }, [open]);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return employees.slice(0, 5);
    return employees
      .filter(
        (e) =>
          e.fullName.toLowerCase().includes(q) ||
          e.id.toLowerCase().includes(q) ||
          e.department.toLowerCase().includes(q) ||
          e.tier.toLowerCase().includes(q)
      )
      .slice(0, 8);
  }, [employees, query]);

  return (
    <OverlaySheet
      open={open}
      onClose={onClose}
      ariaLabel="Tìm nhanh lệnh và nhân sự"
      variant="modal"
      initialFocusRef={inputRef}
    >
      <div className="flex items-center gap-2.5 border-b border-line px-4 py-3">
        <Search className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Tìm nhân viên, mã EMP, cấp bậc L1–L6…"
          className="w-full bg-transparent text-base text-ink placeholder:text-ink-muted focus:outline-none sm:text-sm"
        />
        <Button variant="ghost" size="icon" onClick={onClose} aria-label="Đóng tìm kiếm">
          <X className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>

      <div className="overscroll-contain-y thin-scroll max-h-[360px] overflow-y-auto p-2">
        <p className="px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
          Thao tác nhanh
        </p>
        <button
          type="button"
          onClick={() => {
            onNavigate('biometric');
            onClose();
          }}
          className="flex min-h-[44px] w-full items-center justify-between rounded-input px-2.5 py-2 text-left text-sm text-ink hover:bg-subtle sm:min-h-[38px]"
        >
          <span className="flex items-center gap-2">
            <ScanFace className="h-4 w-4 text-accent" aria-hidden="true" />
            Mở Kiosk chấm công sinh trắc học
          </span>
          <ArrowRight className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => {
            onNavigate('employees');
            onClose();
          }}
          className="flex min-h-[44px] w-full items-center justify-between rounded-input px-2.5 py-2 text-left text-sm text-ink hover:bg-subtle sm:min-h-[38px]"
        >
          <span className="flex items-center gap-2">
            <Users className="h-4 w-4 text-ink-secondary" aria-hidden="true" />
            Mở bảng nhân sự đa cấp bậc
          </span>
          <ArrowRight className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
        </button>

        <p className="mt-2 px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
          Nhân sự ({matches.length})
        </p>
        {matches.length === 0 ? (
          <p className="px-2.5 py-4 text-center text-xs text-ink-muted">
            Không tìm thấy nhân sự phù hợp.
          </p>
        ) : (
          matches.map((e) => (
            <button
              key={e.id}
              type="button"
              onClick={() => {
                onSelectEmployee(e.id);
                onClose();
              }}
              className="flex min-h-[44px] w-full items-center justify-between rounded-input px-2.5 py-2 text-left hover:bg-subtle"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-ink">{e.fullName}</p>
                <p className="truncate font-mono text-[11px] text-ink-muted">
                  {e.id} · {e.tier} · {e.department}
                </p>
              </div>
              <span className="ml-2 shrink-0 font-mono text-[11px] text-ink-muted">
                {e.branch}
              </span>
            </button>
          ))
        )}
      </div>
    </OverlaySheet>
  );
};
