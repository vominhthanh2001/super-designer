import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { ArchivalPlate, PlateId, PLATES } from '../data/journalData';
import { InteractiveMediaCard } from './ui/InteractiveMediaCard';
import { RevealRegion } from './ui/RevealRegion';

interface ArchitecturalGallerySectionProps {
  onInspectPlate: (plate: ArchivalPlate) => void;
  savedPlateIds: PlateId[];
  onToggleSavePlate: (plate: ArchivalPlate, triggerEl: HTMLElement) => void;
}

/**
 * Dedicated Architectural Photography Series:
 * - Asymmetric 12-column museum layout with deliberate negative space (zero uniform 3-col bento).
 * - Strict 3-cue card cap & locked 3:2 / 3:4 aspect ratios.
 * - Quiet curtain reveals strictly on plates (zero lateral slide spam / zero RevealItem waterfalls).
 */
export const ArchitecturalGallerySection: React.FC<ArchitecturalGallerySectionProps> = ({
  onInspectPlate,
  savedPlateIds,
  onToggleSavePlate,
}) => {
  const [plateCourtyard, plateConcrete, plateRammedEarth] = PLATES;

  return (
    <section
      id="plates"
      aria-labelledby="gallery-heading"
      className="chapter-anchor border-t border-hairline bg-paper-canvas"
    >
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-10 py-16 sm:py-20 lg:py-24">
        {/* Section header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-10 border-b border-strong items-end">
          <div className="lg:col-span-7">
            <p className="folio-label text-laterite font-medium">
              Field Survey Plates · 03 Regional Climates
            </p>
            <h2
              id="gallery-heading"
              className="display-chapter mt-3 font-normal text-ink-primary"
            >
              Unedited Daylight Across Raw Mineral Surfaces
            </h2>
          </div>
          <p className="lg:col-span-5 text-sm leading-[1.68] text-ink-secondary">
            Every plate was exposed exclusively under ambient sky light without artificial fill, recording the true porosity of dressed laterite, pine-grained concrete, and hand-tamped earth.
          </p>
        </div>

        {/* Asymmetric Row 1: 7-col landscape lead plate + 5-col curatorial index */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <RevealRegion direction="curtain" className="lg:col-span-7">
            <InteractiveMediaCard
              src={plateCourtyard.src}
              alt={plateCourtyard.alt}
              aspect={plateCourtyard.aspect}
              plateNumber={plateCourtyard.number}
              title={plateCourtyard.title}
              sensoryCue={plateCourtyard.sensoryCue}
              locationShort={plateCourtyard.locationShort}
              onInspect={() => onInspectPlate(plateCourtyard)}
              saved={savedPlateIds.includes(plateCourtyard.id)}
              onToggleSave={(el) => onToggleSavePlate(plateCourtyard, el)}
              priority
            />
          </RevealRegion>

          <div className="lg:col-span-5 flex flex-col justify-between lg:pt-1">
            <div>
              <p className="folio-label text-ink-muted">Curatorial Photography Note</p>
              <p className="mt-3 text-sm leading-[1.7] text-ink-primary">
                Though separated across three distinct climate zones — the monsoon Konkan coast, the Seto Inland Sea, and the Vorarlberg alpine foothills — each structure uses thick raw surfaces to edit glare and hold interiors 3–7°C calmer than outside air.
              </p>
              <p className="mt-3 text-xs leading-[1.62] text-ink-secondary">
                Select any plate to open the full-resolution lightbox with atmosphere notes, solar geometry, and field-measured envelope specifications.
              </p>
            </div>

            {/* Quiet plate contact index (max 3 cues per row) */}
            <div className="mt-8 border-t border-strong">
              <p className="folio-label text-ink-muted pt-4 pb-2">Plate Contact Index</p>
              <div className="divide-y divide-hairline">
                {PLATES.map((plate) => (
                  <button
                    key={plate.id}
                    type="button"
                    onClick={() => onInspectPlate(plate)}
                    className="group flex min-h-[52px] w-full items-center justify-between gap-3 py-3 text-left transition-colors duration-150 hover:text-laterite"
                  >
                    <span className="min-w-0">
                      <span className="flex items-baseline gap-2.5">
                        <span className="tabular-mono text-xs font-medium text-laterite shrink-0">
                          {plate.number}
                        </span>
                        <span className="text-sm font-medium leading-[1.42] text-ink-primary group-hover:text-laterite transition-colors duration-150 truncate">
                          {plate.title}
                        </span>
                      </span>
                      <span className="mt-0.5 block text-xs leading-[1.48] text-ink-secondary">
                        {plate.locationShort} · {plate.year}
                      </span>
                    </span>
                    <ArrowUpRight
                      className="h-4 w-4 shrink-0 text-ink-muted group-hover:text-laterite transition-colors duration-150"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Asymmetric Row 2: Two 3:4 portrait plates separated by a deliberate 1-col breathing track */}
        <div className="mt-14 grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-12 items-start">
          <RevealRegion direction="curtain" className="md:col-span-6 lg:col-span-5">
            <InteractiveMediaCard
              src={plateConcrete.src}
              alt={plateConcrete.alt}
              aspect={plateConcrete.aspect}
              plateNumber={plateConcrete.number}
              title={plateConcrete.title}
              sensoryCue={plateConcrete.sensoryCue}
              locationShort={plateConcrete.locationShort}
              onInspect={() => onInspectPlate(plateConcrete)}
              saved={savedPlateIds.includes(plateConcrete.id)}
              onToggleSave={(el) => onToggleSavePlate(plateConcrete, el)}
            />
          </RevealRegion>

          <RevealRegion
            direction="curtain"
            className="md:col-span-6 lg:col-span-5 lg:col-start-7 lg:mt-14"
          >
            <InteractiveMediaCard
              src={plateRammedEarth.src}
              alt={plateRammedEarth.alt}
              aspect={plateRammedEarth.aspect}
              plateNumber={plateRammedEarth.number}
              title={plateRammedEarth.title}
              sensoryCue={plateRammedEarth.sensoryCue}
              locationShort={plateRammedEarth.locationShort}
              onInspect={() => onInspectPlate(plateRammedEarth)}
              saved={savedPlateIds.includes(plateRammedEarth.id)}
              onToggleSave={(el) => onToggleSavePlate(plateRammedEarth, el)}
            />
          </RevealRegion>
        </div>
      </div>
    </section>
  );
};
