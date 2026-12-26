import React, { useMemo } from 'react';
import { Type } from 'lucide-react';
import {
  computeTotalWatts,
  formatLiveHourlyUsd,
  getClimateComfortWord,
  getHourlyCostUsd,
} from '../data/smartHomeData';
import type { SmartHubProfile } from '../types';
import { BrandLogo } from './ui/BrandLogo';
import { Combobox, type ComboboxOption } from './ui/Combobox';

interface TopBarProps {
  hubs: SmartHubProfile[];
  activeHubId: string;
  onSelectHub: (hubId: string) => void;
  largeText: boolean;
  onToggleLargeText: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  hubs,
  activeHubId,
  onSelectHub,
  largeText,
  onToggleLargeText,
}) => {
  const hubOptions = useMemo<ComboboxOption<string>[]>(
    () =>
      hubs.map((hub) => {
        const onCount = hub.devices.filter((d) => d.isOn).length;
        const watts = computeTotalWatts(hub.devices);
        const comfort = getClimateComfortWord(hub.ambientTempF, hub.humidityPct);
        return {
          value: hub.id,
          label: hub.name,
          subtitle: `${hub.ambientTempF}°F · ${comfort} · ${onCount} active`,
          trailing: formatLiveHourlyUsd(getHourlyCostUsd(watts)),
          dotColor: watts >= 3400 ? 'var(--warn-dot)' : 'var(--accent)',
        };
      }),
    [hubs]
  );

  const activeHubName = hubs.find((h) => h.id === activeHubId)?.name ?? hubs[0]?.name ?? 'Home';

  return (
    <header className="safe-pt z-30 shrink-0 border-b border-line bg-canvas px-3 pb-1.5">
      <div className="flex items-center justify-between gap-2">
        <Combobox
          options={hubOptions}
          value={activeHubId}
          onChange={onSelectHub}
          ariaLabel={`Viewing ${activeHubName}, select home location`}
          eyebrow="Hearth Home"
          prefixIcon={<BrandLogo compact />}
          triggerVariant="brand-header"
          minMenuWidth={351}
          largeText={largeText}
          className="min-w-0 flex-1"
        />

        <button
          type="button"
          onClick={onToggleLargeText}
          aria-pressed={largeText}
          aria-label={largeText ? 'Disable large text mode' : 'Enable large text mode'}
          className={`inline-flex h-[46px] shrink-0 items-center gap-1.5 rounded-xl border px-3 text-[13px] font-semibold leading-[1.4] whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent active:scale-[0.98] ${
            largeText
              ? 'border-accent/40 bg-accent-soft text-accent-ink shadow-pill'
              : 'border-line bg-elevated text-ink-2 shadow-pill hover:border-line-strong hover:text-ink'
          }`}
        >
          <Type strokeWidth={1.65} className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Large Text</span>
        </button>
      </div>
    </header>
  );
};
