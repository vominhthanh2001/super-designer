import macroTubesImg from '../assets/macro-tubes.jpg';

/**
 * Crisp technical SVG schematic for TX-600 Balanced Permalloy Transformer.
 * Stroke weight 1.4, square caps, miter joins — calibrated for dark charcoal + tube amber.
 */
export function TransformerSchematicSvg() {
  return (
    <svg
      viewBox="0 0 600 400"
      fill="none"
      role="img"
      aria-label="TX-600 balanced permalloy transformer technical schematic"
      className="w-full h-full bg-[#101216]"
    >
      <g stroke="rgba(255,255,255,0.05)" strokeWidth="1">
        {[60, 120, 180, 240, 300, 360, 420, 480, 540].map((x) => (
          <line key={`vx-${x}`} x1={x} y1="24" x2={x} y2="376" />
        ))}
        {[80, 140, 200, 260, 320].map((y) => (
          <line key={`hy-${y}`} x1="24" y1={y} x2="576" y2={y} />
        ))}
      </g>

      <rect
        x="24"
        y="24"
        width="552"
        height="352"
        stroke="rgba(255,255,255,0.14)"
        strokeWidth="1.4"
        strokeLinejoin="miter"
      />

      {/* Mu-metal double shield chamber */}
      <rect
        x="176"
        y="76"
        width="248"
        height="214"
        stroke="#97A0AE"
        strokeWidth="1.4"
        strokeDasharray="6 4"
        strokeLinejoin="miter"
      />
      <rect
        x="188"
        y="88"
        width="224"
        height="190"
        stroke="rgba(255,255,255,0.22)"
        strokeWidth="1.4"
        strokeLinejoin="miter"
      />

      {/* Balanced input traces */}
      <g stroke="#E59542" strokeWidth="1.6" strokeLinecap="square" strokeLinejoin="miter">
        <line x1="64" y1="136" x2="236" y2="136" />
        <line x1="64" y1="232" x2="236" y2="232" />
        <path d="M236 136 C254 136 254 160 236 160 C254 160 254 184 236 184 C254 184 254 208 236 208 C254 208 254 232 236 232" />
      </g>

      {/* Permalloy 80% Ni dual lamination core bars */}
      <g stroke="#F3F4F6" strokeWidth="1.6" strokeLinecap="square">
        <line x1="292" y1="110" x2="292" y2="256" />
        <line x1="308" y1="110" x2="308" y2="256" />
      </g>

      {/* Secondary winding & balanced output traces */}
      <g stroke="#F3F4F6" strokeWidth="1.5" strokeLinecap="square" strokeLinejoin="miter">
        <path d="M364 136 C346 136 346 160 364 160 C346 160 346 184 364 184 C346 184 346 208 364 208 C346 208 346 232 364 232" />
        <line x1="364" y1="136" x2="536" y2="136" />
        <line x1="364" y1="232" x2="536" y2="232" />
      </g>

      {/* Center tap star ground */}
      <g stroke="#97A0AE" strokeWidth="1.4" strokeLinecap="square">
        <line x1="358" y1="184" x2="462" y2="184" />
        <line x1="462" y1="184" x2="462" y2="314" />
        <line x1="448" y1="314" x2="476" y2="314" />
        <line x1="454" y1="322" x2="470" y2="322" />
        <line x1="459" y1="330" x2="465" y2="330" />
      </g>

      <circle cx="64" cy="136" r="4" fill="#101216" stroke="#E59542" strokeWidth="1.5" />
      <circle cx="64" cy="232" r="4" fill="#101216" stroke="#E59542" strokeWidth="1.5" />
      <circle cx="536" cy="136" r="4" fill="#101216" stroke="#F3F4F6" strokeWidth="1.5" />
      <circle cx="536" cy="232" r="4" fill="#101216" stroke="#F3F4F6" strokeWidth="1.5" />
      <circle cx="300" cy="184" r="3" fill="#D9822B" />

      <g fill="#B7BDC8" fontFamily="'JetBrains Mono', monospace" fontSize="11">
        <text x="48" y="120" fill="#E59542">XLR IN (+)</text>
        <text x="48" y="254" fill="#E59542">XLR IN (−)</text>
        <text x="464" y="120" fill="#F3F4F6">BAL OUT (+)</text>
        <text x="464" y="254" fill="#F3F4F6">BAL OUT (−)</text>
        <text x="206" y="64" fill="#97A0AE">MU-METAL SHIELD · 1:1 PERMALLOY</text>
        <text x="48" y="346" fill="#97A0AE">Z = 600Ω : 600Ω</text>
        <text x="228" y="346" fill="#97A0AE">THD+N 0.032% @ 20Hz</text>
      </g>
    </svg>
  );
}

