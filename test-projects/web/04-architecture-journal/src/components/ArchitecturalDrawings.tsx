import React, { useState } from 'react';
import { SegmentedTabs, SegmentedTabOption } from './ui/SegmentedTabs';

type ThermalCycle = 'day' | 'night';
type SunHour = '0930' | '1130' | '1400';

const THERMAL_OPTIONS: SegmentedTabOption<ThermalCycle>[] = [
  { value: 'day', label: 'Midday Sun' },
  { value: 'night', label: 'Night Flush' },
];

const SUN_HOUR_OPTIONS: SegmentedTabOption<SunHour>[] = [
  { value: '0930', label: '09:30' },
  { value: '1130', label: '11:30' },
  { value: '1400', label: '14:00' },
];

const SUN_BEAM_STATES: Record<
  SunHour,
  {
    takeaway: string;
    angleLabel: string;
    polygon: string;
    leftRay: [number, number, number, number];
    rightRay: [number, number, number, number];
    labelX: number;
    labelText: string;
  }
> = {
  '0930': {
    takeaway: '09:30 morning: A low 24° shaft grazes the full length of the pine-formed concrete wall.',
    angleLabel: 'Solar angle 24° · Soft raking wall wash',
    polygon: '356,42 420,42 230,222 162,222',
    leftRay: [356, 42, 162, 222],
    rightRay: [420, 42, 230, 222],
    labelX: 112,
    labelText: '09:30 beam (24°)',
  },
  '1130': {
    takeaway: '11:30 midday: The 28° winter solstice band settles cleanly across the honed basalt floor.',
    angleLabel: 'Solar angle 28° · Zero glare at eye level',
    polygon: '356,42 420,42 296,222 228,222',
    leftRay: [356, 42, 228, 222],
    rightRay: [420, 42, 296, 222],
    labelX: 144,
    labelText: 'Solstice beam (28°)',
  },
  '1400': {
    takeaway: '14:00 afternoon: Daylight gathers tightly along the structural wall base in quiet repose.',
    angleLabel: 'Solar angle 34° · Late-day tonal shift',
    polygon: '356,42 420,42 364,222 302,222',
    leftRay: [356, 42, 302, 222],
    rightRay: [420, 42, 364, 222],
    labelX: 196,
    labelText: '14:00 beam (34°)',
  },
};

/**
 * Architectural orthographic cross-section #1:
 * Laterite wall + slatted timber verandah + reflection pool with Day/Night thermal cycle view.
 */
