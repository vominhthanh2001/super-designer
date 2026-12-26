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

interface SunBeamState {
  takeaway: string;
  angleLabel: string;
  angleShort: string;
  skewDeg: number;
  floorWashX: number;
  labelTx: number;
  labelText: string;
  luxReadout: string;
  thermalDelta: string;
  curveX: number;
  curveLuxY: number;
  curveTempY: number;
}

const SUN_BEAM_STATES: Record<SunHour, SunBeamState> = {
  '0930': {
    takeaway:
      '09:30 morning: A low 24° shaft grazes the full length of the pine-formed concrete wall.',
    angleLabel: 'Solar angle 24° · Soft raking wall wash',
    angleShort: '24° Low East',
    skewDeg: -47.1,
    floorWashX: 162,
    labelTx: 112,
    labelText: '09:30 beam (24°)',
    luxReadout: '410 lx',
    thermalDelta: '+0.4°C',
    curveX: 170,
    curveLuxY: 36,
    curveTempY: 48,
  },
  '1130': {
    takeaway:
      '11:30 midday: The 28° winter solstice band settles cleanly across the honed basalt floor.',
    angleLabel: 'Solar angle 28° · Zero glare at eye level',
    angleShort: '28° Solstice',
    skewDeg: -35.4,
    floorWashX: 228,
    labelTx: 148,
    labelText: 'Solstice beam (28°)',
    luxReadout: '680 lx',
    thermalDelta: '+0.9°C',
    curveX: 324,
    curveLuxY: 18,
    curveTempY: 34,
  },
  '1400': {
    takeaway:
      '14:00 afternoon: Daylight gathers tightly along the structural wall base in quiet repose.',
    angleLabel: 'Solar angle 34° · Late-day tonal shift',
    angleShort: '34° High South',
    skewDeg: -16.7,
    floorWashX: 302,
    labelTx: 204,
    labelText: '14:00 beam (34°)',
    luxReadout: '520 lx',
    thermalDelta: '+0.6°C',
    curveX: 482,
    curveLuxY: 28,
    curveTempY: 41,
  },
};

const THERMAL_CURVE_POINTS: Record<
  ThermalCycle,
  {
    cursorX: number;
    extY: number;
    intY: number;
    timeLabel: string;
    extTemp: string;
    intTemp: string;
    deltaLabel: string;
  }
> = {
  day: {
    cursorX: 286,
    extY: 16,
    intY: 36,
    timeLabel: '13:00 Peak Sun',
    extTemp: '34.2°C outside',
    intTemp: '31.0°C inside',
    deltaLabel: '-3.2°C passive relief',
  },
  night: {
    cursorX: 526,
    extY: 46,
    intY: 38,
    timeLabel: '02:00 Night Purge',
    extTemp: '24.6°C breeze',
    intTemp: '25.8°C purge',
    deltaLabel: '10.5 hr lag flushed',
  },
};

/**
 * Architectural orthographic cross-section #1:
 * Laterite wall + slatted timber verandah + reflection pool with Day/Night thermal lag curve.
 */
