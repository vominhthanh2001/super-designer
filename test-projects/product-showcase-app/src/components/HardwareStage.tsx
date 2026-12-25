import { useState } from 'react';
import {
  FinishOption,
  STAGE_CALLOUTS,
  StageView,
} from '../data/kineta';
import { SegmentedTabs } from './ui/SegmentedTabs';
import { Collapsible } from './ui/Collapsible';
import { CopyableValue } from './ui/CopyableValue';
import { cn } from './ui/cn';

interface HardwareStageProps {
  finish: FinishOption;
  view: StageView;
  onViewChange: (view: StageView) => void;
}

const VIEW_TABS: Array<{ value: StageView; label: string }> = [
  { value: 'exterior', label: 'Mặt trước' },
  { value: 'cutaway', label: 'Mặt cắt' },
  { value: 'rear', label: 'Mặt sau I/O' },
];

export function HardwareStage({ finish, view, onViewChange }: HardwareStageProps) {
  const [activeCalloutId, setActiveCalloutId] = useState<string>(STAGE_CALLOUTS.exterior[0].id);
  const [wipeCount, setWipeCount] = useState(0);
  const callouts = STAGE_CALLOUTS[view];
  const activeCallout = callouts.find((c) => c.id === activeCalloutId) ?? callouts[0];

  const handleViewChange = (next: StageView) => {
    onViewChange(next);
    setWipeCount((c) => c + 1);
    setActiveCalloutId(STAGE_CALLOUTS[next][0].id);
  };

  const isDarkFinish = finish.id === 'obsidian';
  const inkLine = isDarkFinish ? '#7F847E' : '#4E4C46';
  const faintLine = isDarkFinish ? '#313633' : '#9B988F';
  const recessFill = isDarkFinish ? '#0B0C0C' : '#181A18';
  const labelColor = isDarkFinish ? '#C8C5BC' : '#3F3E39';

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <SegmentedTabs
          options={VIEW_TABS}
          value={view}
          onChange={handleViewChange}
          ariaLabel="Chế độ xem kỹ thuật KINETA A1"
          fullWidth
          className="sm:w-auto"
        />
        <div className="flex items-center justify-between sm:justify-end sm:h-9 gap-2 text-xs font-mono text-ink-secondary tabular-nums">
          <CopyableValue value={finish.code} compact ariaLabel={`Sao chép mã hoàn thiện ${finish.code}`} className="sm:h-9" />
          <span className="h-3.5 w-px bg-line-strong" aria-hidden="true" />
          <span className="leading-[1.4]">TỶ LỆ 1:2.4</span>
        </div>
      </div>

      {/* Main precision CAD stage — framed cleanly above the fold on 1440×900 */}
      <div className="relative overflow-hidden rounded-card border border-line bg-surface">
        {/* Subtle technical drafting grid drawn via lightweight repeating linear-gradient */}
        <div
          className="cad-wipe-stage relative h-[220px] sm:h-[310px] lg:h-[336px] w-full"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(24,24,22,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(24,24,22,0.04) 1px, transparent 1px)',
            backgroundSize: '36px 36px',
          }}
        >
          {/* Corner blueprint registration marks */}
          <div className="pointer-events-none absolute top-3 left-3 sm:top-4 sm:left-4 flex items-center gap-2 font-mono text-[10px] sm:text-[11px] tracking-[0.06em] text-ink-secondary tabular-nums">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-signal" aria-hidden="true" />
            <span>KINETA A1 / {view === 'exterior' ? 'EXTERIOR' : view === 'cutaway' ? 'CUTAWAY' : 'REAR I/O'}</span>
          </div>
          <div className="pointer-events-none absolute top-3 right-3 sm:top-4 sm:right-4 hidden sm:block font-mono text-[11px] tracking-[0.04em] text-ink-secondary tabular-nums">
            TOL ±0.02 MM · AL-6061
          </div>

          {/* #8 Finite scan beam synced strictly to view switch (0 infinite idle loops) */}
          {wipeCount > 0 && (
            <div
              key={`beam-${wipeCount}`}
              aria-hidden="true"
              className="cad-scan-beam pointer-events-none absolute inset-y-0 left-0 z-10 w-[2px] bg-signal/80"
            />
          )}

          <div
            key={`${view}-${wipeCount}`}
            className={cn(
              'absolute inset-0 flex items-center justify-center p-2 sm:p-6',
              wipeCount > 0 && 'cad-wipe-enter',
            )}
          >
            <svg
              key={finish.id}
              viewBox="0 0 880 420"
              role="img"
              aria-label={`Bản vẽ kỹ thuật KINETA A1 góc nhìn ${view === 'exterior' ? 'mặt trước' : view === 'cutaway' ? 'mặt cắt âm học' : 'mặt sau kết nối'}`}
              className="colorway-enter h-full w-full max-w-[820px]"
            >
              {/* Ground baseline & subtle dimension guide */}
              <line x1="76" y1="364" x2="804" y2="364" stroke="#CBC8BD" strokeWidth="1" />
              <line x1="158" y1="378" x2="358" y2="378" stroke="#9B988F" strokeWidth="0.8" />
              <line x1="158" y1="372" x2="158" y2="384" stroke="#9B988F" strokeWidth="0.8" />
              <line x1="358" y1="372" x2="358" y2="384" stroke="#9B988F" strokeWidth="0.8" />
              <text x="258" y="394" textAnchor="middle" fill="#57554E" fontFamily="JetBrains Mono, monospace" fontSize="10">
                190 mm
              </text>
              <line x1="448" y1="378" x2="742" y2="378" stroke="#9B988F" strokeWidth="0.8" />
              <line x1="448" y1="372" x2="448" y2="384" stroke="#9B988F" strokeWidth="0.8" />
              <line x1="742" y1="372" x2="742" y2="384" stroke="#9B988F" strokeWidth="0.8" />
              <text x="595" y="394" textAnchor="middle" fill="#57554E" fontFamily="JetBrains Mono, monospace" fontSize="10">
                286 mm
              </text>

              {view === 'exterior' && (
                <g>
                  {/* Interconnect cable */}
                  <path
                    d="M 358 318 C 398 318, 404 294, 448 294"
                    fill="none"
                    stroke="#262826"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                  <rect x="358" y="313" width="12" height="10" rx="2" fill="#D94E1F" />
                  <rect x="436" y="289" width="12" height="10" rx="2" fill="#262826" />

                  {/* Nearfield Monitor CNC Enclosure */}
                  <rect x="158" y="64" width="200" height="300" rx="16" fill={finish.bodyShade} stroke={finish.bezelStroke} strokeWidth="1.5" />
                  <rect x="164" y="70" width="188" height="288" rx="12" fill={finish.bodyFill} stroke={finish.bodyHighlight} strokeWidth="1" />
                  {/* Inner acoustic baffle */}
                  <rect x="178" y="84" width="160" height="260" rx="8" fill={recessFill} stroke={faintLine} strokeWidth="1" />

                  {/* Isolation feet */}
                  <rect x="176" y="362" width="28" height="4" rx="1" fill="#181816" />
                  <rect x="312" y="362" width="28" height="4" rx="1" fill="#181816" />

                  {/* AMT Ribbon Tweeter */}
                  <rect x="208" y="102" width="100" height="58" rx="4" fill="#202321" stroke="#454A46" strokeWidth="1" />
                  {[0, 1, 2, 3, 4, 5, 6].map((i) => (
                    <line key={i} x1={222 + i * 12} y1="110" x2={222 + i * 12} y2="152" stroke="#5A5F5A" strokeWidth="2.5" />
                  ))}
                  <rect x="249" y="128" width="18" height="6" rx="1" fill="#D94E1F" opacity="0.92" />

                  {/* Precision Woofer 5.25" */}
                  <circle cx="258" cy="252" r="64" fill="#1D201E" stroke="#3F4440" strokeWidth="1.5" />
                  <circle cx="258" cy="252" r="54" fill="#151716" stroke="#323633" strokeWidth="2" />
                  <circle cx="258" cy="252" r="40" fill="none" stroke="#2D312E" strokeWidth="1" strokeDasharray="3 3" />
                  <circle cx="258" cy="252" r="24" fill="#242725" stroke="#474C48" strokeWidth="1" />
                  <circle cx="258" cy="252" r="14" fill="#101110" stroke="#D94E1F" strokeWidth="1" />

                  {/* Hex mounting screws */}
                  {[
                    [204, 198], [312, 198], [204, 306], [312, 306],
                  ].map(([cx, cy], idx) => (
                    <circle key={idx} cx={cx} cy={cy} r="2.6" fill="#4A4E4B" />
                  ))}

                  {/* Power slot LED */}
                  <rect x="196" y="330" width="124" height="5" rx="2.5" fill="#0B0C0C" />
                  <circle cx="196" cy="96" r="2.5" fill="#D94E1F" />

                  {/* Desktop Studio Console */}
                  <rect x="448" y="148" width="294" height="216" rx="12" fill={finish.bodyShade} stroke={finish.bezelStroke} strokeWidth="1.5" />
                  <rect x="454" y="154" width="282" height="204" rx="9" fill={finish.bodyFill} stroke={finish.bodyHighlight} strokeWidth="1" />
                  {/* Console top chamfer engraving */}
                  <text x="476" y="176" fill={labelColor} fontFamily="JetBrains Mono, monospace" fontSize="9.5" letterSpacing="1.2">
                    KINETA · A1 MASTER CONSOLE
                  </text>
                  <circle cx="714" cy="173" r="3.5" fill="#D94E1F" />

                  {/* Left Encoder Dial */}
                  <circle cx="536" cy="250" r="56" fill={finish.bodyShade} stroke={inkLine} strokeWidth="1.2" />
                  <circle cx="536" cy="250" r="46" fill="#141615" stroke="#3B403C" strokeWidth="1" />
                  {/* Tick marks around dial */}
                  {Array.from({ length: 13 }).map((_, idx) => {
                    const angle = (-210 + idx * 20) * (Math.PI / 180);
                    const x1 = 536 + Math.cos(angle) * 51;
                    const y1 = 250 + Math.sin(angle) * 51;
                    const x2 = 536 + Math.cos(angle) * 55;
                    const y2 = 250 + Math.sin(angle) * 55;
                    return <line key={idx} x1={x1} y1={y1} x2={x2} y2={y2} stroke={idx === 8 ? '#D94E1F' : inkLine} strokeWidth={idx === 8 ? '2' : '1'} />;
                  })}
                  {/* Knurled dial marker */}
                  <line x1="536" y1="250" x2="564" y2="226" stroke="#D94E1F" strokeWidth="2.8" strokeLinecap="round" />
                  <circle cx="536" cy="250" r="7" fill="#232624" stroke="#4D524E" strokeWidth="1" />

                  {/* OLED VU Meter Screen */}
                  <rect x="616" y="198" width="102" height="68" rx="4" fill="#111312" stroke="#3B403C" strokeWidth="1" />
                  <text x="626" y="213" fill="#B5B2A8" fontFamily="JetBrains Mono, monospace" fontSize="7.5">
                    REF -14.0 LUFS
                  </text>
                  {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
                    <rect
                      key={i}
                      x={626 + i * 8.2}
                      y={224}
                      width="5.5"
                      height="10"
                      rx="1"
                      fill={i > 7 ? '#D94E1F' : i > 5 ? '#B5B2A8' : '#F4F3EE'}
                      opacity={i > 8 ? 0.35 : 0.92}
                    />
                  ))}
                  {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
                    <rect
                      key={`r-${i}`}
                      x={626 + i * 8.2}
                      y={238}
                      width="5.5"
                      height="10"
                      rx="1"
                      fill={i > 7 ? '#D94E1F' : i > 4 ? '#B5B2A8' : '#F4F3EE'}
                      opacity={i > 7 ? 0.35 : 0.92}
                    />
                  ))}
                  <text x="626" y="259" fill="#B5B2A8" fontFamily="JetBrains Mono, monospace" fontSize="7">
                    32-BIT · 192 kHz
                  </text>

                  {/* 4 Machined Tactile Buttons */}
                  {['MON', 'DIM', 'MONO', 'MUTE'].map((lbl, idx) => (
                    <g key={lbl} transform={`translate(${616 + idx * 26}, 280)`}>
                      <rect
                        width="22"
                        height="26"
                        rx="3"
                        fill={idx === 0 ? '#181A18' : finish.bodyShade}
                        stroke={idx === 0 ? '#D94E1F' : inkLine}
                        strokeWidth="1"
                      />
                      <text
                        x="11"
                        y="16"
                        textAnchor="middle"
                        fill={idx === 0 ? '#F4F3EE' : labelColor}
                        fontFamily="JetBrains Mono, monospace"
                        fontSize="6.5"
                      >
                        {lbl}
                      </text>
                    </g>
                  ))}

                  {/* Headphone 6.35mm Jack */}
                  <circle cx="484" cy="332" r="8" fill="#181A18" stroke={inkLine} strokeWidth="1" />
                  <circle cx="484" cy="332" r="4" fill="#0B0C0C" />
                  <text x="500" y="335" fill={labelColor} fontFamily="JetBrains Mono, monospace" fontSize="7.5">
                    PHONES 6.35
                  </text>
                  <text x="698" y="335" textAnchor="end" fill={labelColor} fontFamily="JetBrains Mono, monospace" fontSize="7.5">
                    BAL OUT A/B
                  </text>
                </g>
              )}

              {view === 'cutaway' && (
                <g>
                  {/* Monitor cross-section shell */}
                  <rect x="158" y="64" width="200" height="300" rx="16" fill="#181A18" stroke="#D94E1F" strokeWidth="1.2" strokeDasharray="5 3" />
                  {/* Inner wall thickness */}
                  <rect x="172" y="78" width="172" height="272" rx="10" fill="#232624" stroke="#5A5F5A" strokeWidth="1" />

                  {/* Basalt wool damping hatch lines */}
                  <g stroke="#3F4440" strokeWidth="1">
                    {Array.from({ length: 14 }).map((_, i) => (
                      <line key={i} x1="178" y1={90 + i * 16} x2="218" y2={106 + i * 16} />
                    ))}
                  </g>
                  <rect x="178" y="86" width="42" height="240" rx="3" fill="none" stroke="#6D726D" strokeWidth="0.9" />

                  {/* Tweeter acoustic horn cross-section */}
                  <path d="M 228 100 L 296 100 L 296 146 L 228 146 Z" fill="#141615" stroke="#8C918C" strokeWidth="1" />
                  <polygon points="296,112 338,94 338,152 296,134" fill="#2C302D" stroke="#B5B2A8" strokeWidth="1" />
                  <rect x="240" y="114" width="16" height="18" fill="#D94E1F" />

                  {/* Woofer magnet motor cutaway */}
                  <path d="M 232 204 L 300 204 L 336 184 L 336 286 L 300 266 L 232 266 Z" fill="#151716" stroke="#B5B2A8" strokeWidth="1.1" />
                  <rect x="234" y="214" width="38" height="42" rx="2" fill="#3B403C" stroke="#8C918C" strokeWidth="1" />
                  <rect x="244" y="220" width="14" height="30" fill="#D94E1F" />

                  {/* CNC Bass-Reflex Port Tunnel */}
                  <path d="M 220 302 L 338 302 L 338 334 L 220 334 Z" fill="#101110" stroke="#D94E1F" strokeWidth="1" />
                  {[0, 1, 2, 3].map((i) => (
                    <path key={i} d={`M ${242 + i * 24} 318 L ${258 + i * 24} 318`} stroke="#B5B2A8" strokeWidth="1" strokeDasharray="3 2" />
                  ))}

                  {/* Console PCB & Dual-Mono Architecture Cutaway */}
                  <rect x="448" y="148" width="294" height="216" rx="12" fill="#181A18" stroke="#D94E1F" strokeWidth="1.2" strokeDasharray="5 3" />
                  {/* Extruded aluminum heatsink fins on right */}
                  {Array.from({ length: 11 }).map((_, i) => (
                    <rect key={i} x={672 + i * 5.2} y="164" width="3" height="184" fill="#4E534F" />
                  ))}
                  {/* Main PCB board */}
                  <rect x="466" y="168" width="194" height="176" rx="4" fill="#13221C" stroke="#4D665B" strokeWidth="1" />
                  {/* Signal traces */}
                  <polyline points="484,210 526,210 546,230 612,230 644,230" fill="none" stroke="#D94E1F" strokeWidth="1.5" />
                  <polyline points="484,242 536,242 558,262 644,262" fill="none" stroke="#B5B2A8" strokeWidth="1" />
                  <polyline points="484,274 520,274 540,294 644,294" fill="none" stroke="#B5B2A8" strokeWidth="1" />

                  {/* Dual Mono DAC Chips */}
                  <rect x="526" y="194" width="38" height="32" rx="2" fill="#1D201E" stroke="#F4F3EE" strokeWidth="1" />
                  <text x="545" y="213" textAnchor="middle" fill="#F4F3EE" fontFamily="JetBrains Mono, monospace" fontSize="6.5">
                    DAC L
                  </text>
                  <rect x="526" y="246" width="38" height="32" rx="2" fill="#1D201E" stroke="#F4F3EE" strokeWidth="1" />
                  <text x="545" y="265" textAnchor="middle" fill="#F4F3EE" fontFamily="JetBrains Mono, monospace" fontSize="6.5">
                    DAC R
                  </text>

                  {/* Film capacitors bank */}
                  {[0, 1, 2, 3].map((i) => (
                    <circle key={i} cx={596} cy={196 + i * 26} r="8" fill="#2A2E2B" stroke="#B5B2A8" strokeWidth="1" />
                  ))}
                  {/* Toroidal isolation transformer */}
                  <circle cx="502" cy="306" r="24" fill="#2E322F" stroke="#D94E1F" strokeWidth="1.2" />
                  <circle cx="502" cy="306" r="9" fill="#13221C" />
                  <text x="595" y="328" textAnchor="middle" fill="#B5B2A8" fontFamily="JetBrains Mono, monospace" fontSize="7.5">
                    SNR 129 dB · DUAL MONO PCB
                  </text>
                </g>
              )}

              {view === 'rear' && (
                <g>
                  {/* Full rear precision I/O chassis plate */}
                  <rect x="148" y="96" width="584" height="248" rx="14" fill={finish.bodyShade} stroke={finish.bezelStroke} strokeWidth="1.5" />
                  <rect x="160" y="108" width="560" height="224" rx="10" fill={recessFill} stroke={faintLine} strokeWidth="1" />

                  <text x="184" y="136" fill="#F4F3EE" fontFamily="JetBrains Mono, monospace" fontSize="10" letterSpacing="1.2">
                    REAR I/O PANEL · MADE IN VIETNAM
                  </text>
                  <text x="696" y="136" textAnchor="end" fill="#B5B2A8" fontFamily="JetBrains Mono, monospace" fontSize="9.5">
                    SN: KNT-A1-VN0482
                  </text>
                  <line x1="184" y1="148" x2="696" y2="148" stroke="#313633" strokeWidth="1" />

                  {/* XLR / TRS Combo Jacks */}
                  {['IN 1 (L)', 'IN 2 (R)', 'MON OUT L', 'MON OUT R'].map((lbl, idx) => (
                    <g key={lbl} transform={`translate(${202 + idx * 66}, 178)`}>
                      <circle cx="24" cy="24" r="24" fill="#232624" stroke="#5A5F5A" strokeWidth="1.2" />
                      <circle cx="24" cy="24" r="14" fill="#111312" stroke="#3A3E3A" strokeWidth="1" />
                      <circle cx="19" cy="19" r="2.2" fill="#B5B2A8" />
                      <circle cx="29" cy="19" r="2.2" fill="#B5B2A8" />
                      <circle cx="24" cy="29" r="2.2" fill="#D94E1F" />
                      <text x="24" y="64" textAnchor="middle" fill="#B5B2A8" fontFamily="JetBrains Mono, monospace" fontSize="7.2">
                        {lbl}
                      </text>
                    </g>
                  ))}

                  {/* Digital I/O Block */}
                  <g transform="translate(480, 174)">
                    <rect x="0" y="0" width="96" height="86" rx="4" fill="#171A18" stroke="#3A3E3A" strokeWidth="1" />
                    <text x="48" y="16" textAnchor="middle" fill="#B5B2A8" fontFamily="JetBrains Mono, monospace" fontSize="7">
                      DIGITAL BUS
                    </text>
                    <rect x="18" y="26" width="24" height="10" rx="5" fill="#0B0C0C" stroke="#D94E1F" strokeWidth="1" />
                    <text x="30" y="48" textAnchor="middle" fill="#F4F3EE" fontFamily="JetBrains Mono, monospace" fontSize="6.5">
                      USB-C
                    </text>
                    <rect x="56" y="24" width="22" height="14" rx="2" fill="#0B0C0C" stroke="#5A5F5A" strokeWidth="1" />
                    <text x="67" y="48" textAnchor="middle" fill="#F4F3EE" fontFamily="JetBrains Mono, monospace" fontSize="6.5">
                      OPT
                    </text>
                    <text x="48" y="72" textAnchor="middle" fill="#B5B2A8" fontFamily="JetBrains Mono, monospace" fontSize="6.5">
                      AES / EBU 384k
                    </text>
                  </g>

                  {/* DIP EQ Switches */}
                  <g transform="translate(596, 174)">
                    <rect x="0" y="0" width="98" height="86" rx="4" fill="#171A18" stroke="#3A3E3A" strokeWidth="1" />
                    <text x="49" y="16" textAnchor="middle" fill="#B5B2A8" fontFamily="JetBrains Mono, monospace" fontSize="7">
                      ROOM EQ DIP
                    </text>
                    {[0, 1, 2, 3].map((i) => (
                      <g key={i} transform={`translate(${14 + i * 20}, 28)`}>
                        <rect width="12" height="28" rx="1.5" fill="#0B0C0C" stroke="#4D524E" strokeWidth="1" />
                        <rect x="2" y={i === 1 ? '4' : '15'} width="8" height="9" rx="1" fill={i === 1 ? '#D94E1F' : '#F4F3EE'} />
                      </g>
                    ))}
                    <text x="49" y="72" textAnchor="middle" fill="#B5B2A8" fontFamily="JetBrains Mono, monospace" fontSize="6.5">
                      0 / -2 / -4 dB
                    </text>
                  </g>

                  {/* IEC Power Socket */}
                  <g transform="translate(604, 276)">
                    <rect width="90" height="40" rx="4" fill="#171A18" stroke="#5A5F5A" strokeWidth="1" />
                    <rect x="16" y="12" width="6" height="16" rx="1" fill="#B5B2A8" />
                    <rect x="42" y="8" width="6" height="14" rx="1" fill="#B5B2A8" />
                    <rect x="68" y="12" width="6" height="16" rx="1" fill="#B5B2A8" />
                  </g>
                  <text x="588" y="294" textAnchor="end" fill="#B5B2A8" fontFamily="JetBrains Mono, monospace" fontSize="7.5">
                    100–240 V AC · 50/60 Hz
                  </text>
                  <text x="588" y="308" textAnchor="end" fill="#B5B2A8" fontFamily="JetBrains Mono, monospace" fontSize="7.5">
                    FUSE T3.15AL · 250V
                  </text>

                  {/* Ventilation CNC Slots */}
                  {Array.from({ length: 14 }).map((_, i) => (
                    <rect key={i} x={198 + i * 18} y="290" width="8" height="22" rx="4" fill="#0B0C0C" stroke="#2D312E" strokeWidth="0.8" />
                  ))}
                </g>
              )}

              {/* Interactive SVG callout pin dots (synchronized with selector strip below) */}
              {callouts.map((c) => {
                const isSelected = c.id === activeCallout.id;
                return (
                  <g
                    key={c.id}
                    className="cursor-pointer"
                    onClick={() => setActiveCalloutId(c.id)}
                  >
                    <circle
                      cx={c.x}
                      cy={c.y}
                      r={isSelected ? 14 : 11}
                      fill={isSelected ? '#C24115' : '#FFFFFF'}
                      stroke={isSelected ? '#181816' : '#C24115'}
                      strokeWidth="1.5"
                    />
                    <text
                      x={c.x}
                      y={c.y + 3.5}
                      textAnchor="middle"
                      fill={isSelected ? '#FFFFFF' : '#181816'}
                      fontFamily="JetBrains Mono, monospace"
                      fontSize="9"
                      fontWeight="600"
                    >
                      {c.index}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Synchronized interactive callout strip (44px touch targets, mobile-safe) */}
        <div className="border-t border-line bg-[#FAF9F6] px-3 py-3 sm:px-5 sm:py-3.5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
            {callouts.map((c) => {
              const selected = c.id === activeCallout.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setActiveCalloutId(c.id)}
                  aria-pressed={selected}
                  className={cn(
                    'min-h-[44px] rounded-[8px] border px-3 py-2 text-left transition-colors duration-150',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal',
                    selected
                      ? 'border-ink bg-surface text-ink'
                      : 'border-transparent bg-transparent text-ink-secondary hover:bg-[#ECEAE4] hover:text-ink',
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className={cn('font-mono text-[11px] font-semibold tabular-nums', selected ? 'text-signal-text' : 'text-ink-secondary')}>
                      {c.index}
                    </span>
                    <span className="font-mono text-[11px] tabular-nums text-ink-secondary truncate">
                      {c.metric}
                    </span>
                  </div>
                  <div className={cn('mt-0.5 text-[13px] font-medium leading-snug', selected ? 'text-ink' : 'text-ink-secondary')}>
                    {c.label}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-2 pt-2 border-t border-line">
            <Collapsible
              title="Ghi chú gia công CNC & hiệu chuẩn buồng âm"
              meta={activeCallout.index + ' · ' + activeCallout.metric}
              indent
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pb-1 text-xs leading-relaxed text-ink-secondary">
                <div>
                  <span className="block font-mono text-[11px] text-ink font-medium">Dung sai phay AL‑6061</span>
                  Khối vỏ dày 8 mm xử lý anodize mờ, triệt cộng hưởng bậc hai dưới −42 dB.
                </div>
                <div>
                  <span className="block font-mono text-[11px] text-ink font-medium">Buồng tiêu âm basalt</span>
                  Tách rời khoang trầm &amp; bo nguồn nhằm giảm nhiễu xuyên kênh xuống dưới −126 dB.
                </div>
                <div>
                  <span className="block font-mono text-[11px] text-ink font-medium">Chứng chỉ xuất xưởng</span>
                  Mỗi cặp được đo anechoic 24 dải trước khi đóng gói kèm biên bản riêng.
                </div>
              </div>
            </Collapsible>
          </div>
        </div>
      </div>
    </div>
  );
}