export const CourtyardThermalSectionSvg: React.FC = () => {
  const [cycle, setCycle] = useState<ThermalCycle>('day');
  const isDay = cycle === 'day';

  return (
    <figure className="m-0">
      <div className="border border-hairline bg-paper-mount p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 mb-3.5 border-b border-hairline">
          <div className="min-w-0">
            <span className="folio-label text-laterite font-medium">
              Fig. 01 · Scale 1:75 · North–South Section
            </span>
            <p className="mt-1 text-sm font-medium leading-[1.48] text-ink-primary">
              {isDay
                ? 'Midday: 420 mm laterite mass buffers exterior radiation — keeping rooms ~3.2°C cooler indoors.'
                : 'Night: Cool breezes crossing the courtyard basin draw stored thermal energy out of the masonry.'}
            </p>
          </div>
          <SegmentedTabs
            value={cycle}
            options={THERMAL_OPTIONS}
            onChange={setCycle}
            ariaLabel="Toggle diurnal thermal cycle"
            className="shrink-0 self-start sm:self-center"
          />
        </div>

        <svg
          viewBox="0 0 640 250"
          className="w-full h-auto block"
          role="img"
          aria-label="Architectural cross-section of a 420 mm laterite stone courtyard house with slatted hardwood verandah and cooling reflecting pool"
        >
          {/* Baseline datum */}
          <line x1="20" y1="204" x2="620" y2="204" stroke="#181614" strokeWidth="1.35" />
          <line x1="20" y1="208" x2="620" y2="208" stroke="rgba(24,22,20,0.22)" strokeWidth="1" />

          {/* Laterite stone wall block (left) */}
          <rect
            x="56"
            y="84"
            width="42"
            height="120"
            fill={isDay ? 'rgba(140, 58, 35, 0.14)' : '#ECE8DF'}
            stroke="#181614"
            strokeWidth="1.35"
          />
          <line x1="56" y1="108" x2="98" y2="108" stroke="rgba(24,22,20,0.3)" strokeWidth="1" />
          <line x1="56" y1="132" x2="98" y2="132" stroke="rgba(24,22,20,0.3)" strokeWidth="1" />
          <line x1="56" y1="156" x2="98" y2="156" stroke="rgba(24,22,20,0.3)" strokeWidth="1" />
          <line x1="56" y1="180" x2="98" y2="180" stroke="rgba(24,22,20,0.3)" strokeWidth="1" />

          {/* Pitched tile roof & overhanging eave */}
          <polyline
            points="38,88 158,42 292,94"
            fill="none"
            stroke="#181614"
            strokeWidth="1.5"
            strokeLinejoin="miter"
          />
          <polyline
            points="44,96 158,52 286,101"
            fill="none"
            stroke="#181614"
            strokeWidth="1.1"
          />

          {/* Slatted timber screen & verandah post */}
          <line x1="210" y1="73" x2="210" y2="204" stroke="#181614" strokeWidth="1.35" />
          <line x1="258" y1="90" x2="258" y2="204" stroke="#181614" strokeWidth="1.35" />
          <line x1="210" y1="108" x2="258" y2="108" stroke="#181614" strokeWidth="1.1" />
          <line x1="222" y1="108" x2="222" y2="204" stroke="rgba(24,22,20,0.35)" strokeWidth="1" />
          <line x1="234" y1="108" x2="234" y2="204" stroke="rgba(24,22,20,0.35)" strokeWidth="1" />
          <line x1="246" y1="108" x2="246" y2="204" stroke="rgba(24,22,20,0.35)" strokeWidth="1" />

          {/* Interior floor slab */}
          <line x1="98" y1="194" x2="280" y2="194" stroke="#181614" strokeWidth="1.2" />

          {/* Reflection pool basin */}
          <rect
            x="324"
            y="196"
            width="238"
            height="8"
            fill="rgba(140, 58, 35, 0.12)"
            stroke="#181614"
            strokeWidth="1.2"
          />
          <line x1="336" y1="200" x2="548" y2="200" stroke="#8C3A23" strokeWidth="1" strokeDasharray="4 4" />

          {/* Day vs Night airflow / heat paths */}
          <g style={{ opacity: isDay ? 1 : 0, transition: 'opacity 220ms cubic-bezier(0.25, 1, 0.5, 1)' }}>
            {/* Solar radiation buffered at outer stone face */}
            <line x1="18" y1="98" x2="48" y2="114" stroke="#8C3A23" strokeWidth="1.35" strokeDasharray="3 3" />
            <line x1="18" y1="126" x2="48" y2="142" stroke="#8C3A23" strokeWidth="1.35" strokeDasharray="3 3" />
            {/* Evaporative cooling airflow into house */}
            <path
              d="M 540 166 C 460 166, 395 178, 315 170 C 258 164, 200 156, 134 156"
              fill="none"
              stroke="#8C3A23"
              strokeWidth="1.35"
              strokeDasharray="5 4"
            />
            <polyline points="142,151 132,156 142,161" fill="none" stroke="#8C3A23" strokeWidth="1.35" />
            <text x="388" y="150" fill="#8C3A23" fontSize="11" fontFamily="IBM Plex Sans, sans-serif">
              Cool breeze over water
            </text>
            <text x="108" y="182" fill="#181614" fontSize="11" fontFamily="IBM Plex Sans, sans-serif">
              Interior (-3.2°C)
            </text>
          </g>

          <g style={{ opacity: isDay ? 0 : 1, transition: 'opacity 220ms cubic-bezier(0.25, 1, 0.5, 1)' }}>
            {/* Nighttime heat release back out from wall + clerestory exhaust */}
            <path
              d="M 110 144 C 150 132, 178 106, 204 84"
              fill="none"
              stroke="#8C3A23"
              strokeWidth="1.35"
              strokeDasharray="4 3"
            />
            <polyline points="195,83 205,83 201,92" fill="none" stroke="#8C3A23" strokeWidth="1.35" />
            <path
              d="M 52 136 C 36 132, 26 126, 18 118"
              fill="none"
              stroke="#8C3A23"
              strokeWidth="1.3"
              strokeDasharray="4 3"
            />
            <path
              d="M 540 174 C 446 174, 360 170, 274 166"
              fill="none"
              stroke="#4A4640"
              strokeWidth="1.2"
              strokeDasharray="5 4"
            />
            <polyline points="282,161 272,166 282,171" fill="none" stroke="#4A4640" strokeWidth="1.2" />
            <text x="364" y="156" fill="#4A4640" fontSize="11" fontFamily="IBM Plex Sans, sans-serif">
              Night air draws heat out
            </text>
            <text x="112" y="182" fill="#181614" fontSize="11" fontFamily="IBM Plex Sans, sans-serif">
              Thermal purge
            </text>
          </g>

          {/* Dimension ticks */}
          <line x1="56" y1="224" x2="98" y2="224" stroke="#4A4640" strokeWidth="1" />
          <line x1="56" y1="219" x2="56" y2="229" stroke="#4A4640" strokeWidth="1" />
          <line x1="98" y1="219" x2="98" y2="229" stroke="#4A4640" strokeWidth="1" />

          <line x1="210" y1="224" x2="292" y2="224" stroke="#4A4640" strokeWidth="1" />
          <line x1="210" y1="219" x2="210" y2="229" stroke="#4A4640" strokeWidth="1" />
          <line x1="292" y1="219" x2="292" y2="229" stroke="#4A4640" strokeWidth="1" />

          {/* Technical labels */}
          <text x="54" y="242" fill="#4A4640" fontSize="11" fontFamily="IBM Plex Mono, monospace">
            420 mm
          </text>
          <text x="196" y="242" fill="#4A4640" fontSize="11" fontFamily="IBM Plex Mono, monospace">
            Verandah 1,850 mm
          </text>
          <text x="364" y="228" fill="#4A4640" fontSize="11" fontFamily="IBM Plex Mono, monospace">
            Reflecting pool · -180 mm
          </text>
          <text x="56" y="34" fill="#4A4640" fontSize="11" fontFamily="IBM Plex Mono, monospace">
            +4.35 m
          </text>
        </svg>
      </div>
      <figcaption className="mt-2.5 text-xs leading-[1.58] text-ink-secondary">
        A 10.5-hour thermal lag across the laterite shell pairs with a deep hardwood verandah and courtyard basin for passive daytime relief.
      </figcaption>
    </figure>
  );
};