/**
 * Architectural acoustic floorplan schematic for Room R-02 (Red Cedar QRD Diffuser & Monitoring Triangle)
 */
export function AcousticRoomSchematicSvg() {
  return (
    <svg
      viewBox="0 0 600 400"
      fill="none"
      role="img"
      aria-label="Room R-02 red cedar acoustic monitoring floor plan"
      className="w-full h-full bg-[#101216]"
    >
      <g stroke="rgba(255,255,255,0.05)" strokeWidth="1">
        {[75, 150, 225, 300, 375, 450, 525].map((x) => (
          <line key={`rx-${x}`} x1={x} y1="24" x2={x} y2="376" />
        ))}
        {[80, 140, 200, 260, 320].map((y) => (
          <line key={`ry-${y}`} x1="24" y1={y} x2="576" y2={y} />
        ))}
      </g>

      <polygon
        points="116,44 484,44 548,108 548,332 484,356 116,356 52,332 52,108"
        stroke="#F3F4F6"
        strokeWidth="1.5"
        strokeLinejoin="miter"
      />

      <polygon points="52,108 116,44 116,108" fill="rgba(217,130,43,0.12)" stroke="#97A0AE" strokeWidth="1.3" />
      <polygon points="548,108 484,44 484,108" fill="rgba(217,130,43,0.12)" stroke="#97A0AE" strokeWidth="1.3" />

      <g stroke="#E59542" strokeWidth="1.4" strokeLinejoin="miter">
        {[156, 176, 196, 216, 236, 256, 276, 296, 316, 336, 356, 376, 396, 416, 436].map((x, idx) => {
          const depth = [18, 10, 26, 14, 22, 8, 28, 12, 28, 8, 22, 14, 26, 10, 18][idx];
          return (
            <rect
              key={`slat-${x}`}
              x={x}
              y={356 - depth}
              width="12"
              height={depth}
              fill="rgba(217,130,43,0.16)"
            />
          );
        })}
      </g>

      <g stroke="#F3F4F6" strokeWidth="1.5" fill="#171A20">
        <rect x="164" y="92" width="38" height="28" transform="rotate(30 183 106)" />
        <rect x="398" y="92" width="38" height="28" transform="rotate(-30 417 106)" />
      </g>

      <g stroke="#E59542" strokeWidth="1.4" strokeDasharray="5 4" strokeLinecap="square">
        <line x1="188" y1="112" x2="300" y2="262" />
        <line x1="412" y1="112" x2="300" y2="262" />
        <line x1="188" y1="112" x2="412" y2="112" stroke="rgba(255,255,255,0.28)" />
      </g>

      <rect x="228" y="206" width="144" height="32" fill="#171A20" stroke="#B7BDC8" strokeWidth="1.4" />
      <circle cx="300" cy="262" r="14" stroke="#E59542" strokeWidth="1.4" />
      <circle cx="300" cy="262" r="3.5" fill="#D9822B" />

      <path d="M242 262 A58 58 0 0 1 358 262" stroke="rgba(255,255,255,0.16)" strokeWidth="1.2" />
      <path d="M268 262 A32 32 0 0 1 332 262" stroke="rgba(217,130,43,0.45)" strokeWidth="1.2" />

      <g fontFamily="'JetBrains Mono', monospace" fontSize="11">
        <text x="236" y="98" fill="#B7BDC8">2.45 m EQUILATERAL</text>
        <text x="68" y="216" fill="#97A0AE">RT60 0.24s</text>
        <text x="454" y="216" fill="#97A0AE">NC-14</text>
        <text x="206" y="316" fill="#E59542">QRD-7 RED CEDAR DIFFUSER</text>
      </g>
    </svg>
  );
}

