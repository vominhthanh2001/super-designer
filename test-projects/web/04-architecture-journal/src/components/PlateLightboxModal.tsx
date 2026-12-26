import React, { useEffect } from 'react';
import { ArrowRight, Bookmark, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { ArchivalPlate, PlateId, PLATES } from '../data/journalData';
import { Button } from './ui/Button';
import { OverlaySurface } from './ui/OverlaySurface';
import { useRetainedValue } from './ui/useRetainedValue';
import { smoothScrollTo } from './ui/useSmoothScroll';

interface PlateLightboxModalProps {
  plate: ArchivalPlate | null;
  onClose: () => void;
  onSelectPlate: (plate: ArchivalPlate) => void;
  savedPlateIds: PlateId[];
  onToggleSavePlate: (plate: ArchivalPlate, triggerEl: HTMLElement) => void;
}

/**
 * Content-retaining plate lightbox modal:
 * - Retains full photo + lived sensory narrative + architectural metadata throughout exit (useRetainedValue).
 * - Leads with human lived atmosphere BEFORE technical specs, pairing every measurement with plain meaning.
 * - Supports ArrowLeft / ArrowRight keyboard browsing across all 3 archival plates.
 */
export const PlateLightboxModal: React.FC<PlateLightboxModalProps> = ({
  plate,
  onClose,
  onSelectPlate,
  savedPlateIds,
  onToggleSavePlate,
}) => {
  const displayPlate = useRetainedValue(plate);
  const isSaved = displayPlate ? savedPlateIds.includes(displayPlate.id) : false;
  const currentIndex = displayPlate
    ? PLATES.findIndex((item) => item.id === displayPlate.id)
    : 0;

  const handleStep = (delta: number) => {
    if (!displayPlate) return;
    const nextIdx = (currentIndex + delta + PLATES.length) % PLATES.length;
    onSelectPlate(PLATES[nextIdx]);
  };

  useEffect(() => {
    if (!plate) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        const prevIdx = (currentIndex - 1 + PLATES.length) % PLATES.length;
        onSelectPlate(PLATES[prevIdx]);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        const nextIdx = (currentIndex + 1) % PLATES.length;
        onSelectPlate(PLATES[nextIdx]);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [plate, currentIndex, onSelectPlate]);

  const handleJumpChapter = (chapterId: string) => {
    onClose();
    window.setTimeout(() => {
      smoothScrollTo(chapterId);
    }, 200);
  };

  return (
    <OverlaySurface
      open={Boolean(plate)}
      onClose={onClose}
      ariaLabel={displayPlate ? `${displayPlate.number}: ${displayPlate.title}` : 'Architectural plate'}
      maxWidthClass="max-w-5xl"
    >
      {displayPlate && (
        <div>
          {/* Top archival bar */}
          <div className="flex items-center justify-between gap-4 border-b border-hairline px-5 py-3.5 bg-paper-canvas">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5 min-w-0">
              <span className="folio-label text-laterite font-medium">
                {displayPlate.number} · {String(currentIndex + 1).padStart(2, '0')} / {String(PLATES.length).padStart(2, '0')}
              </span>
              <span className="font-serif text-lg leading-[1.4] py-0.5 text-ink-primary truncate">
                {displayPlate.title}
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Button
                variant="secondary"
                size="compact"
                onClick={() => handleStep(-1)}
                aria-label="Previous plate"
                className="min-w-[44px] sm:min-w-[32px]"
                icon={<ChevronLeft className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />}
              />
              <Button
                variant="secondary"
                size="compact"
                onClick={() => handleStep(1)}
                aria-label="Next plate"
                className="min-w-[44px] sm:min-w-[32px]"
                icon={<ChevronRight className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />}
              />
              <Button
                variant="ghost"
                size="compact"
                onClick={onClose}
                aria-label="Close plate lightbox"
                className="min-w-[44px] sm:min-w-[32px]"
                icon={<X className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />}
              />
            </div>
          </div>

          {/* Asymmetric media + human-first sensory & archival dossier */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 p-5 sm:p-6 items-start">
            <div className="md:col-span-7">
              <div className="border border-hairline bg-paper-canvas p-2">
                <div
                  className={`mx-auto overflow-hidden bg-paper-folio ${
                    displayPlate.aspect === '3/2'
                      ? 'aspect-[3/2] w-full'
                      : 'aspect-[3/4] max-h-[62dvh] w-auto'
                  }`}
                >
                  <img
                    src={displayPlate.src}
                    alt={displayPlate.alt}
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
              <p className="mt-2.5 flex flex-wrap items-center justify-between gap-2 tabular-mono text-[11px] text-ink-muted">
                <span>{displayPlate.locationShort} · {displayPlate.coordinates}</span>
                <span>Surveyed {displayPlate.year}</span>
              </p>
            </div>

            <div className="md:col-span-5 space-y-5">
              {/* Verdict-first lived sensory experience */}
              <div className="border-l-2 border-laterite pl-3.5 py-0.5">
                <p className="folio-label text-laterite font-medium">Lived Atmosphere</p>
                <p className="mt-1.5 text-sm leading-[1.65] text-ink-primary">
                  {displayPlate.livedAtmosphere}
                </p>
              </div>

              {/* Technical specs paired directly with human-tangible meaning */}
              <dl className="divide-y divide-hairline border-y border-hairline text-sm">
                <div className="py-3">
                  <dt className="folio-label text-ink-muted">Thermal &amp; Humidity Performance</dt>
                  <dd className="mt-1 text-ink-primary leading-[1.58]">
                    {displayPlate.thermalHumanMeaning}
                  </dd>
                  <dd className="mt-1 tabular-mono text-[11px] leading-[1.5] text-ink-muted">
                    {displayPlate.thermalSpec}
                  </dd>
                </div>

                <div className="py-3">
                  <dt className="folio-label text-ink-muted">Daylight Conditions</dt>
                  <dd className="mt-1 text-ink-primary leading-[1.58]">
                    {displayPlate.lightHumanMeaning}
                  </dd>
                  <dd className="mt-1 tabular-mono text-[11px] leading-[1.5] text-ink-muted">
                    {displayPlate.lightOrientation}
                  </dd>
                </div>

                <div className="py-3">
                  <dt className="folio-label text-ink-muted">Surface &amp; Tectonics</dt>
                  <dd className="mt-1 text-xs leading-[1.6] text-ink-secondary">
                    {displayPlate.surfaceNote}
                  </dd>
                </div>

                <div className="py-3 grid grid-cols-2 gap-3">
                  <div>
                    <dt className="folio-label text-ink-muted">Architecture</dt>
                    <dd className="mt-1 text-xs leading-[1.5] text-ink-primary">
                      {displayPlate.architect}
                    </dd>
                  </div>
                  <div>
                    <dt className="folio-label text-ink-muted">Photography</dt>
                    <dd className="mt-1 text-xs leading-[1.5] text-ink-primary">
                      {displayPlate.photographer}
                    </dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="folio-label text-ink-muted">Optics &amp; Exposure</dt>
                    <dd className="mt-0.5 tabular-mono text-[11px] text-ink-secondary">
                      {displayPlate.focalLength}
                    </dd>
                  </div>
                </div>
              </dl>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex items-center gap-3">
                  <Button
                    variant="secondary"
                    size="compact"
                    onClick={(e) => onToggleSavePlate(displayPlate, e.currentTarget)}
                    aria-pressed={isSaved}
                    icon={
                      <Bookmark
                        className={`h-3.5 w-3.5 ${
                          isSaved ? 'fill-laterite text-laterite' : 'text-ink-primary'
                        }`}
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                    }
                  >
                    {isSaved ? 'Saved to Folio' : 'Save Plate'}
                  </Button>
                  <button
                    type="button"
                    onClick={() => handleJumpChapter(displayPlate.relatedChapterId)}
                    className="inline-flex min-h-[44px] sm:min-h-[34px] items-center gap-1.5 text-sm font-medium leading-[1.4] text-laterite hover:text-laterite-hover transition-colors duration-150"
                  >
                    <span>{displayPlate.relatedChapterLabel}</span>
                    <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                  </button>
                </div>
                <span className="hidden sm:inline tabular-mono text-[11px] text-ink-muted">
                  ← / → switch plate
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </OverlaySurface>
  );
};
