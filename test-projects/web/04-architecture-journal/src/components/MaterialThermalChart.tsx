import React, { useState } from 'react';
import {
  MaterialRecord,
  MATERIALS,
  THERMAL_BENCHMARK_WMK,
  THERMAL_CHART_MAX_WMK,
} from '../data/journalData';

interface MaterialThermalChartProps {
  selectedId: string | null;
  onSelectMaterial: (id: string) => void;
}

/**
 * Story-First Thermal Comparison Chart:
 * - Declarative human takeaway headline answering "Which material keeps rooms coolest?"
 * - Single unobstructed vertical reference anchor (Standard Brick wall: 0.81 W/m·K)
 *   pinned in dedicated header whitespace so it NEVER collides with bars or labels.
 * - Zero dense gridlines, zero off-theme green/yellow/red dashboard colors.
 * - Hover, focus, or click reveals the lived sensory verdict and syncs with the ledger below.
 */
export const MaterialThermalChart: React.FC<MaterialThermalChartProps> = ({
  selectedId,
  onSelectMaterial,
}) => {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const activeId = hoveredId ?? selectedId ?? MATERIALS[1].id;
  const activeItem: MaterialRecord =
    MATERIALS.find((m) => m.id === activeId) ?? MATERIALS[1];

  const benchmarkPct = (THERMAL_BENCHMARK_WMK / THERMAL_CHART_MAX_WMK) * 100;

  return (
    <div
      className="mt-8 border border-hairline bg-paper-mount p-5 sm:p-6"
      aria-labelledby="thermal-chart-takeaway"
    >
      {/* Declarative takeaway headline + unobstructed reference legend */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-hairline">
        <div className="max-w-[66ch]">
          <p className="folio-label text-laterite font-medium">
            Thermal Conductivity Index · Field Specimens
          </p>
          <h3
            id="thermal-chart-takeaway"
            className="display-subheading mt-1.5 font-normal text-ink-primary"
          >
            Hardwood Timber and Laterite Stone resist heat 2× to 9× better than cast concrete — keeping rooms 3–7°C cooler indoors
          </h3>
          <p className="mt-1.5 text-xs sm:text-sm leading-[1.6] text-ink-secondary">
            Lower thermal conductivity (shorter bars) slows heat transfer through the envelope into occupied rooms.
          </p>
        </div>

        <div className="shrink-0 border-l-2 border-laterite pl-3.5 py-0.5 text-xs leading-[1.52] text-ink-secondary">
          <span className="block font-medium text-ink-primary">
            Reference Line: Standard Brick Wall
          </span>
          <span className="tabular-mono text-laterite font-medium">
            0.81 W/m·K
          </span>{' '}
          <span>— bars left of rule insulate better</span>
        </div>
      </div>

      {/* Dedicated unobstructed benchmark header strip (Desktop & Mobile aligned to exact bar column) */}
      <div className="mt-5">
        <div className="hidden sm:grid sm:grid-cols-12 gap-4 items-end pb-2">
          <div className="sm:col-span-4 folio-label text-ink-muted">Material</div>
          <div className="sm:col-span-6 relative h-5">
            <div
              className="absolute bottom-0 -translate-x-1/2 whitespace-nowrap tabular-mono text-[11px] font-medium text-laterite"
              style={{ left: `${benchmarkPct}%` }}
            >
              Standard Brick · 0.81
            </div>
          </div>
          <div className="sm:col-span-2 text-right folio-label text-ink-muted">
            W/m·K
          </div>
        </div>

        <div className="flex sm:hidden items-center justify-between pb-2 text-[11px] tabular-mono text-ink-muted">
          <span>MATERIAL SPECIMENS</span>
          <span className="text-laterite">Standard Brick · 0.81</span>
        </div>

        {/* 4 interactive horizontal bars with 1 single reference line */}
        <div className="divide-y divide-hairline border-y border-hairline">
          {MATERIALS.map((item) => {
            const isActive = item.id === activeItem.id;
            const beatsBenchmark = item.conductivityNum <= THERMAL_BENCHMARK_WMK;
            const ratio = Math.min(1, item.conductivityNum / THERMAL_CHART_MAX_WMK);

            return (
              <button
                key={item.id}
                type="button"
                onMouseEnter={() => setHoveredId(item.id)}
                onMouseLeave={() => setHoveredId(null)}
                onFocus={() => setHoveredId(item.id)}
                onBlur={() => setHoveredId(null)}
                onClick={() => onSelectMaterial(item.id)}
                aria-pressed={selectedId === item.id}
                className={`block w-full py-3.5 px-2 sm:px-3 text-left transition-colors duration-150 ${
                  isActive ? 'bg-paper-canvas' : 'bg-paper-mount hover:bg-paper-canvas/60'
                }`}
              >
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 sm:gap-4 items-center">
                  {/* Label + concise lived cue */}
                  <div className="sm:col-span-4 min-w-0">
                    <div className="flex items-baseline justify-between sm:justify-start gap-2">
                      <span className="text-sm font-medium leading-[1.42] text-ink-primary">
                        {item.name}
                      </span>
                      <span className="sm:hidden tabular-mono text-xs font-medium text-ink-primary">
                        {item.conductivity}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs leading-[1.45] text-ink-secondary">
                      {item.coolingEffect}
                    </p>
                  </div>

                  {/* Bar track with 1 unobstructed vertical reference line */}
                  <div className="sm:col-span-6 relative flex items-center h-7">
                    <div className="relative w-full h-2.5 bg-paper-folio overflow-hidden rounded-[2px]">
                      <div
                        className={`thermal-bar-fill h-full w-full ${
                          isActive
                            ? 'bg-laterite'
                            : beatsBenchmark
                              ? 'bg-ink-primary'
                              : 'bg-ink-muted/55'
                        }`}
                        style={{ transform: `scaleX(${ratio.toFixed(4)})` }}
                      />
                    </div>
                    {/* Single vertical reference rule (0.81 W/m·K Standard Brick) */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-0 bottom-0 w-px border-l border-dashed border-laterite"
                      style={{ left: `${benchmarkPct}%` }}
                    />
                  </div>

                  {/* Right-aligned tabular-nums readout (never collides with bar or reference line) */}
                  <div className="hidden sm:block sm:col-span-2 text-right">
                    <span
                      className={`tabular-mono text-sm font-medium leading-[1.4] ${
                        isActive ? 'text-laterite' : 'text-ink-primary'
                      }`}
                    >
                      {item.conductivity}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Live sensory readout footer for the focused/selected material */}
      <div className="mt-4 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 bg-paper-canvas px-4 py-3 border-l-2 border-laterite">
        <div className="min-w-0">
          <span className="tabular-mono text-xs font-medium text-laterite mr-2">
            {activeItem.code} · {activeItem.name}
          </span>
          <span className="text-xs sm:text-sm leading-[1.58] text-ink-primary">
            {activeItem.thermalVerdict}
          </span>
        </div>
        <span className="shrink-0 tabular-mono text-[11px] text-ink-muted">
          Select bar to inspect dossier
        </span>
      </div>
    </div>
  );
};
