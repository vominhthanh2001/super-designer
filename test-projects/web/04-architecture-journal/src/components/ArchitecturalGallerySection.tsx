import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { ArchivalPlate, PLATES } from '../data/journalData';
import { InteractiveMediaCard } from './ui/InteractiveMediaCard';
import { RevealRegion } from './ui/RevealRegion';

interface ArchitecturalGallerySectionProps {
  onInspectPlate: (plate: ArchivalPlate) => void;
}

/**
 * Dedicated Architectural Photography Series ("Bộ ảnh khảo sát công trình"):
 * - Asymmetric 12-column museum layout with deliberate Ma negative space (zero uniform 3-col bento).
 * - Strict 3-cue card cap & locked 3:2 / 3:4 aspect ratios.
 * - Quiet curtain reveals strictly on plates (zero lateral slide spam / zero RevealItem waterfalls).
 */
export const ArchitecturalGallerySection: React.FC<ArchitecturalGallerySectionProps> = ({
  onInspectPlate,
}) => {
  const [plateCourtyard, plateConcrete, plateRammedEarth] = PLATES;

  return (
    <section
      id="bo-anh"
      aria-labelledby="gallery-heading"
      className="chapter-anchor border-t border-hairline bg-paper-canvas"
    >
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-10 py-16 sm:py-20 lg:py-24">
        {/* Section header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-10 border-b border-strong items-end">
          <div className="lg:col-span-7">
            <p className="folio-label text-laterite font-medium">
              Bộ ảnh hiện trường · 03 công trình miền Bắc
            </p>
            <h2
              id="gallery-heading"
              className="display-chapter mt-3 font-normal text-ink-primary"
            >
              Ánh sáng thực trên bề mặt vật liệu mộc
            </h2>
          </div>
          <p className="lg:col-span-5 text-sm leading-[1.65] text-ink-secondary">
            Toàn bộ bản ảnh được chụp dưới ánh sáng tự nhiên không đèn phụ, giữ nguyên độ thô của đá ong, vân ván khuôn và sắc đất nện qua từng khung giờ.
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
              priority
            />
          </RevealRegion>

          <div className="lg:col-span-5 flex flex-col justify-between lg:pt-1">
            <div>
              <p className="folio-label text-ink-muted">Ghi chú chụp ảnh kiến trúc</p>
              <p className="mt-3 text-sm leading-[1.68] text-ink-primary">
                Ba công trình nằm ở ba vùng khí hậu khác nhau — bán sơn địa xứ Đoài, đồi thấp Hòa Lạc và cao nguyên đá Đồng Văn — nhưng gặp nhau ở cách dùng bề mặt mộc để làm dịu nắng và giữ khí mát bên trong.
              </p>
              <p className="mt-3 text-xs leading-[1.6] text-ink-secondary">
                Chọn bất kỳ bản ảnh nào để mở khung xem lớn kèm cảm giác không gian, hướng nắng và thông số đo thực địa.
              </p>
            </div>

            {/* Quiet plate contact index (max 3 cues per row) */}
            <div className="mt-8 border-t border-hairline">
              <p className="folio-label text-ink-muted pt-4 pb-2">Danh mục bản ảnh</p>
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

        {/* Asymmetric Row 2: Two 3:4 portrait plates separated by a deliberate 1-col Ma breathing track */}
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
            />
          </RevealRegion>
        </div>
      </div>
    </section>
  );
};
