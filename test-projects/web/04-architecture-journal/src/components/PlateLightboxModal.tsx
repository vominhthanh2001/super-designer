import React from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { ArchivalPlate, PLATES } from '../data/journalData';
import { Button } from './ui/Button';
import { OverlaySurface } from './ui/OverlaySurface';
import { useRetainedValue } from './ui/useRetainedValue';

interface PlateLightboxModalProps {
  plate: ArchivalPlate | null;
  onClose: () => void;
  onSelectPlate: (plate: ArchivalPlate) => void;
}

/**
 * Content-retaining plate lightbox modal:
 * Uses useRetainedValue(plate) so the full photo + architectural metadata stay
 * completely intact throughout the 240ms exit transition (1-stage rigid exit).
 */
export const PlateLightboxModal: React.FC<PlateLightboxModalProps> = ({
  plate,
  onClose,
  onSelectPlate,
}) => {
  const displayPlate = useRetainedValue(plate);
  const currentIndex = displayPlate
    ? PLATES.findIndex((item) => item.id === displayPlate.id)
    : 0;

  const handleStep = (delta: number) => {
    if (!displayPlate) return;
    const nextIdx = (currentIndex + delta + PLATES.length) % PLATES.length;
    onSelectPlate(PLATES[nextIdx]);
  };

  return (
    <OverlaySurface
      open={Boolean(plate)}
      onClose={onClose}
      ariaLabel={displayPlate ? `${displayPlate.number}: ${displayPlate.title}` : 'Bản ảnh kiến trúc'}
      maxWidthClass="max-w-5xl"
    >
      {displayPlate && (
        <div>
          {/* Top archival bar */}
          <div className="flex items-center justify-between gap-4 border-b border-hairline px-5 py-3.5 bg-paper-canvas">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5 min-w-0">
              <span className="folio-label text-laterite font-medium">
                {displayPlate.number}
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
                aria-label="Bản ảnh trước"
                className="min-w-[44px] sm:min-w-[32px]"
                icon={<ChevronLeft className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />}
              />
              <Button
                variant="secondary"
                size="compact"
                onClick={() => handleStep(1)}
                aria-label="Bản ảnh kế tiếp"
                className="min-w-[44px] sm:min-w-[32px]"
                icon={<ChevronRight className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />}
              />
              <Button
                variant="ghost"
                size="compact"
                onClick={onClose}
                aria-label="Đóng cửa sổ bản ảnh"
                className="min-w-[44px] sm:min-w-[32px]"
                icon={<X className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />}
              />
            </div>
          </div>

          {/* Asymmetric media + archival credits spread */}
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
              <p className="mt-2.5 flex items-center justify-between gap-4 tabular-mono text-[11px] text-ink-muted">
                <span>Tọa độ: {displayPlate.coordinates}</span>
                <span>Năm khảo sát: {displayPlate.year}</span>
              </p>
            </div>

            <div className="md:col-span-5 space-y-5">
              <div>
                <p className="folio-label text-ink-muted">Ghi chú hiện trường</p>
                <p className="mt-2 text-sm leading-[1.65] text-ink-primary">
                  {displayPlate.surfaceNote}
                </p>
              </div>

              <dl className="divide-y divide-hairline border-y border-hairline text-sm">
                <div className="py-2.5">
                  <dt className="folio-label text-ink-muted">Thiết kế</dt>
                  <dd className="mt-1 text-ink-primary">{displayPlate.architect}</dd>
                </div>
                <div className="py-2.5">
                  <dt className="folio-label text-ink-muted">Nhiếp ảnh</dt>
                  <dd className="mt-1 text-ink-primary">{displayPlate.photographer}</dd>
                </div>
                <div className="py-2.5">
                  <dt className="folio-label text-ink-muted">Tiêu cự &amp; phơi sáng</dt>
                  <dd className="mt-1 tabular-mono text-xs text-ink-primary">
                    {displayPlate.focalLength}
                  </dd>
                </div>
                <div className="py-2.5">
                  <dt className="folio-label text-ink-muted">Hướng ánh sáng</dt>
                  <dd className="mt-1 text-ink-secondary">{displayPlate.lightOrientation}</dd>
                </div>
                <div className="py-2.5">
                  <dt className="folio-label text-ink-muted">Thông số nhiệt ẩm</dt>
                  <dd className="mt-1 tabular-mono text-xs leading-[1.55] text-ink-primary">
                    {displayPlate.thermalSpec}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      )}
    </OverlaySurface>
  );
};
