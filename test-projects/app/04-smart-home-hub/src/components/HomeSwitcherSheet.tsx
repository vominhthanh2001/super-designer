import React from 'react';
import { Check, Home, X } from 'lucide-react';
import {
  computeTotalWatts,
  formatApproxHourlyUsd,
  getClimateComfortWord,
} from '../data/smartHomeData';
import type { SmartHubProfile } from '../types';
import { OverlaySurface } from './ui/OverlaySurface';

interface HomeSwitcherSheetProps {
  open: boolean;
  hubs: SmartHubProfile[];
  activeHubId: string;
  onSelectHub: (hubId: string) => void;
  onClose: () => void;
}

export const HomeSwitcherSheet: React.FC<HomeSwitcherSheetProps> = ({
  open,
  hubs,
  activeHubId,
  onSelectHub,
  onClose,
}) => {
  return (
    <OverlaySurface
      open={open}
      onClose={onClose}
      ariaLabel="Switch home"
      placement="bottom-sheet"
      contained
    >
      <div className="space-y-3 px-4 pb-4 pt-2">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[16px] font-semibold leading-[1.4] text-ink">
            Switch home
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close home switcher"
            className="-mr-2 inline-flex h-[48px] w-[48px] shrink-0 items-center justify-center rounded-xl text-ink-2 hover:bg-surface hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <X strokeWidth={1.5} className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-2">
          {hubs.map((hub) => {
            const selected = hub.id === activeHubId;
            const onCount = hub.devices.filter((d) => d.isOn).length;
            const watts = computeTotalWatts(hub.devices);
            const comfort = getClimateComfortWord(hub.ambientTempF, hub.humidityPct);

            return (
              <button
                key={hub.id}
                type="button"
                onClick={() => {
                  onSelectHub(hub.id);
                  onClose();
                }}
                aria-current={selected ? 'true' : undefined}
                className={`flex min-h-[68px] w-full items-center justify-between gap-3 rounded-2xl border px-3.5 py-3 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent active:scale-[0.99] ${
                  selected
                    ? 'border-accent/45 bg-accent-soft/65 shadow-card-active'
                    : 'border-line bg-canvas hover:border-line-strong'
                }`}
              >
                <div className="flex min-w-0 items-start gap-3">
                  <Home
                    strokeWidth={1.55}
                    className={`mt-0.5 h-5 w-5 shrink-0 ${
                      selected ? 'text-accent' : 'text-ink-2'
                    }`}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p className="t-card-title truncate text-[15px] font-semibold leading-[1.35] text-ink">
                      {hub.name}
                    </p>
                    <p className="t-meta mt-0.5 text-[12.5px] leading-[1.4] text-ink-2">
                      {hub.ambientTempF}°F · {comfort} · {onCount} active
                    </p>
                    <p className="mt-0.5 font-mono text-[11.5px] leading-[1.4] tabular-nums text-ink-3">
                      {formatApproxHourlyUsd(watts)}
                    </p>
                  </div>
                </div>
                {selected && (
                  <Check
                    strokeWidth={2}
                    className="h-5 w-5 shrink-0 text-accent"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </OverlaySurface>
  );
};
