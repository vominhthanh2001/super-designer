import type { HardwareItem } from '../data/studioData';
import { AcousticRoomSchematicSvg, TransformerSchematicSvg } from './Schematics';
import { Button } from './ui/Button';
import { Collapsible } from './ui/Collapsible';
import { OverlaySurface } from './ui/OverlaySurface';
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
      title={displayItem ? `${displayItem.code} · ${displayItem.name}` : 'Thông số thiết bị'}
      subtitle={displayItem?.category}
      placement="modal-center"
      maxWidthClass="max-w-3xl"
      footer={
        displayItem ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="font-mono text-xs text-ink-muted">
              Hiệu chuẩn trực tiếp tại xưởng Đà Nẵng &amp; Hà Nội
            </span>
            <div className="flex items-center gap-2.5 ml-auto">
              <Button variant="ghost" size="md" onClick={onClose}>
                Đóng
              </Button>
              <Button
                variant="primary"
                size="md"
                onClick={() => {
                  onClose();
                  window.setTimeout(() => onBookWithItem(displayItem), 230);
                }}
              >
                Đặt lịch thử thiết bị
              </Button>
            </div>
          </div>
        ) : undefined
      }
    >
      {displayItem && (
        <div className="space-y-6">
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

            <div className="md:col-span-7 space-y-4">
              <p className="text-sm leading-[1.6] text-ink-secondary">
                {displayItem.summary}
              </p>

              <div className="border-t border-[rgba(255,255,255,0.08)]">
                <dl className="divide-y divide-[rgba(255,255,255,0.07)]">
                  {displayItem.specs.map((spec) => (
                    <div
                      key={spec.label}
                      className="py-2.5 flex items-baseline justify-between gap-4"
                    >
                      <dt className="text-xs text-ink-muted">{spec.label}</dt>
                      <dd className="font-mono text-xs sm:text-[13px] text-ink-primary text-right tabular-nums">
                        {spec.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </div>

          <div>
            <Collapsible
              title="Ghi chú mạch điện & hiệu chuẩn"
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
              title="Điều kiện phối ghép khuyến nghị"
              meta="Phòng nghe"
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
