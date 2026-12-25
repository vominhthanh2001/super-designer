import React from 'react';
import { Clock3, ShieldCheck } from 'lucide-react';
import { ActiveView, ClinicShift, UserRole } from '../../types/clinical';
import { BrandLogo } from '../ui/BrandLogo';
import { Combobox, ComboboxOption } from '../ui/Combobox';
import { SegmentedTabs, TabOption } from '../ui/SegmentedTabs';

interface TopBarProps {
  activeView: ActiveView;
  onViewChange: (view: ActiveView) => void;
  shift: ClinicShift;
  onShiftChange: (shift: ClinicShift) => void;
  role: UserRole;
  onRoleChange: (role: UserRole) => void;
  queueCount: number;
  pendingLabCount: number;
  roomCount: number;
}

const SHIFT_OPTIONS: ComboboxOption<ClinicShift>[] = [
  { value: 'morning', label: 'Morning · 07:30–12:00' },
  { value: 'afternoon', label: 'Afternoon · 13:00–17:30' },
];

const ROLE_OPTIONS: ComboboxOption<UserRole>[] = [
  { value: 'physician', label: 'Attending Physician' },
  { value: 'nurse', label: 'Triage Nurse' },
  { value: 'lab_director', label: 'Lab Director' },
];

export const TopBar: React.FC<TopBarProps> = ({
  activeView,
  onViewChange,
  shift,
  onShiftChange,
  role,
  onRoleChange,
  queueCount,
  pendingLabCount,
  roomCount,
}) => {
  const tabOptions: TabOption<ActiveView>[] = [
    { value: 'queue', label: 'Patient Queue', count: queueCount },
    { value: 'labs', label: 'Lab Results', count: pendingLabCount },
    { value: 'schedule', label: 'Exam Rooms', count: roomCount },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-surface safe-pt">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2.5 px-3 sm:px-5 py-2 sm:py-0 sm:min-h-[56px]">
        <div className="flex items-center gap-3 min-w-0">
          <a
            href="#workspace-top"
            className="inline-flex h-11 sm:h-9 items-center rounded-[6px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clinical/35"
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
        </div>

        <nav
          aria-label="Clinical workspace navigation"
          className="order-3 lg:order-2 w-full lg:w-auto overflow-x-auto no-scrollbar"
        >
          <SegmentedTabs
            value={activeView}
            options={tabOptions}
            onChange={onViewChange}
            ariaLabel="Switch clinical workspace view"
            className="w-max"
          />
        </nav>

        <div className="order-2 lg:order-3 flex w-full sm:w-auto items-center gap-2">
          <Combobox
            value={shift}
            options={SHIFT_OPTIONS}
            onChange={onShiftChange}
            ariaLabel="Select clinic shift"
            leadingIcon={<Clock3 className="h-3.5 w-3.5" strokeWidth={1.5} />}
            menuAlign="right"
            className="flex-1 min-w-0 sm:flex-none sm:w-[228px]"
          />
          <Combobox
            value={role}
            options={ROLE_OPTIONS}
            onChange={onRoleChange}
            ariaLabel="Select clinical role"
            leadingIcon={<ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.5} />}
            menuAlign="right"
            className="flex-1 min-w-0 sm:flex-none sm:w-[206px]"
          />
        </div>
      </div>
    </header>
  );
};