/**
 * Architectural orthographic cross-section #2:
 * Board-formed concrete gallery with interactive morning-to-afternoon skylight wash.
 */
export const ConcreteSkylightSectionSvg: React.FC = () => {
  const [hour, setHour] = useState<SunHour>('1130');
  const beam = SUN_BEAM_STATES[hour];

  return (
    <figure className="m-0">
      <div className="border border-hairline bg-paper-mount p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 mb-3.5 border-b border-hairline">
          <div className="min-w-0">
            <span className="folio-label text-laterite font-medium">
              Fig. 02 · Scale 1:50 · {beam.angleLabel}
            </span>
            <p className="mt-1 text-sm font-medium leading-[1.48] text-ink-primary">
              {beam.takeaway}
            </p>
          </div>
          <SegmentedTabs
            value={hour}
            options={SUN_HOUR_OPTIONS}
            onChange={setHour}
            ariaLabel="Select skylight sun angle by hour"
            className="shrink-0 self-start sm:self-center"
          />
        </div>

        <svg
          viewBox="0 0 640 270"
          className="w-full h-auto block"
          role="img"
          aria-label="Structural cross-section of a 320 mm board-formed concrete gallery with a 680 mm roof skylight slot casting angled daylight onto dark basalt paving"
        >
          {/* Active sunlight wash polygon */}
          <polygon points={beam.polygon} fill="rgba(140, 58, 35, 0.09)" />
          <line
            x1={beam.leftRay[0]}
            y1={beam.leftRay[1]}
            x2={beam.leftRay[2]}
            y2={beam.leftRay[3]}
            stroke="#8C3A23"
            strokeWidth="1.25"
            strokeDasharray="5 4"
          />
          <line
            x1={beam.rightRay[0]}
            y1={beam.rightRay[1]}
            x2={beam.rightRay[2]}
            y2={beam.rightRay[3]}
            stroke="#8C3A23"
            strokeWidth="1.25"
            strokeDasharray="5 4"
          />

          {/* Roof slab left of skylight */}
          <rect
            x="92"
            y="42"
            width="264"
            height="24"
            fill="#ECE8DF"
            stroke="#181614"
            strokeWidth="1.35"
          />
          {/* Skylight glass & drip curb */}
          <line x1="356" y1="36" x2="420" y2="36" stroke="#8C3A23" strokeWidth="1.6" />
          <line x1="356" y1="36" x2="356" y2="42" stroke="#181614" strokeWidth="1.35" />
          <line x1="420" y1="36" x2="420" y2="42" stroke="#181614" strokeWidth="1.35" />

          {/* Right roof slab continuation */}
          <rect
            x="420"
            y="42"
            width="112"
            height="24"
            fill="#ECE8DF"
            stroke="#181614"
            strokeWidth="1.35"
          />

          {/* Left structural wall (320mm) */}
          <rect
            x="92"
            y="66"
            width="26"
            height="156"
            fill="#ECE8DF"
            stroke="#181614"
            strokeWidth="1.35"
          />

          {/* Right board-formed concrete gallery wall (320mm) */}
          <rect
            x="420"
            y="66"
            width="28"
            height="156"
            fill="#ECE8DF"
            stroke="#181614"
            strokeWidth="1.35"
          />
          <line x1="420" y1="104" x2="448" y2="104" stroke="rgba(24,22,20,0.3)" strokeWidth="1" />
          <line x1="420" y1="142" x2="448" y2="142" stroke="rgba(24,22,20,0.3)" strokeWidth="1" />
          <line x1="420" y1="180" x2="448" y2="180" stroke="rgba(24,22,20,0.3)" strokeWidth="1" />

          {/* Basalt stone floor slab */}
          <rect
            x="64"
            y="222"
            width="496"
            height="14"
            fill="#FAF9F5"
            stroke="#181614"
            strokeWidth="1.35"
          />

          {/* Vertical elevation rule (right) */}
          <line x1="572" y1="42" x2="572" y2="222" stroke="#4A4640" strokeWidth="1" />
          <line x1="566" y1="42" x2="578" y2="42" stroke="#4A4640" strokeWidth="1" />
          <line x1="566" y1="222" x2="578" y2="222" stroke="#4A4640" strokeWidth="1" />

          {/* Skylight aperture width dimension */}
          <line x1="356" y1="22" x2="420" y2="22" stroke="#4A4640" strokeWidth="1" />
          <line x1="356" y1="17" x2="356" y2="27" stroke="#4A4640" strokeWidth="1" />
          <line x1="420" y1="17" x2="420" y2="27" stroke="#4A4640" strokeWidth="1" />

          {/* Annotations */}
          <text x="352" y="14" fill="#4A4640" fontSize="11" fontFamily="IBM Plex Mono, monospace">
            Slot 680 mm
          </text>
          <text x="582" y="46" fill="#4A4640" fontSize="10.5" fontFamily="IBM Plex Mono, monospace">
            +6.40 m
          </text>
          <text x="582" y="226" fill="#4A4640" fontSize="10.5" fontFamily="IBM Plex Mono, monospace">
            ±0.00 m
          </text>
          <text x="456" y="132" fill="#181614" fontSize="10.5" fontFamily="IBM Plex Sans, sans-serif">
            320 mm cast wall
          </text>
          <text x="456" y="148" fill="#4A4640" fontSize="10" fontFamily="IBM Plex Mono, monospace">
            Ties 600 × 1,200
          </text>
          <text x={beam.labelX} y="150" fill="#8C3A23" fontSize="11" fontFamily="IBM Plex Sans, sans-serif">
            {beam.labelText}
          </text>
          <text x="172" y="256" fill="#4A4640" fontSize="11" fontFamily="IBM Plex Mono, monospace">
            Honed dark basalt floor · Glare control
          </text>
        </svg>
      </div>
      <figcaption className="mt-2.5 text-xs leading-[1.58] text-ink-secondary">
        A laminated 680 mm skylight strip runs flush with the bearing wall, turning low winter sunlight into a quiet sundial across the gallery.
      </figcaption>
    </figure>
  );
};

