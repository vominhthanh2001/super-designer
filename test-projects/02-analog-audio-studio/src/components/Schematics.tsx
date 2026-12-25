import macroTubesImg from '../assets/macro-tubes.jpg';

/**
 * Crisp technical SVG schematic for TX-600 Balanced Permalloy Transformer
 * Stroke weight 1.4, square caps, miter joins — harmonized with dark charcoal + tube amber.
 */
export function TransformerSchematicSvg() {
  return (
    <svg
      viewBox="0 0 600 400"
      fill="none"
      role="img"
      aria-label="Sơ đồ kỹ thuật mạch cân bằng biến áp TX-600"
      className="w-full h-full bg-[#101216]"
    >
      {/* Calibrated background drafting grid */}
      <g stroke="rgba(255,255,255,0.05)" strokeWidth="1">
        {[60, 120, 180, 240, 300, 360, 420, 480, 540].map((x) => (
          <line key={`vx-${x}`} x1={x} y1="24" x2={x} y2="376" />
        ))}
        {[80, 140, 200, 260, 320].map((y) => (
          <line key={`hy-${y}`} x1="24" y1={y} x2="576" y2={y} />
        ))}
      </g>

      {/* Outer chassis frame */}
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
        height="220"
        stroke="#97A0AE"
        strokeWidth="1.4"
        strokeDasharray="6 4"
        strokeLinejoin="miter"
      />
      <rect
        x="188"
        y="88"
        width="224"
        height="196"
        stroke="rgba(255,255,255,0.22)"
        strokeWidth="1.4"
        strokeLinejoin="miter"
      />

      {/* Balanced input traces (warm amber primary signal) */}
      <g stroke="#E59542" strokeWidth="1.6" strokeLinecap="square" strokeLinejoin="miter">
        <line x1="64" y1="138" x2="236" y2="138" />
        <line x1="64" y1="234" x2="236" y2="234" />
        {/* Primary winding loops */}
        <path d="M236 138 C254 138 254 162 236 162 C254 162 254 186 236 186 C254 186 254 210 236 210 C254 210 254 234 236 234" />
      </g>

      {/* Permalloy 80% Ni dual lamination core bars */}
      <g stroke="#F3F4F6" strokeWidth="1.6" strokeLinecap="square">
        <line x1="292" y1="112" x2="292" y2="260" />
        <line x1="308" y1="112" x2="308" y2="260" />
      </g>

      {/* Secondary winding & balanced output traces */}
      <g stroke="#F3F4F6" strokeWidth="1.5" strokeLinecap="square" strokeLinejoin="miter">
        <path d="M364 138 C346 138 346 162 364 162 C346 162 346 186 364 186 C346 186 346 210 364 210 C346 210 346 234 364 234" />
        <line x1="364" y1="138" x2="536" y2="138" />
        <line x1="364" y1="234" x2="536" y2="234" />
      </g>

      {/* Center tap star ground */}
      <g stroke="#97A0AE" strokeWidth="1.4" strokeLinecap="square">
        <line x1="358" y1="186" x2="462" y2="186" />
        <line x1="462" y1="186" x2="462" y2="322" />
        <line x1="448" y1="322" x2="476" y2="322" />
        <line x1="454" y1="330" x2="470" y2="330" />
        <line x1="459" y1="338" x2="465" y2="338" />
      </g>

      {/* Terminal nodes */}
      <circle cx="64" cy="138" r="4" fill="#101216" stroke="#E59542" strokeWidth="1.5" />
      <circle cx="64" cy="234" r="4" fill="#101216" stroke="#E59542" strokeWidth="1.5" />
      <circle cx="536" cy="138" r="4" fill="#101216" stroke="#F3F4F6" strokeWidth="1.5" />
      <circle cx="536" cy="234" r="4" fill="#101216" stroke="#F3F4F6" strokeWidth="1.5" />
      <circle cx="300" cy="186" r="3" fill="#D9822B" />

      {/* Crisp engineering annotations */}
      <g fill="#B7BDC8" fontFamily="'JetBrains Mono', monospace" fontSize="11">
        <text x="48" y="122" fill="#E59542">XLR IN (+)</text>
        <text x="48" y="256" fill="#E59542">XLR IN (−)</text>
        <text x="464" y="122" fill="#F3F4F6">BAL OUT (+)</text>
        <text x="464" y="256" fill="#F3F4F6">BAL OUT (−)</text>
        <text x="206" y="64" fill="#97A0AE">MU-METAL SHIELD · 1:1 PERMALLOY</text>
        <text x="48" y="352" fill="#97A0AE">Z = 600Ω : 600Ω</text>
        <text x="228" y="352" fill="#97A0AE">THD+N 0.032% @ 20Hz</text>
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
      aria-label="Mặt cắt âm học buồng tiêu âm gỗ tuyết tùng R-02"
      className="w-full h-full bg-[#101216]"
    >
      {/* Subtle architectural coordinate grid */}
      <g stroke="rgba(255,255,255,0.05)" strokeWidth="1">
        {[75, 150, 225, 300, 375, 450, 525].map((x) => (
          <line key={`rx-${x}`} x1={x} y1="24" x2={x} y2="376" />
        ))}
        {[80, 140, 200, 260, 320].map((y) => (
          <line key={`ry-${y}`} x1="24" y1={y} x2="576" y2={y} />
        ))}
      </g>

      {/* Outer acoustic shell with chamfered corner bass traps */}
      <polygon
        points="116,44 484,44 548,108 548,332 484,356 116,356 52,332 52,108"
        stroke="#F3F4F6"
        strokeWidth="1.5"
        strokeLinejoin="miter"
      />

      {/* Corner low-frequency membrane traps */}
      <polygon points="52,108 116,44 116,108" fill="rgba(217,130,43,0.12)" stroke="#97A0AE" strokeWidth="1.3" />
      <polygon points="548,108 484,44 484,108" fill="rgba(217,130,43,0.12)" stroke="#97A0AE" strokeWidth="1.3" />

      {/* Rear QRD-7 red cedar wooden slat diffuser wall */}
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

      {/* Left & right reference studio monitors */}
      <g stroke="#F3F4F6" strokeWidth="1.5" fill="#171A20">
        <rect x="164" y="92" width="38" height="28" transform="rotate(30 183 106)" />
        <rect x="398" y="92" width="38" height="28" transform="rotate(-30 417 106)" />
      </g>

      {/* Equilateral 2.45m listening triangle & acoustic wavefront arcs */}
      <g stroke="#E59542" strokeWidth="1.4" strokeDasharray="5 4" strokeLinecap="square">
        <line x1="188" y1="112" x2="300" y2="262" />
        <line x1="412" y1="112" x2="300" y2="262" />
        <line x1="188" y1="112" x2="412" y2="112" stroke="rgba(255,255,255,0.28)" />
      </g>

      {/* Mastering console outline & listening sweet spot */}
      <rect x="228" y="206" width="144" height="32" fill="#171A20" stroke="#B7BDC8" strokeWidth="1.4" />
      <circle cx="300" cy="262" r="14" stroke="#E59542" strokeWidth="1.4" />
      <circle cx="300" cy="262" r="3.5" fill="#D9822B" />

      {/* Wavefront calibration rings */}
      <path d="M242 262 A58 58 0 0 1 358 262" stroke="rgba(255,255,255,0.16)" strokeWidth="1.2" />
      <path d="M268 262 A32 32 0 0 1 332 262" stroke="rgba(217,130,43,0.45)" strokeWidth="1.2" />

      {/* Technical labels */}
      <g fontFamily="'JetBrains Mono', monospace" fontSize="11">
        <text x="242" y="98" fill="#B7BDC8">2.45 m TAM GIÁC ĐỀU</text>
        <text x="68" y="216" fill="#97A0AE">RT60 0.24s</text>
        <text x="454" y="216" fill="#97A0AE">NC-14</text>
        <text x="218" y="316" fill="#E59542">QRD-7 GỖ TUYẾT TÙNG ĐỎ</text>
      </g>
    </svg>
  );
}

