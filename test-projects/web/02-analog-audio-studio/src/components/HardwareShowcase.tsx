import { HARDWARE_ITEMS, type HardwareItem } from '../data/studioData';
import { AcousticRoomSchematicSvg, TransformerSchematicSvg } from './Schematics';
import { InteractiveMediaCard } from './ui/InteractiveMediaCard';
import { RevealItem } from './ui/RevealRegion';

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
      id="hardware"
      className="section-cadence border-t border-[rgba(255,255,255,0.08)]"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Asymmetric section header with deliberate Ma negative space */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-end mb-12 lg:mb-16">
          <div className="lg:col-span-6">
            <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted">
              01 / Custom Hardware &amp; Monitoring
            </p>
            <h2 className="mt-2.5 display-section text-ink-primary">
              Discrete analog craft, preserving every nuance.
            </h2>
          </div>

          <div className="lg:col-span-4 lg:col-start-9">
            <p className="text-sm leading-[1.65] text-ink-secondary">
              Every vacuum-tube stage, hand-wound transformer, and cedar monitoring room is bench-calibrated for warmth without listener fatigue.
            </p>
          </div>
        </div>

        {/* Row 1: 3:4 macro tubes (5 cols) + Ma offset + 3:2 transformer schematic (6 cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-end">
          <RevealItem index={0} className="lg:col-span-5">
            <InteractiveMediaCard
              code={tubePre.code}
              meta={`${tubePre.category} · ${tubePre.branchTag}`}
              title={tubePre.name}
              sensoryHook={tubePre.sensoryHook}
              signatureFact={tubePre.signatureFact}
              aspectClass={tubePre.aspectClass}
              media={renderHardwareMedia(tubePre)}
              onInspect={() => onSelectHardware(tubePre)}
            />
          </RevealItem>

          <RevealItem index={1} className="lg:col-span-6 lg:col-start-7">
            <InteractiveMediaCard
              code={transformer.code}
              meta={`${transformer.category} · ${transformer.branchTag}`}
              title={transformer.name}
              sensoryHook={transformer.sensoryHook}
              signatureFact={transformer.signatureFact}
              aspectClass={transformer.aspectClass}
              media={renderHardwareMedia(transformer)}
              onInspect={() => onSelectHardware(transformer)}
            />
          </RevealItem>
        </div>

        {/* Row 2: 3:2 acoustic room schematic (6 cols) + Ma offset + 3:4 macro ribbon mic (5 cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start mt-10 lg:mt-16">
          <RevealItem index={2} className="lg:col-span-6">
            <InteractiveMediaCard
              code={room.code}
              meta={`${room.category} · ${room.branchTag}`}
              title={room.name}
              sensoryHook={room.sensoryHook}
              signatureFact={room.signatureFact}
              aspectClass={room.aspectClass}
              media={renderHardwareMedia(room)}
              onInspect={() => onSelectHardware(room)}
            />
          </RevealItem>

          <RevealItem index={3} className="lg:col-span-5 lg:col-start-8">
            <InteractiveMediaCard
              code={ribbonMic.code}
              meta={`${ribbonMic.category} · ${ribbonMic.branchTag}`}
              title={ribbonMic.name}
              sensoryHook={ribbonMic.sensoryHook}
              signatureFact={ribbonMic.signatureFact}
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
