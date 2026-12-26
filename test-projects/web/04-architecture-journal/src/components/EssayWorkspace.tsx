import React, { useState } from 'react';
import {
  ArchivalPlate,
  CHAPTER_NAV,
  FOOTNOTES,
  FontScaleMode,
  FootnoteEntry,
  PlateId,
  PLATES,
} from '../data/journalData';
import {
  ConcreteSkylightSectionSvg,
  CourtyardThermalSectionSvg,
  RammedEarthSectionSvg,
} from './ArchitecturalDrawings';
import { Collapsible } from './ui/Collapsible';
import { InteractiveMediaCard } from './ui/InteractiveMediaCard';
import { RevealRegion } from './ui/RevealRegion';

interface EssayWorkspaceProps {
  fontScale: FontScaleMode;
  activeSectionId: string;
  onInspectPlate: (plate: ArchivalPlate) => void;
  savedPlateIds: PlateId[];
  onToggleSavePlate: (plate: ArchivalPlate, triggerEl: HTMLElement) => void;
}

interface InlineFootnoteProps {
  footnote: FootnoteEntry;
  active: boolean;
  onToggle: (id: FootnoteEntry['id']) => void;
}

const InlineFootnoteTrigger: React.FC<InlineFootnoteProps> = ({
  footnote,
  active,
  onToggle,
}) => (
  <button
    type="button"
    onClick={() => onToggle(footnote.id)}
    aria-expanded={active}
    aria-label={`Footnote ${footnote.id}: ${footnote.heading}`}
    className="group -mx-1 -my-2.5 sm:mx-0.5 sm:my-0 inline-flex min-w-[44px] min-h-[44px] sm:min-w-0 sm:min-h-0 items-center justify-center align-middle"
  >
    <span
      className={`inline-flex items-center justify-center rounded-[3px] border px-2 py-0.5 sm:px-1.5 sm:py-0.5 tabular-mono text-xs font-medium leading-[1.35] transition-[background-color,color,border-color,transform] duration-150 group-active:scale-95 ${
        active
          ? 'border-laterite bg-laterite text-paper-mount'
          : 'border-hairline bg-paper-folio text-laterite group-hover:border-laterite/50 group-hover:bg-laterite-soft'
      }`}
    >
      {footnote.anchorLabel}
    </span>
  </button>
);

const InlineFootnotePanel: React.FC<{ footnote: FootnoteEntry; open: boolean }> = ({
  footnote,
  open,
}) => (
  <div className="collapsible-grid my-4" data-open={open ? 'true' : 'false'}>
    <div className="overflow-hidden">
      <aside
        aria-label={`Footnote ${footnote.id} details`}
        className="ml-2 pl-4 border-l-2 border-laterite bg-paper-mount py-3 pr-4 text-sm leading-[1.6]"
      >
        <div className="flex items-baseline gap-2">
          <span className="tabular-mono text-xs font-medium text-laterite">
            {footnote.anchorLabel}
          </span>
          <span className="font-medium text-ink-primary">{footnote.heading}</span>
        </div>
        <p className="mt-1 font-medium text-ink-primary">{footnote.plainSummary}</p>
        <p className="mt-1.5 text-ink-secondary">{footnote.body}</p>
        <p className="mt-2 tabular-mono text-[11px] text-ink-muted">
          {footnote.sourceRef}
        </p>
      </aside>
    </div>
  </div>
);