/**
 * Calibrated visual stages for the continuous scroll-coupled Signal Chain Stage.
 * Note: Bottom 90px of viewBox (y > 310) is intentionally kept uncluttered for the
 * floating foreground telemetry plate so diagram labels never collide with overlaid text.
 */
export function SignalStageOnePlate() {
  return (
    <div className="relative w-full h-full bg-[#0E1014]">
      <img
        src={macroTubesImg}
        alt="KM-300B Class-A vacuum-tube preamplifier stage"
        className="w-full h-full object-cover object-center opacity-85"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#090A0C]/92 via-[#090A0C]/28 to-transparent"
      />
      <svg
        viewBox="0 0 600 400"
        fill="none"
        aria-hidden="true"
        className="absolute inset-0 w-full h-full"
      >
        <rect x="28" y="28" width="236" height="92" fill="rgba(9,10,12,0.84)" stroke="rgba(255,255,255,0.14)" strokeWidth="1.2" />
        <path
          d="M44 102 C88 98 130 76 174 54 C198 42 222 40 246 39"
          stroke="#E59542"
          strokeWidth="1.8"
          strokeLinecap="square"
        />
        <line x1="44" y1="102" x2="246" y2="102" stroke="rgba(255,255,255,0.22)" strokeWidth="1" />
        <text x="44" y="48" fill="#B7BDC8" fontFamily="'JetBrains Mono', monospace" fontSize="11">
          300B CLASS-A · +14.0 dBu
        </text>
      </svg>
    </div>
  );
}

export function SignalStageTwoPlate() {
  return (
    <svg
      viewBox="0 0 600 400"
      fill="none"
      role="img"
      aria-label="Stage 02: Permalloy-core passive inductor EQ circuit"
      className="w-full h-full bg-[#101216]"
    >
      <g stroke="rgba(255,255,255,0.05)" strokeWidth="1">
        {[60, 120, 180, 240, 300, 360, 420, 480, 540].map((x) => (
          <line key={`eqx-${x}`} x1={x} y1="20" x2={x} y2="380" />
        ))}
        {[80, 140, 200, 260, 320].map((y) => (
          <line key={`eqy-${y}`} x1="20" y1={y} x2="580" y2={y} />
        ))}
      </g>

      <text x="52" y="48" fill="#B7BDC8" fontFamily="'JetBrains Mono', monospace" fontSize="11">
        EQ-P2 PASSIVE · PERMALLOY CORE · PHASE &lt; 2.8°
      </text>

      {/* Stepped attenuator dials lifted cleanly into upper-mid safe zone */}
      {[
        { cx: 140, label: '60 Hz · Low', val: '+1.5 dB', deg: -35 },
        { cx: 300, label: '1.2 kHz · Vocal', val: '+0.5 dB', deg: 12 },
        { cx: 460, label: '12 kHz · Air', val: '+2.0 dB', deg: 42 },
      ].map((dial) => (
        <g key={dial.label}>
          <circle cx={dial.cx} cy="144" r="50" fill="#171A20" stroke="rgba(255,255,255,0.16)" strokeWidth="1.4" />
          <circle cx={dial.cx} cy="144" r="39" stroke="rgba(255,255,255,0.08)" strokeWidth="1.2" strokeDasharray="3 5" />
          <line
            x1={dial.cx}
            y1="144"
            x2={dial.cx + Math.sin((dial.deg * Math.PI) / 180) * 32}
            y2={144 - Math.cos((dial.deg * Math.PI) / 180) * 32}
            stroke="#E59542"
            strokeWidth="2"
            strokeLinecap="square"
          />
          <circle cx={dial.cx} cy="144" r="4" fill="#D9822B" />
          <text
            x={dial.cx}
            y="214"
            textAnchor="middle"
            fill="#F3F4F6"
            fontFamily="'JetBrains Mono', monospace"
            fontSize="11"
          >
            {dial.label}
          </text>
          <text
            x={dial.cx}
            y="232"
            textAnchor="middle"
            fill="#E59542"
            fontFamily="'JetBrains Mono', monospace"
            fontSize="11"
          >
            {dial.val}
          </text>
        </g>
      ))}

      {/* Passive RLC phase stability curve kept cleanly above y=296 */}
      <line x1="60" y1="286" x2="540" y2="286" stroke="rgba(255,255,255,0.18)" strokeWidth="1" />
      <path
        d="M60 278 C140 262 220 282 300 280 C380 278 450 260 540 258"
        stroke="#E59542"
        strokeWidth="1.8"
        strokeLinecap="square"
      />
    </svg>
  );
}

