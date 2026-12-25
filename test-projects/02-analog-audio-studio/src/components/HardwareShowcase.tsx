import { HARDWARE_ITEMS, type HardwareItem } from '../data/studioData';
import { AcousticRoomSchematicSvg, TransformerSchematicSvg } from './Schematics';
import { InteractiveMediaCard } from './ui/InteractiveMediaCard';
import { RevealItem, RevealRegion } from './ui/RevealRegion';

interface HardwareShowcaseProps {
  onSelectHardware: (item: HardwareItem) => void;
}

function renderHardwareMedia(item: HardwareItem) {
  if (item.mediaType === 'photo' && item.imageSrc) {
    return (
      <img
        src={item.imageSrc}
        alt={item.imageAlt}
        loading="lazy"
        className="w-full h-full object-cover object-center"
      />
    );
  }
  if (item.mediaType === 'schematic-transformer') {
    return <TransformerSchematicSvg />;
  }
  return <AcousticRoomSchematicSvg />;
}

export function HardwareShowcase({ onSelectHardware }: HardwareShowcaseProps) {
  const [tubePre, transformer, room, ribbonMic] = HARDWARE_ITEMS;

  return (
    <section
      id="thiet-bi"
      className="section-cadence border-t border-[rgba(255,255,255,0.08)]"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Asymmetric section header with deliberate Ma offset */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-end mb-12 lg:mb-16">
          <RevealRegion direction="from-left" className="lg:col-span-6">
            <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted">
              01 / Thiết bị chế tác &amp; phòng nghe
            </p>
            <h2 className="mt-2.5 display-section text-ink-primary">
              Phần cứng rời rạc, cân đo từng cặp linh kiện.
            </h2>
          </RevealRegion>

          <RevealRegion
            direction="from-right"
            delayMs={60}
            className="lg:col-span-4 lg:col-start-9"
          >
            <p className="text-sm leading-[1.65] text-ink-secondary">
              Chọn từng khối thiết bị để xem thông số đo THD+N, dải động và ghi chú phối ghép mạch điện.
            </p>
          </RevealRegion>
        </div>

        {/* Row 1: 3:4 macro tubes (5 cols) + empty Ma track + 3:2 transformer schematic (6 cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-end">
          <RevealItem index={0} className="lg:col-span-5">
            <InteractiveMediaCard
              code={tubePre.code}
              category={tubePre.category}
              title={tubePre.name}
              summary={tubePre.summary}
              aspectClass={tubePre.aspectClass}
              media={renderHardwareMedia(tubePre)}
              onInspect={() => onSelectHardware(tubePre)}
            />
          </RevealItem>

          <RevealItem index={1} className="lg:col-span-6 lg:col-start-7">
            <InteractiveMediaCard
              code={transformer.code}
              category={transformer.category}
              title={transformer.name}
              summary={transformer.summary}
              aspectClass={transformer.aspectClass}
              media={renderHardwareMedia(transformer)}
              onInspect={() => onSelectHardware(transformer)}
            />
          </RevealItem>
        </div>

        {/* Row 2: 3:2 acoustic room schematic (6 cols) + empty Ma track + 3:4 macro ribbon mic (5 cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start mt-10 lg:mt-16">
          <RevealItem index={2} className="lg:col-span-6">
            <InteractiveMediaCard
              code={room.code}
              category={room.category}
              title={room.name}
              summary={room.summary}
              aspectClass={room.aspectClass}
              media={renderHardwareMedia(room)}
              onInspect={() => onSelectHardware(room)}
            />
          </RevealItem>

          <RevealItem index={3} className="lg:col-span-5 lg:col-start-8">
            <InteractiveMediaCard
              code={ribbonMic.code}
              category={ribbonMic.category}
              title={ribbonMic.name}
              summary={ribbonMic.summary}
              aspectClass={ribbonMic.aspectClass}
              media={renderHardwareMedia(ribbonMic)}
              onInspect={() => onSelectHardware(ribbonMic)}
            />
          </RevealItem>
        </div>
      </div>
    </section>
  );
}
