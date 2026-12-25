import React from 'react';
import {
  Clock3,
  DoorClosed,
  Home,
  Wallet,
  type LucideIcon,
} from 'lucide-react';
import type { NavTab } from '../types';

interface BottomNavProps {
  activeTab: NavTab;
  onSelect: (tab: NavTab) => void;
  lockedCount?: number;
}

const NAV_ITEMS: {
  id: NavTab;
  label: string;
  Icon: LucideIcon;
}[] = [
  { id: 'home', label: 'Trang chủ', Icon: Home },
  { id: 'devices', label: 'Các phòng', Icon: DoorClosed },
  { id: 'energy', label: 'Tiền điện', Icon: Wallet },
  { id: 'automations', label: 'Tự động', Icon: Clock3 },
];

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onSelect,
  lockedCount = 0,
}) => {
  return (
    <nav
      aria-label="Điều hướng chính"
      className="safe-pb z-30 shrink-0 border-t border-line bg-elevated px-2 pt-1.5"
    >
      <div className="grid min-h-[64px] grid-cols-4 items-center gap-1">
        {NAV_ITEMS.map(({ id, label, Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelect(id)}
              aria-current={active ? 'page' : undefined}
              className="group relative flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-xl py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent active:scale-[0.97]"
            >
              <span className="relative inline-flex h-8 w-14 items-center justify-center">
                <span
                  aria-hidden="true"
                  className={`icon-morph absolute inset-0 rounded-full bg-accent-soft ${
                    active ? 'opacity-100 scale-x-100' : 'opacity-0 scale-x-75'
                  }`}
                />
                <Icon
                  strokeWidth={active ? 1.8 : 1.5}
                  className={`relative z-10 h-[19px] w-[19px] transition-colors duration-150 ${
                    active ? 'text-accent-ink' : 'text-ink-2 group-hover:text-ink'
                  }`}
                />
                {id === 'devices' && lockedCount > 0 && (
                  <span
                    aria-label={`${lockedCount} thiết bị đang khóa an toàn`}
                    className="absolute right-2.5 top-1 z-20 h-2 w-2 rounded-full bg-status-warn-dot ring-2 ring-elevated"
                  />
                )}
              </span>
              <span
                className={`text-[11.5px] leading-[1.4] transition-colors duration-150 ${
                  active ? 'font-semibold text-ink' : 'font-medium text-ink-2'
                }`}
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