export const CourtyardThermalSectionSvg: React.FC = () => {
  const [cycle, setCycle] = useState<ThermalCycle>('day');
  const isDay = cycle === 'day';
  const thermalDatum = THERMAL_CURVE_POINTS[cycle];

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

          {/* Laterite stone wall base + GPU opacity thermal charge overlay */}
          <rect
            x="56"
            y="84"
            width="42"
            height="120"
            fill="#ECE8DF"
            stroke="#181614"
            strokeWidth="1.35"
          />
          <rect
            x="56"
            y="84"
            width="42"
            height="120"
            fill="rgba(140, 58, 35, 0.16)"
            className="solar-curve-glide"
            style={{ opacity: isDay ? 1 : 0 }}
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

          {/* Day vs Night airflow / heat paths (GPU opacity transition) */}
          <g className="solar-curve-glide" style={{ opacity: isDay ? 1 : 0 }}>
            <line x1="18" y1="98" x2="48" y2="114" stroke="#8C3A23" strokeWidth="1.35" strokeDasharray="3 3" />
            <line x1="18" y1="126" x2="48" y2="142" stroke="#8C3A23" strokeWidth="1.35" strokeDasharray="3 3" />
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

          <g className="solar-curve-glide" style={{ opacity: isDay ? 0 : 1 }}>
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

        {/* GPU-tracked 24h Exterior vs. Interior Thermal Lag Curve */}
        <div className="mt-3.5 border-t border-hairline pt-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2 text-[11px] tabular-mono">
            <span className="text-ink-muted uppercase tracking-[0.06em]">
              Diurnal Thermal Lag Curve · {thermalDatum.timeLabel}
            </span>
            <span className="text-laterite font-medium">
              {thermalDatum.extTemp} → {thermalDatum.intTemp} ({thermalDatum.deltaLabel})
            </span>
          </div>
          <svg
            viewBox="0 0 640 60"
            className="mt-1.5 w-full h-auto block"
            aria-hidden="true"
          >
            <line x1="24" y1="48" x2="616" y2="48" stroke="rgba(24,22,20,0.14)" strokeWidth="1" />
            {/* Exterior solar swing curve (dashed) */}
            <path
              d="M 24 44 C 120 42, 200 16, 286 16 C 378 16, 444 46, 526 46 C 566 46, 594 45, 616 44"
              fill="none"
              stroke="rgba(74, 70, 64, 0.55)"
              strokeWidth="1.25"
              strokeDasharray="4 3"
            />
            {/* Damped interior curve (solid laterite) */}
            <path
              d="M 24 39 C 130 40, 210 38, 286 36 C 362 34, 446 31, 526 38 C 564 41, 592 40, 616 39"
              fill="none"
              stroke="#8C3A23"
              strokeWidth="1.6"
            />
            {/* GPU-gliding vertical phase hairline */}
            <g
              className="solar-curve-glide"
              style={{ transform: `translate3d(${thermalDatum.cursorX}px, 0, 0)` }}
            >
              <line x1="0" y1="6" x2="0" y2="48" stroke="#8C3A23" strokeWidth="1" strokeDasharray="2 2" />
            </g>
            {/* Exterior & Interior GPU-gliding markers */}
            <g
              className="solar-curve-glide"
              style={{ transform: `translate3d(${thermalDatum.cursorX}px, ${thermalDatum.extY}px, 0)` }}
            >
              <circle cx="0" cy="0" r="3.5" fill="#FAF9F5" stroke="#4A4640" strokeWidth="1.4" />
            </g>
            <g
              className="solar-curve-glide"
              style={{ transform: `translate3d(${thermalDatum.cursorX}px, ${thermalDatum.intY}px, 0)` }}
            >
              <circle cx="0" cy="0" r="4" fill="#8C3A23" />
            </g>
            <text x="24" y="58" fill="#5A554E" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
              06:00
            </text>
            <text x="270" y="58" fill="#5A554E" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
              13:00
            </text>
            <text x="510" y="58" fill="#5A554E" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
              02:00
            </text>
          </svg>
        </div>
      </div>
      <figcaption className="mt-2.5 text-xs leading-[1.58] text-ink-secondary">
        A 10.5-hour thermal lag across the laterite shell pairs with a deep hardwood verandah and courtyard basin for passive daytime relief.
      </figcaption>
    </figure>
  );
};