export const EssayWorkspace: React.FC<EssayWorkspaceProps> = ({
  fontScale,
  activeSectionId,
  onInspectPlate,
  savedPlateIds,
  onToggleSavePlate,
}) => {
  const [openFootnotes, setOpenFootnotes] = useState<Record<string, boolean>>({
    '1': false,
    '2': false,
    '3': false,
  });

  const plateConcrete = PLATES[1];
  const plateRammedEarth = PLATES[2];
  const proseSizeClass =
    fontScale === 'relaxed' ? 'text-[17px] sm:text-[18px]' : 'text-[16px]';

  const toggleFootnote = (id: FootnoteEntry['id']) => {
    setOpenFootnotes((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const activeIndex = Math.max(
    1,
    CHAPTER_NAV.findIndex((item) => item.id === activeSectionId) + 1
  );

  return (
    <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-10 py-14 sm:py-20 lg:py-24">
      {/* Mobile collapsible chapter index */}
      <div className="mb-10 border-y border-hairline lg:hidden">
        <Collapsible
          triggerLabel="Issue Contents"
          triggerMeta={`${String(activeIndex).padStart(2, '0')} / 05`}
          indent
        >
          <nav aria-label="Chapter contents (mobile)" className="space-y-1">
            {CHAPTER_NAV.map((item) => {
              const active = item.id === activeSectionId;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className={`flex min-h-[44px] items-baseline gap-3 py-2 text-sm leading-[1.45] transition-colors duration-150 ${
                    active
                      ? 'font-medium text-laterite'
                      : 'text-ink-secondary hover:text-ink-primary'
                  }`}
                >
                  <span className="tabular-mono text-xs text-ink-muted">
                    {item.ordinal}
                  </span>
                  <span>{item.title}</span>
                </a>
              );
            })}
          </nav>
        </Collapsible>
      </div>

      {/* Swiss 12-column editorial workspace: 3 sticky TOC | 6 essay (65ch) | 3 marginalia */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 xl:gap-12 items-start">
        {/* Left Sticky Chapter Index (3 cols) */}
        <aside className="hidden lg:block lg:col-span-3 lg:sticky lg:top-[84px] lg:self-start">
          <div className="flex items-baseline justify-between border-b border-strong pb-3">
            <span className="folio-label text-ink-muted">Contents</span>
            <span className="tabular-mono text-xs text-ink-secondary">
              {String(activeIndex).padStart(2, '0')} / 05
            </span>
          </div>

          <nav aria-label="Essay contents" className="mt-4 space-y-1">
            {CHAPTER_NAV.map((item) => {
              const active = item.id === activeSectionId;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  aria-current={active ? 'location' : undefined}
                  className={`group flex items-baseline gap-3 border-l-2 py-2 pl-3.5 text-sm leading-[1.45] transition-colors duration-150 ${
                    active
                      ? 'border-laterite font-medium text-ink-primary'
                      : 'border-transparent text-ink-secondary hover:border-strong hover:text-ink-primary'
                  }`}
                >
                  <span
                    className={`tabular-mono text-[11px] ${
                      active ? 'text-laterite' : 'text-ink-muted'
                    }`}
                  >
                    {item.ordinal}
                  </span>
                  <span>{item.shortTitle}</span>
                </a>
              );
            })}
          </nav>

          <div className="mt-10 border-t border-hairline pt-4">
            <p className="folio-label text-ink-muted">Included Dossier</p>
            <p className="mt-2 text-xs leading-[1.65] text-ink-secondary">
              03 measured orthographic sections, 03 natural-light field plates, and a four-material thermal conductivity index.
            </p>
          </div>
        </aside>

        {/* Center Essay Column (6 cols, strict 65ch measure, quiet Read mount) */}
        <article className="lg:col-span-6 min-w-0 space-y-20 sm:space-y-24">
          {/* CHAPTER 1 */}
          <section id="chapter-1" className="chapter-anchor">
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 border-b border-strong pb-3">
                <span className="folio-label text-laterite font-medium">Chapter I</span>
                <span className="tabular-mono text-xs text-ink-muted">
                  Assagao · 420 mm Laterite Wall
                </span>
              </div>
              <h2 className="display-chapter mt-6 font-normal text-ink-primary">
                Laterite Stone &amp; Passive Thermal Memory
              </h2>
              <p className="mt-3.5 text-sm leading-[1.62] text-ink-secondary max-w-[58ch]">
                A 10.5-hour thermal phase lag keeps living rooms roughly 3.2°C cooler than the sunlit courtyard — part of a monolithic strategy that holds interiors 3–7°C cooler without mechanical cooling.
              </p>
            </div>

            <div className={`editorial-prose mt-7 text-ink-primary ${proseSizeClass}`}>
              <p>
                Along the iron-rich plateaus of the Konkan coast, sub-surface laterite beds operate
                less as inert masonry than as a slow climatic regulator refined across centuries of
                monsoon building. Freshly cut from the quarry bed, the damp stone yields cleanly to
                an iron adze; exposed to open air, its hydrated iron oxides crystallize into a
                durable russet crust that deepens steadily under coastal overcast skies.
              </p>
              <p>
                An open network of capillary pores at a dry density near{' '}
                <span className="tabular-mono text-[0.92em]">1,850 kg/m³</span> allows a 420 mm
                load-bearing wall to behave like a quiet thermal flywheel
                <InlineFootnoteTrigger
                  footnote={FOOTNOTES[0]}
                  active={Boolean(openFootnotes['1'])}
                  onToggle={toggleFootnote}
                />
                . Through the hottest hours of afternoon sun, radiant energy is absorbed inside the
                outer masonry strata rather than entering the rooms; after dusk, breezes skimming
                the courtyard pool and timber verandah flush that stored heat back into the night
                air.
              </p>

              <InlineFootnotePanel
                footnote={FOOTNOTES[0]}
                open={Boolean(openFootnotes['1'])}
              />

              <p>
                A deep two-meter colonnaded verandah framed in reclaimed hardwood timber acts as the
                second environmental veil. Direct sun never strikes the threshold paving unedited;
                instead, daylight slips through vertical slatted screens and lifts softly off the
                still water basin, grazing every raked lime mortar joint while resting easy on the
                eye.
              </p>
            </div>

            {/* Expandable interactive architectural cross-section #1 */}
            <div className="mt-9 border-y border-hairline">
              <Collapsible
                triggerLabel="Passive cooling & thermal-lag section — Laterite Courtyard House"
                triggerMeta="Fig. 01 · Scale 1:75"
                indent
              >
                <CourtyardThermalSectionSvg />
              </Collapsible>
            </div>
          </section>

          {/* CHAPTER 2 */}
          <section id="chapter-2" className="chapter-anchor">
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 border-b border-strong pb-3">
                <span className="folio-label text-laterite font-medium">Chapter II</span>
                <span className="tabular-mono text-xs text-ink-muted">
                  Setouchi · 680 mm Roof Slot on Cast Concrete
                </span>
              </div>
              <h2 className="display-chapter mt-6 font-normal text-ink-primary">
                Roof-Slot Daylight on Board-Formed Concrete
              </h2>
              <p className="mt-3.5 text-sm leading-[1.62] text-ink-secondary max-w-[58ch]">
                Zero perimeter glare windows — a single narrow roof aperture guides low winter sunlight calmly down rough-sawn pine grain onto honed dark basalt.
              </p>
            </div>

            {/* Asymmetric embedded editorial spread pairing concrete portrait plate + opening essay */}
            <div className="mt-8 grid grid-cols-1 md:grid-cols-12 gap-7 items-start">
              <div className={`md:col-span-6 editorial-prose text-ink-primary ${proseSizeClass}`}>
                <p>
                  Where laterite negotiates climate through mineral porosity, the in-situ concrete
                  gallery in Setouchi finds tectonic honesty in the negative impression of its
                  shuttering. Horizontal rough-sawn pine boards measuring{' '}
                  <span className="tabular-mono text-[0.92em]">115 mm</span> wide leave an unbroken
                  grain across the 6.4-meter elevation, punctuated only by an unplastered tie-rod
                  grid
                  <InlineFootnoteTrigger
                    footnote={FOOTNOTES[1]}
                    active={Boolean(openFootnotes['2'])}
                    onToggle={toggleFootnote}
                  />
                  .
                </p>
                <p>
                  Rather than opening broad glazed walls that admit glare and heat gain, the
                  architects cut a continuous zenithal slot exactly{' '}
                  <span className="tabular-mono text-[0.92em]">680 mm</span> wide along the
                  structural wall face. Low winter sun enters at twenty-eight degrees, descending
                  across the matte concrete plane to register quiet time on the dark basalt stone
                  floor below.
                </p>
              </div>

              <RevealRegion direction="curtain" className="md:col-span-6">
                <InteractiveMediaCard
                  src={plateConcrete.src}
                  alt={plateConcrete.alt}
                  aspect={plateConcrete.aspect}
                  plateNumber={plateConcrete.number}
                  title={plateConcrete.title}
                  sensoryCue={plateConcrete.sensoryCue}
                  locationShort="Setouchi"
                  onInspect={() => onInspectPlate(plateConcrete)}
                  saved={savedPlateIds.includes(plateConcrete.id)}
                  onToggleSave={(el) => onToggleSavePlate(plateConcrete, el)}
                />
              </RevealRegion>
            </div>

            <InlineFootnotePanel
              footnote={FOOTNOTES[1]}
              open={Boolean(openFootnotes['2'])}
            />

            <div className={`editorial-prose mt-6 text-ink-primary ${proseSizeClass}`}>
              <p>
                On overcast maritime mornings, the crisp geometric beam dissolves into an even
                vertical gradient across the warm gray concrete. Micro-relief left by the pine
                formwork scatters specular glare, proving that contemporary cast structure can
                achieve the optical hush of traditional stone architecture when every aperture is
                disciplined to a single purpose.
              </p>
            </div>

            {/* Expandable interactive structural cross-section SVG #2 (open by default) */}
            <div className="mt-9 border-y border-hairline">
              <Collapsible
                triggerLabel="Interactive solar-angle section — Cast Concrete Skylight"
                triggerMeta="Fig. 02 · Scale 1:50"
                defaultOpen
                indent
              >
                <ConcreteSkylightSectionSvg />
              </Collapsible>
            </div>
          </section>

          {/* CHAPTER 3 */}
          <section id="chapter-3" className="chapter-anchor">
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 border-b border-strong pb-3">
                <span className="folio-label text-laterite font-medium">Chapter III</span>
                <span className="tabular-mono text-xs text-ink-muted">
                  Vorarlberg · 500 mm Rammed Earth Wall
                </span>
              </div>
              <h2 className="display-chapter mt-6 font-normal text-ink-primary">
                Stratified Rammed Earth &amp; Deep Reveals
              </h2>
              <p className="mt-3.5 text-sm leading-[1.62] text-ink-secondary max-w-[58ch]">
                Alpine nights drop below 5°C, yet half a meter of unstabilized compacted earth dampens indoor swings by 7.4°C while keeping air dry and balanced.
              </p>
            </div>

            {/* Mirrored asymmetric spread: portrait plate left, prose right */}
            <div className="mt-8 grid grid-cols-1 md:grid-cols-12 gap-7 items-start">
              <RevealRegion direction="curtain" className="md:col-span-6">
                <InteractiveMediaCard
                  src={plateRammedEarth.src}
                  alt={plateRammedEarth.alt}
                  aspect={plateRammedEarth.aspect}
                  plateNumber={plateRammedEarth.number}
                  title={plateRammedEarth.title}
                  sensoryCue={plateRammedEarth.sensoryCue}
                  locationShort="Vorarlberg"
                  onInspect={() => onInspectPlate(plateRammedEarth)}
                  saved={savedPlateIds.includes(plateRammedEarth.id)}
                  onToggleSave={(el) => onToggleSavePlate(plateRammedEarth, el)}
                />
              </RevealRegion>

              <div className={`md:col-span-6 editorial-prose text-ink-primary ${proseSizeClass}`}>
                <p>
                  In the foothills of Vorarlberg, where crisp alpine nights regularly fall below
                  five degrees Celsius, soil excavated directly from the building footprint forms
                  the most enduring climatic shell. Craftsmen erect modular timber shutters, pour
                  moist gravel-rich loam in{' '}
                  <span className="tabular-mono text-[0.92em]">120 mm</span> lifts, and tamp each
                  stratum until the hammer rebounds with a clear mineral ring
                  <InlineFootnoteTrigger
                    footnote={FOOTNOTES[2]}
                    active={Boolean(openFootnotes['3'])}
                    onToggle={toggleFootnote}
                  />
                  .
                </p>
                <p>
                  Once the shutters are struck, bands of terracotta ochre, pale sandy silt, and
                  crushed limestone stack like a legible geological core. Carved through the
                  half-meter mass, each beeswax-oiled hardwood casement sits 240 mm back from the
                  weather face — shielding the glazing from driving rain while casting a calm frame
                  around the mist outside.
                </p>
              </div>
            </div>

            <InlineFootnotePanel
              footnote={FOOTNOTES[2]}
              open={Boolean(openFootnotes['3'])}
            />

            {/* Expandable architectural cross-section SVG #3 */}
            <div className="mt-9 border-y border-hairline">
              <Collapsible
                triggerLabel="Envelope section — 500 mm Rammed Earth, Stone Plinth & Eave"
                triggerMeta="Fig. 03 · Scale 1:50"
                indent
              >
                <RammedEarthSectionSvg />
              </Collapsible>
            </div>

            <blockquote className="mt-12 border-l-2 border-laterite pl-6 py-1">
              <p className="font-serif text-xl sm:text-[1.4rem] italic leading-[1.46] text-ink-primary">
                “Vernacular mass is never mute ornament; it remembers midday heat, seasonal rain,
                and the arc of winter sun, returning a quiet equilibrium to every room it encloses.”
              </p>
              <footer className="mt-3.5 folio-label text-ink-secondary">
                Monolith Material Symposium · Zurich, December 2025
              </footer>
            </blockquote>
          </section>
        </article>

        {/* Right Swiss Marginalia Rail (3 cols, desktop only) */}
        <aside className="hidden lg:block lg:col-span-3 lg:sticky lg:top-[84px] lg:self-start">
          <div className="border-b border-strong pb-3">
            <span className="folio-label text-ink-muted">Field Notes</span>
          </div>

          <div className="mt-4 divide-y divide-hairline">
            {FOOTNOTES.map((note) => {
              const isActive = Boolean(openFootnotes[note.id]);
              return (
                <div
                  key={note.id}
                  className={`py-4 transition-colors duration-150 ${
                    isActive ? 'pl-3 border-l-2 border-laterite -ml-px' : ''
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggleFootnote(note.id)}
                    aria-expanded={isActive}
                    className="flex w-full items-baseline gap-2 text-left group"
                  >
                    <span className="tabular-mono text-xs font-medium text-laterite shrink-0">
                      {note.anchorLabel}
                    </span>
                    <span className="text-xs font-medium leading-[1.5] text-ink-primary group-hover:text-laterite transition-colors duration-150">
                      {note.heading}
                    </span>
                  </button>
                  <p className="mt-1.5 text-xs font-medium leading-[1.55] text-ink-primary">
                    {note.plainSummary}
                  </p>
                  <p className="mt-1 text-xs leading-[1.6] text-ink-secondary">
                    {note.body}
                  </p>
                  <p className="mt-1.5 tabular-mono text-[11px] leading-[1.45] text-ink-muted">
                    {note.sourceRef}
                  </p>
                </div>
              );
            })}
          </div>
        </aside>
      </div>
    </div>
  );
};