/**
 * Calibrated visual stages for the continuous scroll-coupled Signal Chain Stage.
 */
export function SignalStageOnePlate() {
  return (
    <div className="relative w-full h-full bg-[#0E1014]">
      <img
        src={macroTubesImg}
        alt="Tầng tiền khuếch đại đèn Lớp A VA-300B"
        className="w-full h-full object-cover object-center opacity-85"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-tr from-[#090A0C]/90 via-[#090A0C]/35 to-transparent"
      />
      {/* Crisp HUD curve overlay showing Class-A triode linearity */}
      <svg
        viewBox="0 0 600 400"
        fill="none"
        aria-hidden="true"
        className="absolute inset-0 w-full h-full"
      >
        <rect x="28" y="28" width="196" height="92" fill="rgba(9,10,12,0.82)" stroke="rgba(255,255,255,0.14)" strokeWidth="1.2" />
        <path
          d="M44 102 C82 98 118 76 156 54 C178 42 198 40 208 39"
          stroke="#E59542"
          strokeWidth="1.8"
          strokeLinecap="square"
        />
        <line x1="44" y1="102" x2="208" y2="102" stroke="rgba(255,255,255,0.22)" strokeWidth="1" />
        <text x="44" y="48" fill="#B7BDC8" fontFamily="'JetBrains Mono', monospace" fontSize="10">
          300B ANODE BIAS · +14 dBu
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
      aria-label="Tầng 02: Mạch cân chỉnh EQ thụ động cuộn cảm lõi permalloy"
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

      {/* Stepped attenuator rings (60Hz / 1.2kHz / 12kHz) */}
      {[
        { cx: 140, label: '60 Hz', val: '+1.5 dB', deg: -35 },
        { cx: 300, label: '1.2 kHz', val: '+0.5 dB', deg: 12 },
        { cx: 460, label: '12 kHz', val: '+2.0 dB', deg: 42 },
      ].map((dial) => (
        <g key={dial.label}>
          <circle cx={dial.cx} cy="168" r="54" fill="#171A20" stroke="rgba(255,255,255,0.16)" strokeWidth="1.4" />
          <circle cx={dial.cx} cy="168" r="42" stroke="rgba(255,255,255,0.08)" strokeWidth="1.2" strokeDasharray="3 5" />
          <line
            x1={dial.cx}
            y1="168"
            x2={dial.cx + Math.sin((dial.deg * Math.PI) / 180) * 34}
            y2={168 - Math.cos((dial.deg * Math.PI) / 180) * 34}
            stroke="#E59542"
            strokeWidth="2"
            strokeLinecap="square"
          />
          <circle cx={dial.cx} cy="168" r="4" fill="#D9822B" />
          <text
            x={dial.cx}
            y="244"
            textAnchor="middle"
            fill="#F3F4F6"
            fontFamily="'JetBrains Mono', monospace"
            fontSize="12"
          >
            {dial.label}
          </text>
          <text
            x={dial.cx}
            y="262"
            textAnchor="middle"
            fill="#E59542"
            fontFamily="'JetBrains Mono', monospace"
            fontSize="11"
          >
            {dial.val}
          </text>
        </g>
      ))}

      {/* Passive RLC phase stability curve at bottom */}
      <line x1="60" y1="322" x2="540" y2="322" stroke="rgba(255,255,255,0.18)" strokeWidth="1" />
      <path
        d="M60 314 C140 296 220 318 300 316 C380 314 450 294 540 292"
        stroke="#E59542"
        strokeWidth="1.8"
        strokeLinecap="square"
      />
      <text x="60" y="64" fill="#97A0AE" fontFamily="'JetBrains Mono', monospace" fontSize="11">
        EQ-P2 THỤ ĐỘNG · LỆCH PHA &lt; 2.8° TOÀN DẢI
      </text>
      <text x="60" y="352" fill="#B7BDC8" fontFamily="'JetBrains Mono', monospace" fontSize="11">
        CUỘN CẢM LÕI PERMALLOY · BƯỚC GẠT 0.5 dB
      </text>
    </svg>
  );
}

export function SignalStageThreePlate() {
  return (
    <svg
      viewBox="0 0 600 400"
      fill="none"
      role="img"
      aria-label="Tầng 03: Chuyển đổi DAC và đầu băng từ 1/4 inch 15 ips"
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

      {/* Dual 10.5" NAB aluminum tape reels */}
      {[184, 416].map((cx) => (
        <g key={`reel-${cx}`}>
          <circle cx={cx} cy="154" r="76" fill="#171A20" stroke="#B7BDC8" strokeWidth="1.5" />
          <circle cx={cx} cy="154" r="56" stroke="rgba(255,255,255,0.14)" strokeWidth="1.2" />
          <circle cx={cx} cy="154" r="18" stroke="#E59542" strokeWidth="1.5" />
          <line x1={cx} y1="90" x2={cx} y2="128" stroke="#97A0AE" strokeWidth="1.4" />
          <line x1={cx - 52} y1="184" x2={cx - 22} y2="168" stroke="#97A0AE" strokeWidth="1.4" />
          <line x1={cx + 52} y1="184" x2={cx + 22} y2="168" stroke="#97A0AE" strokeWidth="1.4" />
        </g>
      ))}

      {/* Precision 1/4" magnetic tape path across roller guides & headblock */}
      <path
        d="M112 178 L156 276 L246 296 L354 296 L444 276 L488 178"
        stroke="#E59542"
        strokeWidth="2"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      <circle cx="156" cy="276" r="7" fill="#171A20" stroke="#F3F4F6" strokeWidth="1.4" />
      <circle cx="444" cy="276" r="7" fill="#171A20" stroke="#F3F4F6" strokeWidth="1.4" />

      {/* Precision headblock assembly */}
      <rect x="242" y="274" width="116" height="44" fill="#171A20" stroke="#F3F4F6" strokeWidth="1.5" />
      <line x1="280" y1="274" x2="280" y2="318" stroke="rgba(255,255,255,0.22)" strokeWidth="1.2" />
      <line x1="320" y1="274" x2="320" y2="318" stroke="rgba(255,255,255,0.22)" strokeWidth="1.2" />
      <circle cx="300" cy="296" r="3" fill="#D9822B" />

      <text x="52" y="54" fill="#97A0AE" fontFamily="'JetBrains Mono', monospace" fontSize="11">
        BĂNG TỪ 1/4" · 15 IPS NAB · CLOCK 96.000 kHz
      </text>
      <text x="194" y="352" fill="#B7BDC8" fontFamily="'JetBrains Mono', monospace" fontSize="11">
        CHUẨN XUẤT: VINYL 180G · HI-RES · DDP
      </text>
    </svg>
  );
}