/**
 * Architectural orthographic cross-section #2:
 * Board-formed concrete gallery with GPU-gliding morning-to-afternoon skylight sundial
 * and synced daylight/thermal curve readout (prefers-reduced-motion guarded).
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
          <defs>
            <clipPath id="gallery-interior-clip">
              <rect x="118" y="42" width="302" height="180" />
            </clipPath>
          </defs>

          {/* GPU-gliding skylight beam pivoted smoothly via skewX anchored at the 680mm slot */}
          <g clipPath="url(#gallery-interior-clip)">
            <g
              className="solar-beam-glide"
              style={{
                transformOrigin: '388px 42px',
                transform: `skewX(${beam.skewDeg}deg)`,
              }}
            >
              <rect x="356" y="42" width="64" height="180" fill="rgba(140, 58, 35, 0.11)" />
              <line
                x1="356"
                y1="42"
                x2="356"
                y2="222"
                stroke="#8C3A23"
                strokeWidth="1.25"
                strokeDasharray="5 4"
              />
              <line
                x1="420"
                y1="42"
                x2="420"
                y2="222"
                stroke="#8C3A23"
                strokeWidth="1.25"
                strokeDasharray="5 4"
              />
            </g>
          </g>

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
          {/* GPU-gliding thermal absorption band across the honed basalt floor */}
          <g
            className="solar-beam-glide"
            style={{ transform: `translate3d(${beam.floorWashX}px, 222px, 0)` }}
          >
            <rect x="0" y="0" width="64" height="4" fill="#8C3A23" />
          </g>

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
          <g
            className="solar-curve-glide"
            style={{ transform: `translate3d(${beam.labelTx}px, 150px, 0)` }}
          >
            <text x="0" y="0" fill="#8C3A23" fontSize="11" fontFamily="IBM Plex Sans, sans-serif">
              {beam.labelText}
            </text>
          </g>
          <text x="172" y="256" fill="#4A4640" fontSize="11" fontFamily="IBM Plex Mono, monospace">
            Honed dark basalt floor · Glare control
          </text>
        </svg>

        {/* Synced GPU Solar Luminance & Basalt Thermal Curve Strip */}
        <div className="mt-3.5 border-t border-hairline pt-3">
          <div className="grid grid-cols-3 gap-2 border-b border-hairline pb-2.5 text-xs">
            <div>
              <span className="block folio-label text-ink-muted">Solar Arc</span>
              <span className="mt-0.5 block tabular-mono font-medium text-ink-primary">
                {beam.angleShort}
              </span>
            </div>
            <div>
              <span className="block folio-label text-ink-muted">Wall Luminance</span>
              <span className="mt-0.5 block tabular-mono font-medium text-laterite">
                {beam.luxReadout}
              </span>
            </div>
            <div className="text-right">
              <span className="block folio-label text-ink-muted">Basalt Slab ΔT</span>
              <span className="mt-0.5 block tabular-mono font-medium text-ink-primary">
                {beam.thermalDelta}
              </span>
            </div>
          </div>

          <svg
            viewBox="0 0 640 68"
            className="mt-2 w-full h-auto block"
            aria-hidden="true"
          >
            {/* Baseline */}
            <line x1="24" y1="54" x2="616" y2="54" stroke="rgba(24,22,20,0.14)" strokeWidth="1" />
            {/* Interior luminance bell curve (solid laterite) */}
            <path
              d="M 48 50 C 110 46, 138 40, 170 36 C 228 28, 274 18, 324 18 C 382 18, 428 22, 482 28 C 534 34, 570 44, 604 50"
              fill="none"
              stroke="#8C3A23"
              strokeWidth="1.6"
            />
            {/* Basalt floor thermal absorption curve (dashed muted ink) */}
            <path
              d="M 48 52 C 110 51, 140 50, 170 48 C 230 44, 276 34, 324 34 C 382 34, 434 38, 482 41 C 534 45, 570 49, 604 51"
              fill="none"
              stroke="rgba(74, 70, 64, 0.58)"
              strokeWidth="1.25"
              strokeDasharray="4 3"
            />
            {/* GPU-gliding vertical time cursor */}
            <g
              className="solar-curve-glide"
              style={{ transform: `translate3d(${beam.curveX}px, 0, 0)` }}
            >
              <line x1="0" y1="8" x2="0" y2="54" stroke="#8C3A23" strokeWidth="1" strokeDasharray="2 2" />
            </g>
            {/* GPU-gliding luminance dot */}
            <g
              className="solar-curve-glide"
              style={{ transform: `translate3d(${beam.curveX}px, ${beam.curveLuxY}px, 0)` }}
            >
              <circle cx="0" cy="0" r="6" fill="rgba(140, 58, 35, 0.16)" />
              <circle cx="0" cy="0" r="3.5" fill="#8C3A23" />
            </g>
            {/* GPU-gliding basalt thermal dot */}
            <g
              className="solar-curve-glide"
              style={{ transform: `translate3d(${beam.curveX}px, ${beam.curveTempY}px, 0)` }}
            >
              <circle cx="0" cy="0" r="3" fill="#FAF9F5" stroke="#4A4640" strokeWidth="1.4" />
            </g>

            {/* Fixed time ticks */}
            <text
              x="156"
              y="66"
              fill={hour === '0930' ? '#8C3A23' : '#5A554E'}
              fontSize="9.5"
              fontWeight={hour === '0930' ? '600' : '400'}
              fontFamily="IBM Plex Mono, monospace"
            >
              09:30
            </text>
            <text
              x="309"
              y="66"
              fill={hour === '1130' ? '#8C3A23' : '#5A554E'}
              fontSize="9.5"
              fontWeight={hour === '1130' ? '600' : '400'}
              fontFamily="IBM Plex Mono, monospace"
            >
              11:30
            </text>
            <text
              x="468"
              y="66"
              fill={hour === '1400' ? '#8C3A23' : '#5A554E'}
              fontSize="9.5"
              fontWeight={hour === '1400' ? '600' : '400'}
              fontFamily="IBM Plex Mono, monospace"
            >
              14:00
            </text>
          </svg>
        </div>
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
