import React, { useEffect, useRef, useState } from 'react';
import { Bookmark, ChevronDown, RotateCcw } from 'lucide-react';
import {
  JournalIssue,
  MATERIAL_FILTER_OPTIONS,
  MATERIALS,
  MaterialCategory,
} from '../data/journalData';
import { MaterialThermalChart } from './MaterialThermalChart';
import { Button, ButtonActionState } from './ui/Button';
import { Combobox } from './ui/Combobox';

interface MaterialIndexSectionProps {
  activeIssue: JournalIssue;
}

async function copyCitationQuietly(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.top = '-9999px';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}

/**
 * Human-First Editorial Material Dossier & Story-First Thermal Comparison:
 * - Pairs the visual story-first chart with a calm 5-column Read-mode editorial ledger
 *   putting lived sensory meaning right beside measured specs.
 * - Zero admin table checkboxes, zero CSV import/export toolbars, zero traffic-light badges.
 * - Exact toolbar control parity (Combobox + Button both h-11 sm:h-9, items-center).
 * - Inline icon morph on Citation button (Bookmark -> Spinner -> Check -> Bookmark, zero toast spam).
 */
export const MaterialIndexSection: React.FC<MaterialIndexSectionProps> = ({
  activeIssue,
}) => {
  const [category, setCategory] = useState<MaterialCategory>('all');
  const [expandedRowId, setExpandedRowId] = useState<string | null>('mat-01');
  const [bookmarked, setBookmarked] = useState(false);
  const [saveState, setSaveState] = useState<ButtonActionState>('idle');
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const filteredMaterials =
    category === 'all'
      ? MATERIALS
      : MATERIALS.filter((item) => item.category === category);

  const handleChartSelect = (id: string) => {
    if (category !== 'all') {
      setCategory('all');
    }
    setExpandedRowId(id);
  };

  const handleBookmarkCitation = async () => {
    if (saveState === 'loading') return;
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];

    setSaveState('loading');
    const copied = await copyCitationQuietly(activeIssue.citationText);

    const t1 = window.setTimeout(() => {
      setBookmarked(true);
      setSaveState(copied ? 'success' : 'error');
      const t2 = window.setTimeout(() => {
        setSaveState('idle');
      }, 1250);
      timersRef.current.push(t2);
    }, 320);
    timersRef.current.push(t1);
  };

  return (
    <section
      id="material-dossier"
      aria-labelledby="material-index-heading"
      className="chapter-anchor border-y border-hairline bg-paper-folio"
    >
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-10 py-16 sm:py-20 lg:py-24">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-strong">
          <div>
            <p className="folio-label text-laterite font-medium">
              Material Dossier · {activeIssue.code}
            </p>
            <h2
              id="material-index-heading"
              className="display-chapter mt-3 font-normal text-ink-primary"
            >
              Thermal Performance &amp; Lived Comfort
            </h2>
          </div>

          {/* Sibling toolbar controls sharing exact h-11 sm:h-9 parity & items-center */}
          <div className="flex flex-wrap items-center gap-2.5">
            <Combobox
              value={category}
              options={MATERIAL_FILTER_OPTIONS}
              onChange={(val) => setCategory(val as MaterialCategory)}
              ariaLabel="Filter material family"
              menuAlign="right"
              className="w-full sm:w-[232px]"
            />
            <Button
              variant="secondary"
              actionState={saveState}
              onClick={handleBookmarkCitation}
              icon={
                <Bookmark
                  className={`h-3.5 w-3.5 ${
                    bookmarked ? 'fill-laterite text-laterite' : 'text-ink-primary'
                  }`}
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              }
              className="w-full sm:w-auto min-w-[164px]"
            >
              {bookmarked ? 'Citation Saved' : 'Save Citation'}
            </Button>
          </div>
        </div>

        {/* Story-first thermal comparison chart synced with the ledger */}
        <MaterialThermalChart
          selectedId={expandedRowId}
          onSelectMaterial={handleChartSelect}
        />

        {/* Empty / Zero-Result state with clear cause + recovery CTA */}
        {filteredMaterials.length === 0 ? (
          <div key={category} className="page-transition-fade mt-8">
            <div className="border border-hairline bg-paper-mount px-6 py-12 text-center">
              <p className="folio-label text-ink-muted">00 Field Specimens</p>
              <p className="mt-2 font-serif text-xl text-ink-primary">
                Facade terracotta assemblies are currently under field instrumentation
              </p>
              <p className="mx-auto mt-2 max-w-[48ch] text-sm leading-[1.62] text-ink-secondary">
                Hygrothermal readings and weathering logs for fired clay screens are scheduled for publication in Issue 15 · Spring.
              </p>
              <div className="mt-6 flex justify-center">
                <Button
                  variant="primary"
                  onClick={() => setCategory('all')}
                  icon={<RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />}
                >
                  View all 4 materials
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <div
            role="table"
            aria-label="Comparative dossier of thermal comfort and field-measured material properties"
            className="mt-8 border border-hairline bg-paper-mount"
          >
            {/* Desktop 5-column human-first archival header */}
            <div
              role="rowgroup"
              className="hidden md:block border-b border-strong bg-paper-canvas"
            >
              <div
                role="row"
                className="grid grid-cols-12 gap-4 px-5 py-3.5 items-center"
              >
                <div role="columnheader" className="col-span-3 folio-label text-ink-secondary">
                  Material
                </div>
                <div role="columnheader" className="col-span-4 folio-label text-ink-secondary">
                  Spatial &amp; Thermal Feel
                </div>
                <div
                  role="columnheader"
                  className="col-span-2 folio-label text-ink-secondary text-right"
                >
                  Conductivity
                </div>
                <div
                  role="columnheader"
                  className="col-span-1 folio-label text-ink-secondary text-right"
                >
                  Density
                </div>
                <div role="columnheader" className="col-span-2 folio-label text-ink-secondary">
                  Provenance
                </div>
              </div>
            </div>

            {/* Rows */}
            <div
              key={category}
              role="rowgroup"
              className="page-transition-fade divide-y divide-hairline"
            >
              {filteredMaterials.map((item) => {
                const isExpanded = expandedRowId === item.id;
                return (
                  <div key={item.id} role="row" className="group">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedRowId((prev) => (prev === item.id ? null : item.id))
                      }
                      aria-expanded={isExpanded}
                      className={`w-full text-left px-4 sm:px-5 py-4 transition-colors duration-150 ${
                        isExpanded
                          ? 'bg-paper-canvas/85'
                          : 'hover:bg-paper-canvas/60'
                      }`}
                    >
                      {/* Desktop grid layout */}
                      <div className="hidden md:grid grid-cols-12 gap-4 items-baseline">
                        <div role="cell" className="col-span-3 pr-2">
                          <div className="flex items-baseline gap-2">
                            <span className="tabular-mono text-[11px] font-medium text-laterite">
                              {item.code}
                            </span>
                            <span className="font-medium text-sm leading-[1.45] text-ink-primary">
                              {item.name}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs leading-[1.45] text-ink-secondary">
                            {item.subtitle}
                          </p>
                        </div>

                        <div
                          role="cell"
                          className="col-span-4 text-sm leading-[1.52] text-ink-primary pr-2"
                        >
                          {item.sensoryFeeling}
                        </div>

                        <div
                          role="cell"
                          className="col-span-2 text-right tabular-mono text-sm leading-[1.45] text-ink-primary"
                        >
                          {item.conductivity}
                        </div>

                        <div
                          role="cell"
                          className="col-span-1 text-right tabular-mono text-xs leading-[1.45] text-ink-secondary"
                        >
                          {item.density}
                        </div>

                        <div
                          role="cell"
                          className="col-span-2 flex items-start justify-between gap-2 text-xs leading-[1.5] text-ink-secondary"
                        >
                          <span>{item.origin}</span>
                          <ChevronDown
                            className={`h-4 w-4 mt-0.5 shrink-0 text-ink-muted transition-transform duration-200 ${
                              isExpanded ? 'rotate-180 text-laterite' : 'rotate-0'
                            }`}
                            strokeWidth={1.45}
                            aria-hidden="true"
                          />
                        </div>
                      </div>

                      {/* Mobile 3-cue stacked archival card (0 horizontal overflow) */}
                      <div className="md:hidden space-y-2.5">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <span className="tabular-mono text-[11px] font-medium text-laterite">
                              {item.code} · {item.origin}
                            </span>
                            <h3 className="mt-0.5 text-base font-medium leading-[1.4] text-ink-primary">
                              {item.name}
                            </h3>
                          </div>
                          <ChevronDown
                            className={`h-4 w-4 mt-1 shrink-0 text-ink-muted transition-transform duration-200 ${
                              isExpanded ? 'rotate-180 text-laterite' : 'rotate-0'
                            }`}
                            strokeWidth={1.45}
                            aria-hidden="true"
                          />
                        </div>

                        <p className="text-sm leading-[1.55] text-ink-primary">
                          {item.sensoryFeeling}
                        </p>

                        <div className="flex items-center justify-between gap-4 border-t border-hairline pt-2 text-xs text-ink-secondary">
                          <span>
                            Conductivity:{' '}
                            <strong className="tabular-mono font-medium text-ink-primary">
                              {item.conductivity}
                            </strong>
                          </span>
                          <span className="tabular-mono text-ink-secondary">
                            {item.density}
                          </span>
                        </div>
                      </div>
                    </button>

                    {/* Smooth CSS Grid inline archival field dossier (structural left indentation) */}
                    <div
                      className="collapsible-grid"
                      data-open={isExpanded ? 'true' : 'false'}
                    >
                      <div className="overflow-hidden">
                        <div className="px-4 sm:px-5 pb-5 pt-2">
                          <div className="ml-2 pl-4 border-l-2 border-laterite grid grid-cols-1 md:grid-cols-12 gap-5 text-xs sm:text-sm leading-[1.62]">
                            <div className="md:col-span-5">
                              <p className="folio-label text-ink-muted">Thermal &amp; Moisture Mechanism</p>
                              <p className="mt-1 text-ink-primary">{item.archivalNote}</p>
                            </div>
                            <div className="md:col-span-4">
                              <p className="folio-label text-ink-muted">Application &amp; Weathering</p>
                              <p className="mt-1 text-ink-primary">{item.application}</p>
                              <p className="mt-1.5 text-xs text-ink-secondary">
                                {item.weatheringBehavior}
                              </p>
                            </div>
                            <div className="md:col-span-3 md:text-right">
                              <p className="folio-label text-ink-muted">Field Specimen</p>
                              <p className="mt-1 tabular-mono text-xs text-ink-secondary">
                                {item.fieldSample}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