export function SignalStageThreePlate() {
  return (
    <svg
      viewBox="0 0 600 400"
      fill="none"
      role="img"
      aria-label="Stage 03: High-resolution conversion and 1/4 inch 15 ips master tape deck"
      className="w-full h-full bg-[#101216]"
    >
      <g stroke="rgba(255,255,255,0.05)" strokeWidth="1">
        {[60, 120, 180, 240, 300, 360, 420, 480, 540].map((x) => (
          <line key={`tpx-${x}`} x1={x} y1="20" x2={x} y2="380" />
        ))}
        {[80, 140, 200, 260, 320].map((y) => (
          <line key={`tpy-${y}`} x1="20" y1={y} x2="580" y2={y} />
        ))}
      </g>

      <text x="52" y="46" fill="#B7BDC8" fontFamily="'JetBrains Mono', monospace" fontSize="11">
        1/4&quot; TAPE · 15 IPS NAB · CLOCK 96.000 kHz
      </text>

      {/* Dual 10.5" NAB aluminum tape reels */}
      {[184, 416].map((cx) => (
        <g key={`reel-${cx}`}>
          <circle cx={cx} cy="138" r="68" fill="#171A20" stroke="#B7BDC8" strokeWidth="1.5" />
          <circle cx={cx} cy="138" r="50" stroke="rgba(255,255,255,0.14)" strokeWidth="1.2" />
          <circle cx={cx} cy="138" r="16" stroke="#E59542" strokeWidth="1.5" />
          <line x1={cx} y1="80" x2={cx} y2="114" stroke="#97A0AE" strokeWidth="1.4" />
          <line x1={cx - 46} y1="164" x2={cx - 20} y2="150" stroke="#97A0AE" strokeWidth="1.4" />
          <line x1={cx + 46} y1="164" x2={cx + 20} y2="150" stroke="#97A0AE" strokeWidth="1.4" />
        </g>
      ))}

      {/* Precision 1/4" magnetic tape path cleanly above y=295 */}
      <path
        d="M120 162 L158 248 L246 266 L354 266 L442 248 L480 162"
        stroke="#E59542"
        strokeWidth="2"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      <circle cx="158" cy="248" r="6.5" fill="#171A20" stroke="#F3F4F6" strokeWidth="1.4" />
      <circle cx="442" cy="248" r="6.5" fill="#171A20" stroke="#F3F4F6" strokeWidth="1.4" />

      <rect x="242" y="246" width="116" height="40" fill="#171A20" stroke="#F3F4F6" strokeWidth="1.5" />
      <line x1="280" y1="246" x2="280" y2="286" stroke="rgba(255,255,255,0.22)" strokeWidth="1.2" />
      <line x1="320" y1="246" x2="320" y2="286" stroke="rgba(255,255,255,0.22)" strokeWidth="1.2" />
      <circle cx="300" cy="266" r="3" fill="#D9822B" />
    </svg>
  );
}
