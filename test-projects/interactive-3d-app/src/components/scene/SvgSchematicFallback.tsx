import { CameraPresetId, MaterialOption } from '../../data/vortexConfig';

export interface SvgSchematicFallbackProps {
  material: MaterialOption;
  explodePct: number;
  wireframe: boolean;
  presetId: CameraPresetId;
  reason?: string;
}

export function SvgSchematicFallback({
  material,
  explodePct,
  wireframe,
  presetId,
  reason,
}: SvgSchematicFallbackProps) {
  const spread = (explodePct / 100) * 110;
  const stroke = wireframe ? '#10B981' : '#95A1AE';
  const fillBody = wireframe ? 'rgba(16,185,129,0.08)' : material.swatch;
  const fillDark = wireframe ? 'rgba(16,185,129,0.05)' : '#1C2228';
  const highlight = (id: CameraPresetId) => (presetId === id ? '#10B981' : stroke);

  return (
    <div className="flex h-full w-full flex-col items-center justify-center bg-studio-base px-4 pb-24 pt-16 sm:pb-16">
      <div className="w-full max-w-[780px] rounded-card border border-studio-border bg-studio-panel p-4 sm:p-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-studio-border pb-3">
          <div>
            <p className="font-mono text-xs uppercase tracking-wider text-accent">
              Chế độ sơ đồ kỹ thuật SVG
            </p>
            <p className="mt-0.5 text-xs text-ink-muted">
              {reason || 'WebGL không khả dụng — hiển thị mặt cắt trực giao 2D.'}
            </p>
          </div>
          <span className="font-mono text-xs text-ink-secondary tabular-nums">
            TÁCH LỚP {explodePct}%
          </span>
        </div>

        <svg
          viewBox="0 0 820 300"
          role="img"
          aria-label="Sơ đồ mặt cắt kỹ thuật camera VORTEX M-04"
          className="h-auto w-full"
        >
          {/* Reference grid lines */}
          <line x1="20" y1="150" x2="800" y2="150" stroke="#272E36" strokeWidth="1" strokeDasharray="6 6" />
          <line x1="410" y1="24" x2="410" y2="276" stroke="#272E36" strokeWidth="1" strokeDasharray="4 8" />

          {/* Battery & I/O Module */}
          <g style={{ transform: `translateX(${-spread}px)` }} className="transition-transform duration-200 ease-enter">
            <rect
              x="164"
              y="88"
              width="66"
              height="124"
              rx="6"
              fill={fillDark}
              stroke={highlight('io')}
              strokeWidth="2"
            />
            <rect x="132" y="102" width="32" height="96" rx="4" fill={fillBody} stroke={highlight('io')} strokeWidth="1.5" />
            <circle cx="148" cy="126" r="5" fill="none" stroke="#C6A358" strokeWidth="1.5" />
            <circle cx="148" cy="150" r="5" fill="none" stroke="#C6A358" strokeWidth="1.5" />
            <rect x="178" y="102" width="38" height="4" rx="2" fill="#10B981" />
            <text x="180" y="242" textAnchor="middle" fill="#B8C2CC" fontSize="11" fontFamily="JetBrains Mono, monospace">
              PIN &amp; I/O
            </text>
          </g>

          {/* Copper Vapor-Chamber Heatsink */}
          <g style={{ transform: `translateX(${-spread * 0.5}px)` }} className="transition-transform duration-200 ease-enter">
            <rect
              x="252"
              y="92"
              width="46"
              height="116"
              rx="4"
              fill={wireframe ? 'rgba(16,185,129,0.06)' : '#6E442A'}
              stroke={wireframe ? '#10B981' : '#BC7B4F'}
              strokeWidth="2"
            />
            {[106, 122, 138, 154, 170, 186].map((y) => (
              <line key={y} x1="258" y1={y} x2="292" y2={y} stroke={wireframe ? '#10B981' : '#DDA172'} strokeWidth="2" />
            ))}
            <text x="275" y="242" textAnchor="middle" fill="#B8C2CC" fontSize="11" fontFamily="JetBrains Mono, monospace">
              TẢN NHIỆT
            </text>
          </g>

          {/* CNC Unibody Chassis & Sensor */}
          <g>
            <rect x="330" y="54" width="150" height="22" rx="4" fill={fillDark} stroke={stroke} strokeWidth="1.5" />
            <rect x="318" y="76" width="174" height="148" rx="10" fill={fillBody} stroke={highlight('overview')} strokeWidth="2" />
            {/* Side OLED */}
            <rect x="348" y="106" width="90" height="44" rx="4" fill="#0A0D10" stroke="#272E36" strokeWidth="1.5" />
            <text x="393" y="132" textAnchor="middle" fill="#10B981" fontSize="11" fontFamily="JetBrains Mono, monospace">
              8K · 60fps
            </text>
            {/* 65mm Sensor cutaway indicator */}
            <rect x="466" y="116" width="14" height="68" rx="2" fill="#0D2F2A" stroke="#10B981" strokeWidth="1.5" />
            <rect x="352" y="224" width="106" height="12" rx="2" fill={fillDark} stroke={stroke} strokeWidth="1.5" />
            <text x="405" y="264" textAnchor="middle" fill="#F2F4F7" fontSize="11" fontFamily="JetBrains Mono, monospace">
              THÂN CNC · 65mm
            </text>
          </g>

          {/* Titanium PL/RF Mount */}
          <g style={{ transform: `translateX(${spread * 0.45}px)` }} className="transition-transform duration-200 ease-enter">
            <rect
              x="512"
              y="104"
              width="28"
              height="92"
              rx="4"
              fill={wireframe ? 'rgba(16,185,129,0.08)' : '#7D8793'}
              stroke={highlight('sensor')}
              strokeWidth="2"
            />
            <rect x="522" y="92" width="10" height="14" rx="2" fill="#10B981" />
            <text x="526" y="242" textAnchor="middle" fill="#B8C2CC" fontSize="11" fontFamily="JetBrains Mono, monospace">
              NGÀM TI
            </text>
          </g>

          {/* Prime 50mm T1.5 Lens */}
          <g style={{ transform: `translateX(${spread}px)` }} className="transition-transform duration-200 ease-enter">
            <rect
              x="560"
              y="98"
              width="86"
              height="104"
              rx="6"
              fill={fillDark}
              stroke={highlight('lens')}
              strokeWidth="2"
            />
            <polygon
              points="646,98 686,84 686,216 646,202"
              fill={wireframe ? 'rgba(16,185,129,0.06)' : '#121519'}
              stroke={highlight('lens')}
              strokeWidth="2"
            />
            <line x1="588" y1="98" x2="588" y2="202" stroke={stroke} strokeWidth="3" strokeDasharray="4 3" />
            <line x1="618" y1="98" x2="618" y2="202" stroke={stroke} strokeWidth="3" strokeDasharray="4 3" />
            <line x1="674" y1="92" x2="674" y2="208" stroke="#10B981" strokeWidth="2.5" />
            <text x="622" y="242" textAnchor="middle" fill="#B8C2CC" fontSize="11" fontFamily="JetBrains Mono, monospace">
              50mm T1.5
            </text>
          </g>
        </svg>
      </div>
    </div>
  );
}
