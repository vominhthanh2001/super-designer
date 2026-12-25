import React from 'react';
import { Building2 } from 'lucide-react';
import type { HubState } from '../types';
import { BrandLogo } from './ui/BrandLogo';
import { Combobox, type ComboboxOption } from './ui/Combobox';

interface TopBarProps {
  hubOptions: ComboboxOption<string>[];
  activeHubId: string;
  onHubChange: (hubId: string) => void;
  hubState: HubState;
  onHubStateChange: (state: HubState) => void;
}

const HUB_STATE_OPTIONS: ComboboxOption<HubState>[] = [
  { value: 'stable', label: 'Ổn định', dotColor: '#20724B' },
  { value: 'syncing', label: 'Đang đồng bộ', dotColor: '#25587B' },
  { value: 'empty', label: 'Không có thiết bị', dotColor: '#A96B14' },
  { value: 'offline', label: 'Mất mạng LAN', dotColor: '#B93232' },
];

export const TopBar: React.FC<TopBarProps> = ({
  hubOptions,
  activeHubId,
  onHubChange,
  hubState,
  onHubStateChange,
}) => {
  return (
    <header className="safe-pt z-30 shrink-0 border-b border-line bg-canvas px-3 pb-2.5">
      <div className="flex items-center justify-between gap-2">
        <BrandLogo />
        <Combobox
          options={HUB_STATE_OPTIONS}
          value={hubState}
          onChange={onHubStateChange}
          ariaLabel="Trạng thái Hub điều khiển"
          align="right"
          menuMinWidthClass="min-w-[196px]"
        />
      </div>

      <div className="mt-2">
        <Combobox
          options={hubOptions}
          value={activeHubId}
          onChange={onHubChange}
          ariaLabel="Chọn căn hộ hoặc nhà điều khiển"
          prefixIcon={<Building2 strokeWidth={1.5} className="h-4 w-4" aria-hidden="true" />}
          fullWidth
        />
      </div>
    </header>
  );
};
