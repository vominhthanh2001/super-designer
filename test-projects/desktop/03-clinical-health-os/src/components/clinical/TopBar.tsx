import React from 'react';
import { Clock3, ShieldCheck } from 'lucide-react';
import { SHIFT_CONFIG } from '../../data/patients';
import { ActiveView, ClinicShift, UserRole } from '../../types/clinical';
import { BrandLogo } from '../ui/BrandLogo';
import { Combobox, ComboboxOption } from '../ui/Combobox';
import { SegmentedTabs, TabOption } from '../ui/SegmentedTabs';

export interface TabPulseState {
  key: number;
  active: boolean;
  delta?: string;
}

interface TopBarProps {
  activeView: ActiveView;
  onViewChange: (view: ActiveView) => void;
  shift: ClinicShift;
  onShiftChange: (shift: ClinicShift) => void;
  role: UserRole;
  onRoleChange: (role: UserRole) => void;
  queueCount: number;
  criticalCount: number;
  pendingLabCount: number;
  criticalLabCount: number;
  roomCount: number;
  tabPulses: Record<ActiveView, TabPulseState>;
}

const SHIFT_OPTIONS: ComboboxOption<ClinicShift>[] = [
  { value: 'morning', label: 'Morning · 07:30–12:00', mobileLabel: 'Morning · 07:30' },
  { value: 'afternoon', label: 'Afternoon · 13:00–17:30', mobileLabel: 'Afternoon · 13:00' },
];

const ROLE_OPTIONS: ComboboxOption<UserRole>[] = [
  { value: 'physician', label: 'Attending Physician', mobileLabel: 'Physician', dotClass: 'bg-status-okDot' },
  { value: 'nurse', label: 'Triage Nurse', mobileLabel: 'Triage Nurse', dotClass: 'bg-clinical' },
  { value: 'lab_director', label: 'Lab Director', mobileLabel: 'Lab Director', dotClass: 'bg-status-warnDot' },
];

export const TopBar: React.FC<TopBarProps> = ({
  activeView,
  onViewChange,
  shift,
  onShiftChange,
  role,
  onRoleChange,
  queueCount,
  criticalCount,
  pendingLabCount,
  criticalLabCount,
  roomCount,
  tabPulses,
}) => {
  const tabOptions: TabOption<ActiveView>[] = [
    {
      value: 'queue',
      label: 'Patient Queue',
      count: queueCount,
      pulseKey: tabPulses.queue.key,
      pulsing: tabPulses.queue.active,
      deltaLabel: tabPulses.queue.active ? tabPulses.queue.delta : undefined,
      dotClass: criticalCount > 0 ? 'bg-status-badDot' : 'bg-status-okDot',
    },
    {
      value: 'labs',
      label: 'Lab Results',
      count: pendingLabCount,
      pulseKey: tabPulses.labs.key,
      pulsing: tabPulses.labs.active,
      deltaLabel: tabPulses.labs.active ? tabPulses.labs.delta : undefined,
      dotClass:
        criticalLabCount > 0
          ? 'bg-status-badDot'
          : pendingLabCount > 0
            ? 'bg-status-warnDot'
            : 'bg-status-okDot',
    },
    {
      value: 'schedule',
      label: 'Exam Rooms',
      count: roomCount,
      pulseKey: tabPulses.schedule.key,
      pulsing: tabPulses.schedule.active,
      deltaLabel: tabPulses.schedule.active ? tabPulses.schedule.delta : undefined,
    },
  ];

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-line bg-surface safe-pt">
        <div className="mx-auto flex max-w-[1440px] flex-col lg:flex-row lg:items-center lg:justify-between gap-1 lg:gap-2.5 px-3 sm:px-5 py-1 lg:py-0 lg:min-h-[56px]">
          <div className="flex items-center justify-between lg:justify-start gap-3 min-w-0">
            <a
              href="#workspace-top"
              className="inline-flex h-11 lg:h-9 items-center rounded-[6px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clinical/35"
            >
              <BrandLogo />
            </a>
            <span
              className="hidden xl:inline-block h-4 w-px bg-line-strong"
              aria-hidden="true"
            />
            <span className="hidden xl:inline-flex items-center text-xs font-medium text-ink-muted">
              Suite 3B
            </span>
            <span className="lg:hidden tabular-mono text-[11px] font-medium text-ink-muted">
              Suite 3B · {SHIFT_CONFIG[shift].shortLabel}
            </span>
          </div>

          <nav
            aria-label="Clinical workspace navigation"
            className="w-full lg:w-auto overflow-x-auto no-scrollbar"
          >
            <SegmentedTabs
              value={activeView}
              options={tabOptions}
              onChange={onViewChange}
              ariaLabel="Switch clinical workspace view"
              className="w-full justify-between lg:w-max"
            />
          </nav>

          <div className="hidden lg:flex items-center gap-2 shrink-0">
            <Combobox
              value={shift}
              options={SHIFT_OPTIONS}
              onChange={onShiftChange}
              ariaLabel="Select clinic shift"
              leadingIcon={<Clock3 className="h-3.5 w-3.5" strokeWidth={1.5} />}
              menuAlign="right"
              className="w-[228px]"
            />
            <Combobox
              value={role}
              options={ROLE_OPTIONS}
              onChange={onRoleChange}
              ariaLabel="Select clinical role"
              leadingIcon={<ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.5} />}
              menuAlign="right"
              className="w-[206px]"
            />
          </div>
        </div>
      </header>

      {/* Non-sticky mobile/tablet Shift & Role context controls (keeps sticky header <= 108px) */}
      <div className="lg:hidden border-b border-line bg-band/55">
        <div className="mx-auto grid max-w-[1440px] grid-cols-2 gap-2 px-3 sm:px-5 py-2">
          <Combobox
            value={shift}
            options={SHIFT_OPTIONS}
            onChange={onShiftChange}
            ariaLabel="Select clinic shift"
            leadingIcon={<Clock3 className="h-3.5 w-3.5" strokeWidth={1.5} />}
            menuAlign="left"
            className="w-full min-w-0"
          />
          <Combobox
            value={role}
            options={ROLE_OPTIONS}
            onChange={onRoleChange}
            ariaLabel="Select clinical role"
            leadingIcon={<ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.5} />}
            menuAlign="right"
            className="w-full min-w-0"
          />
        </div>
      </div>
    </>
  );
};
