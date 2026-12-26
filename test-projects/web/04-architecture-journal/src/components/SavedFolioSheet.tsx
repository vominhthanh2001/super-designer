import React from 'react';
import { createPortal } from 'react-dom';
import { ArrowRight, Bookmark, RotateCcw, Trash2, X } from 'lucide-react';
import { ArchivalPlate, PlateId } from '../data/journalData';
import { Button } from './ui/Button';
import { OverlaySurface } from './ui/OverlaySurface';
import { smoothScrollTo } from './ui/useSmoothScroll';

interface SavedFolioSheetProps {
  open: boolean;
  onClose: () => void;
  savedPlates: ArchivalPlate[];
  lastArrivedPlateId: PlateId | null;
  onInspectPlate: (plate: ArchivalPlate) => void;
  onRemovePlate: (plate: ArchivalPlate) => void;
  undoPlate: ArchivalPlate | null;
  onUndoRemove: () => void;
  onDismissUndo: () => void;
}

export const SavedFolioSheet: React.FC<SavedFolioSheetProps> = ({
  open,
  onClose,
  savedPlates,
  lastArrivedPlateId,
  onInspectPlate,
  onRemovePlate,
  undoPlate,
  onUndoRemove,
  onDismissUndo,
}) => {
  const handleBrowsePlates = () => {
    onClose();
    window.setTimeout(() => {
      smoothScrollTo('plates');
    }, 180);
  };

  const undoBanner =
    undoPlate && typeof document !== 'undefined'
      ? createPortal(
          <div
            role="status"
            aria-live="polite"
            className="undo-bar-enter fixed inset-x-4 bottom-4 sm:left-auto sm:right-6 sm:bottom-6 z-[65] mx-auto sm:mx-0 max-w-md rounded-[4px] border border-strong bg-ink-primary px-4 py-2.5 text-paper-mount shadow-modal"
            style={{
              marginBottom: 'env(safe-area-inset-bottom, 0px)',
            }}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="tabular-mono text-[11px] uppercase tracking-[0.08em] text-paper-folio/75">
                  Removed from Folio
                </p>
                <p className="truncate text-sm font-medium leading-[1.4] text-paper-mount">
                  {undoPlate.number} · {undoPlate.title}
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={onUndoRemove}
                  className="inline-flex min-h-[44px] min-w-[44px] sm:min-h-[34px] items-center justify-center gap-1.5 rounded-[3px] border border-paper-mount/30 bg-laterite px-3 text-sm sm:text-xs font-medium text-paper-mount hover:bg-laterite-hover transition-colors duration-150"
                >
                  <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
                  <span>Undo</span>
                </button>
                <button
                  type="button"
                  onClick={onDismissUndo}
                  aria-label="Dismiss undo notification"
                  className="inline-flex min-h-[44px] min-w-[44px] sm:min-h-[34px] sm:min-w-[34px] items-center justify-center rounded-[3px] text-paper-folio/75 hover:text-paper-mount transition-colors duration-150"
                >
                  <X className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <>
      <OverlaySurface
        open={open}
        onClose={onClose}
        ariaLabel="Reading Folio — Saved archival plates"
        maxWidthClass="max-w-xl"
      >
        <div className="flex items-center justify-between gap-3 border-b border-hairline bg-paper-canvas px-5 py-3.5">
          <div>
            <p className="folio-label text-laterite font-medium">
              Reading Folio · {String(savedPlates.length).padStart(2, '0')} Saved
            </p>
            <p className="text-sm font-medium leading-[1.4] text-ink-primary">
              Collected Archival Plates
            </p>
          </div>
          <Button
            variant="ghost"
            size="compact"
            onClick={onClose}
            aria-label="Close Reading Folio"
            className="min-w-[44px] sm:min-w-[32px]"
            icon={<X className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />}
          />
        </div>

        <div className="p-5">
          {savedPlates.length === 0 ? (
            <div className="border border-hairline bg-paper-canvas px-5 py-10 text-center">
              <div className="mx-auto inline-flex h-10 w-10 items-center justify-center rounded-[4px] border border-hairline bg-paper-mount text-laterite">
                <Bookmark className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              </div>
              <p className="mt-3 font-serif text-lg text-ink-primary">
                No plates filed in your reading folio yet
              </p>
              <p className="mx-auto mt-1.5 max-w-[40ch] text-xs sm:text-sm leading-[1.6] text-ink-secondary">
                Bookmark any architectural field plate across the essays or survey gallery to keep measured specimens close at hand.
              </p>
              <div className="mt-5 flex justify-center">
                <Button
                  variant="primary"
                  onClick={handleBrowsePlates}
                  icon={<ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />}
                >
                  Browse Field Plates
                </Button>
              </div>
            </div>
          ) : (
            <div className="divide-y divide-hairline border border-hairline bg-paper-canvas">
              {savedPlates.map((plate) => {
                const isNewlyArrived = plate.id === lastArrivedPlateId;
                return (
                  <div
                    key={plate.id}
                    className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 p-3.5 bg-paper-mount"
                  >
                    {isNewlyArrived && (
                      <span
                        aria-hidden="true"
                        className="folio-arrived-overlay pointer-events-none absolute inset-0 bg-laterite"
                      />
                    )}
                    <div className="flex items-start gap-3.5 min-w-0">
                      <div className="h-16 w-20 shrink-0 overflow-hidden border border-hairline bg-paper-folio">
                        <img
                          src={plate.src}
                          alt={plate.alt}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="folio-label text-laterite font-medium">
                          {plate.number} · {plate.locationShort}
                        </p>
                        <p className="mt-0.5 text-sm font-medium leading-[1.4] text-ink-primary truncate">
                          {plate.title}
                        </p>
                        <p className="mt-0.5 text-xs leading-[1.45] text-ink-secondary line-clamp-1">
                          {plate.sensoryCue}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Button
                        variant="secondary"
                        size="compact"
                        onClick={() => {
                          onClose();
                          onInspectPlate(plate);
                        }}
                      >
                        Inspect
                      </Button>
                      <Button
                        variant="ghost"
                        size="compact"
                        onClick={() => onRemovePlate(plate)}
                        aria-label={`Remove ${plate.number} from folio`}
                        className="min-w-[44px] sm:min-w-[32px]"
                        icon={<Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </OverlaySurface>

      {undoBanner}
    </>
  );
};