/**
 * Architectural orthographic cross-section #3:
 * Vorarlberg 500 mm rammed-earth wall, 450 mm stone splash plinth, 750 mm roof overhang,
 * and 240 mm recessed dark timber window.
 */
export const RammedEarthSectionSvg: React.FC = () => {
  return (
    <figure className="m-0">
      <div className="border border-hairline bg-paper-mount p-4 sm:p-5">
        <div className="pb-3.5 mb-3.5 border-b border-hairline">
          <span className="folio-label text-laterite font-medium">
            Fig. 03 · Scale 1:50 · Monolithic Wall &amp; Plinth Detail
          </span>
          <p className="mt-1 text-sm font-medium leading-[1.48] text-ink-primary">
            A 750 mm timber overhang and 450 mm cut-stone plinth shield the 500 mm earthen shell through decades of alpine rain.
          </p>
        </div>

        <svg
          viewBox="0 0 640 264"
          className="w-full h-auto block"
          role="img"
          aria-label="Architectural wall section of 500 mm compacted rammed earth above a 450 mm stone splash plinth with 750 mm roof overhang and 240 mm recessed timber window"
        >
          {/* Ground datum */}
          <line x1="24" y1="214" x2="616" y2="214" stroke="#181614" strokeWidth="1.35" />
          <line x1="24" y1="218" x2="616" y2="218" stroke="rgba(24,22,20,0.2)" strokeWidth="1" />

          {/* Overhanging pitched roof (750mm eave protection) */}
          <polyline
            points="154,68 358,28 532,62"
            fill="none"
            stroke="#181614"
            strokeWidth="1.5"
            strokeLinejoin="miter"
          />
          <polyline
            points="160,76 358,38 526,70"
            fill="none"
            stroke="#181614"
            strokeWidth="1.1"
          />

          {/* Rain drip line from roof overhang */}
          <line
            x1="158"
            y1="82"
            x2="158"
            y2="206"
            stroke="#8C3A23"
            strokeWidth="1.2"
            strokeDasharray="4 4"
          />

          {/* Rammed-earth wall upper & lower mass (500mm thick) */}
          <rect
            x="246"
            y="58"
            width="64"
            height="120"
            fill="#ECE8DF"
            stroke="#181614"
            strokeWidth="1.35"
          />
          {/* Stratified 120mm rammed layers */}
          <line x1="246" y1="78" x2="310" y2="78" stroke="rgba(140,58,35,0.34)" strokeWidth="1" />
          <line x1="246" y1="158" x2="310" y2="158" stroke="rgba(140,58,35,0.34)" strokeWidth="1" />

          {/* Recessed dark timber window opening (240mm setback) */}
          <rect
            x="246"
            y="94"
            width="64"
            height="54"
            fill="#FAF9F5"
            stroke="#181614"
            strokeWidth="1.35"
          />
          {/* Timber frame set back inside */}
          <rect
            x="278"
            y="94"
            width="14"
            height="54"
            fill="rgba(24, 22, 20, 0.12)"
            stroke="#181614"
            strokeWidth="1.3"
          />
          <line x1="285" y1="94" x2="285" y2="148" stroke="#8C3A23" strokeWidth="1.35" />

          {/* Stone splash plinth (450mm high) */}
          <rect
            x="242"
            y="178"
            width="72"
            height="36"
            fill="rgba(24, 22, 20, 0.08)"
            stroke="#181614"
            strokeWidth="1.4"
          />
          <line x1="266" y1="178" x2="266" y2="214" stroke="rgba(24,22,20,0.3)" strokeWidth="1" />
          <line x1="290" y1="178" x2="290" y2="214" stroke="rgba(24,22,20,0.3)" strokeWidth="1" />
          <line x1="242" y1="196" x2="314" y2="196" stroke="rgba(24,22,20,0.3)" strokeWidth="1" />

          {/* Interior floor & thermal warmth band */}
          <line x1="314" y1="200" x2="520" y2="200" stroke="#181614" strokeWidth="1.25" />
          <rect
            x="332"
            y="108"
            width="172"
            height="72"
            fill="rgba(140, 58, 35, 0.065)"
            stroke="rgba(140, 58, 35, 0.28)"
            strokeWidth="1"
            strokeDasharray="4 4"
          />

          {/* Dimension rules */}
          <line x1="158" y1="54" x2="246" y2="54" stroke="#4A4640" strokeWidth="1" />
          <line x1="158" y1="49" x2="158" y2="59" stroke="#4A4640" strokeWidth="1" />
          <line x1="246" y1="49" x2="246" y2="59" stroke="#4A4640" strokeWidth="1" />

          <line x1="246" y1="234" x2="310" y2="234" stroke="#4A4640" strokeWidth="1" />
          <line x1="246" y1="229" x2="246" y2="239" stroke="#4A4640" strokeWidth="1" />
          <line x1="310" y1="229" x2="310" y2="239" stroke="#4A4640" strokeWidth="1" />

          {/* Annotations */}
          <text x="150" y="42" fill="#4A4640" fontSize="11" fontFamily="IBM Plex Mono, monospace">
            Eave 750 mm
          </text>
          <text x="28" y="138" fill="#8C3A23" fontSize="11" fontFamily="IBM Plex Sans, sans-serif">
            Rain shed clear of wall
          </text>
          <text x="28" y="198" fill="#4A4640" fontSize="11" fontFamily="IBM Plex Mono, monospace">
            Stone plinth 450 mm
          </text>
          <text x="234" y="254" fill="#4A4640" fontSize="11" fontFamily="IBM Plex Mono, monospace">
            500 mm earth
          </text>
          <text x="348" y="136" fill="#181614" fontSize="11" fontFamily="IBM Plex Sans, sans-serif">
            Stable indoor calm
          </text>
          <text x="348" y="154" fill="#8C3A23" fontSize="11" fontFamily="IBM Plex Mono, monospace">
            7.4°C swing damped
          </text>
          <text x="348" y="170" fill="#4A4640" fontSize="11" fontFamily="IBM Plex Sans, sans-serif">
            240 mm deep reveal
          </text>
        </svg>
      </div>
      <figcaption className="mt-2.5 text-xs leading-[1.58] text-ink-secondary">
        Unstabilized 120 mm compacted lifts regulate vapor naturally: warm through 5°C nights and dry across wet shoulder seasons.
      </figcaption>
    </figure>
  );
};
