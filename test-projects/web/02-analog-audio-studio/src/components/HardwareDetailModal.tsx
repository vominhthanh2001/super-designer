import type { HardwareItem } from '../data/studioData';
import { AcousticRoomSchematicSvg, TransformerSchematicSvg } from './Schematics';
import { Button } from './ui/Button';
import { Collapsible } from './ui/Collapsible';
import { OverlaySurface } from './ui/OverlaySurface';
import { prefersReducedMotion } from './ui/tactileFeedback';
import { useRetainedValue } from './ui/useRetainedValue';

interface HardwareDetailModalProps {
  item: HardwareItem | null;
  onClose: () => void;
  onBookWithItem: (item: HardwareItem) => void;
}

export function HardwareDetailModal({
  item,
  onClose,
  onBookWithItem,
}: HardwareDetailModalProps) {
  const displayItem = useRetainedValue(item);

  return (
    <OverlaySurface
      open={Boolean(item)}
      onClose={onClose}
      title={displayItem ? `${displayItem.code} · ${displayItem.name}` : 'Hardware Details'}
      subtitle={displayItem ? `${displayItem.category} · ${displayItem.branchTag}` : undefined}
      placement="modal-center"
      maxWidthClass="max-w-3xl"
      footer={
        displayItem ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="font-mono text-xs text-ink-muted">
              Quarterly bench calibration in Nashville &amp; London
            </span>
            <div className="flex items-center gap-2.5 ml-auto">
              <Button variant="ghost" size="md" onClick={onClose}>
                Close
              </Button>
              <Button
                variant="primary"
                size="md"
                onClick={() => {
                  onClose();
                  const delay = prefersReducedMotion() ? 0 : 230;
                  window.setTimeout(() => onBookWithItem(displayItem), delay);
                }}
              >
                Book With This Gear
              </Button>
            </div>
          </div>
        ) : undefined
      }
    >
      {displayItem && (
        <div className="space-y-6">
          {/* Verdict-first sensory takeaway before deep measurements */}
          <div className="border-l-2 border-tube-bright pl-4 py-0.5 space-y-1">
            <p className="font-mono text-[11px] uppercase tracking-[0.07em] text-tube-bright">
              What you hear on the master
            </p>
            <p className="text-sm leading-[1.65] text-ink-primary">
              {displayItem.listeningOutcome}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
            <div
              className={`md:col-span-5 rounded-[4px] overflow-hidden border border-[rgba(255,255,255,0.08)] bg-surface-primary ${displayItem.aspectClass}`}
            >
              {displayItem.mediaType === 'photo' && displayItem.imageSrc && (
                <img
                  src={displayItem.imageSrc}
                  alt={displayItem.imageAlt}
                  className="w-full h-full object-cover"
                />
              )}
              {displayItem.mediaType === 'schematic-transformer' && (
                <TransformerSchematicSvg />
              )}
              {displayItem.mediaType === 'schematic-room' && (
                <AcousticRoomSchematicSvg />
              )}
            </div>

            {/* Calibrated specs paired with human-readable meaning */}
            <div className="md:col-span-7 border-t border-[rgba(255,255,255,0.08)]">
              <dl className="divide-y divide-[rgba(255,255,255,0.07)]">
                {displayItem.specs.map((spec) => (
                  <div key={spec.label} className="py-3 space-y-1">
                    <div className="flex items-baseline justify-between gap-4">
                      <dt className="text-xs font-medium text-ink-secondary">{spec.label}</dt>
                      <dd className="font-mono text-xs sm:text-[13px] text-ink-primary text-right tabular-nums shrink-0">
                        {spec.value}
                      </dd>
                    </div>
                    <p className="text-xs leading-[1.5] text-ink-muted">
                      {spec.humanMeaning}
                    </p>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          <div>
            <Collapsible
              title="Circuit Architecture & Bench Calibration"
              meta={displayItem.code}
              defaultOpen
              indent
            >
              <ul className="space-y-2">
                {displayItem.circuitNotes.map((note) => (
                  <li key={note}>{note}</li>
                ))}
              </ul>
            </Collapsible>

            <Collapsible
              title="Recommended Genres & Signal Pairing"
              meta="Control Room"
              indent
            >
              <ul className="space-y-2">
                {displayItem.pairingNotes.map((note) => (
                  <li key={note}>{note}</li>
                ))}
              </ul>
            </Collapsible>
          </div>
        </div>
      )}
    </OverlaySurface>
  );
}
