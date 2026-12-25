import { useEffect, useRef, useState } from 'react';
import { SectionHeader } from './ui/SurfaceCard';
import { smoothScrollTo } from './ui/useSmoothScroll';
import { cn } from './ui/cn';

interface Chapter {
  id: string;
  index: string;
  title: string;
  metric: string;
  summary: string;
}

const CHAPTERS: Chapter[] = [
  {
    id: 'cnc',
    index: '01',
    title: 'Vỏ nhôm AL‑6061 phay 8 mm',
    metric: '±0,02 mm CNC',
    summary: 'Khối hợp kim nguyên khối anodize mờ triệt tiêu cộng hưởng bậc hai xuống dưới −42 dB ở dải trung trầm.',
  },
  {
    id: 'port',
    index: '02',
    title: 'Buồng phản xạ trầm tách khoang',
    metric: '39 Hz · 4,2 L',
    summary: 'Ống thông hơi vát bo khí động học nằm tách biệt bo mạch nguồn, giảm nhiễu thổi khí ngay cả ở SPL 110 dB.',
  },
  {
    id: 'dac',
    index: '03',
    title: 'Kiến trúc Dual Mono cân bằng',
    metric: '129 dB SNR',
    summary: 'Hai chip giải mã độc lập trái/phải cùng nguồn xuyến bọc thép giữ độ tách kênh stereo sắc nét suốt dải 20 kHz.',
  },
];

function ChapterVisual({ chapterId }: { chapterId: string }) {
  return (
    <svg
      viewBox="0 0 560 320"
      role="img"
      aria-label={`Sơ đồ kỹ thuật ${CHAPTERS.find((c) => c.id === chapterId)?.title ?? ''}`}
      className="w-full h-full"
    >
      <rect width="560" height="320" fill="#111312" />
      <g stroke="#222623" strokeWidth="1">
        {[40, 80, 120, 160, 200, 240, 280].map((y) => (
          <line key={y} x1="0" y1={y} x2="560" y2={y} />
        ))}
        {[80, 160, 240, 320, 400, 480].map((x) => (
          <line key={x} x1={x} y1="0" x2={x} y2="320" />
        ))}
      </g>

      {chapterId === 'cnc' && (
        <g>
          <rect x="96" y="64" width="368" height="192" rx="18" fill="#1A1D1B" stroke="#F4F3EE" strokeWidth="1.5" />
          <rect x="114" y="82" width="332" height="156" rx="10" fill="#111312" stroke="#D94E1F" strokeWidth="1.2" strokeDasharray="6 4" />
          <line x1="96" y1="274" x2="114" y2="274" stroke="#D94E1F" strokeWidth="2" />
          <text x="124" y="278" fill="#F4F3EE" fontFamily="JetBrains Mono, monospace" fontSize="11">
            THÀNH VỎ DÀY 8,00 MM · AL-6061
          </text>
          <text x="280" y="162" textAnchor="middle" fill="#B5B2A8" fontFamily="JetBrains Mono, monospace" fontSize="12">
            RESONANCE FLOOR &lt; −42 dB
          </text>
          <circle cx="144" cy="112" r="5" fill="#D94E1F" />
          <circle cx="416" cy="112" r="5" fill="#4E534F" />
          <circle cx="144" cy="208" r="5" fill="#4E534F" />
          <circle cx="416" cy="208" r="5" fill="#4E534F" />
        </g>
      )}

      {chapterId === 'port' && (
        <g>
          <rect x="92" y="54" width="376" height="212" rx="14" fill="#1A1D1B" stroke="#6D726D" strokeWidth="1.4" />
          <line x1="290" y1="54" x2="290" y2="266" stroke="#F4F3EE" strokeWidth="1.2" />
          <rect x="124" y="196" width="166" height="44" rx="22" fill="#0B0C0C" stroke="#D94E1F" strokeWidth="1.5" />
          <path d="M 140 218 L 268 218" stroke="#D94E1F" strokeWidth="1.5" strokeDasharray="8 6" />
          <circle cx="188" cy="126" r="44" fill="#111312" stroke="#B5B2A8" strokeWidth="1.4" />
          <circle cx="188" cy="126" r="18" fill="#232624" stroke="#D94E1F" strokeWidth="1.2" />
          <text x="380" y="142" textAnchor="middle" fill="#F4F3EE" fontFamily="JetBrains Mono, monospace" fontSize="12">
            KHOANG NGUỒN
          </text>
          <text x="380" y="162" textAnchor="middle" fill="#B5B2A8" fontFamily="JetBrains Mono, monospace" fontSize="11">
            CÁCH LY −126 dB
          </text>
          <text x="207" y="294" textAnchor="middle" fill="#B5B2A8" fontFamily="JetBrains Mono, monospace" fontSize="11">
            PORT TUNING 39 Hz
          </text>
        </g>
      )}

      {chapterId === 'dac' && (
        <g>
          <rect x="86" y="64" width="388" height="192" rx="12" fill="#13221C" stroke="#4D665B" strokeWidth="1.4" />
          <rect x="136" y="102" width="102" height="54" rx="6" fill="#191C1A" stroke="#F4F3EE" strokeWidth="1.3" />
          <text x="187" y="133" textAnchor="middle" fill="#F4F3EE" fontFamily="JetBrains Mono, monospace" fontSize="12">
            DAC L · 32b
          </text>
          <rect x="136" y="176" width="102" height="54" rx="6" fill="#191C1A" stroke="#F4F3EE" strokeWidth="1.3" />
          <text x="187" y="207" textAnchor="middle" fill="#F4F3EE" fontFamily="JetBrains Mono, monospace" fontSize="12">
            DAC R · 32b
          </text>
          <polyline points="238,129 310,129 332,129 416,129" fill="none" stroke="#D94E1F" strokeWidth="2" />
          <polyline points="238,203 310,203 332,203 416,203" fill="none" stroke="#B5B2A8" strokeWidth="1.5" />
          <circle cx="404" cy="166" r="34" fill="#1A1D1B" stroke="#D94E1F" strokeWidth="1.5" />
          <circle cx="404" cy="166" r="11" fill="#13221C" />
          <text x="280" y="286" textAnchor="middle" fill="#B5B2A8" fontFamily="JetBrains Mono, monospace" fontSize="11">
            DUAL MONO BALANCED · 384 kHz · 129 dB SNR
          </text>
        </g>
      )}
    </svg>
  );
}

/**
 * #8 Continuous Scroll-Coupled Split Storytelling Stage (Desktop >= 1024px).
 * Writes --scroll-p (0..1) and per-chapter --ch-p-1/--ch-p-2 directly to DOM via rAF
 * for continuous machined clip-path shutter wipes + multi-plane depth scale + parallax datum
 * (ZERO React setState per scroll pixel, ZERO idle CPU when scroll stops).
 */
export function AcousticChapters() {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const stepRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [activeIdx, setActiveIdx] = useState(0);
  const activeIdxRef = useRef(0);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let rafId: number | null = null;

    const updateProgress = () => {
      rafId = null;
      const track = trackRef.current;
      const stage = stageRef.current;
      if (!track || !stage) return;

      const rect = track.getBoundingClientRect();
      const span = Math.max(1, rect.height - window.innerHeight * 0.45);
      const raw = (window.innerHeight * 0.35 - rect.top) / span;
      const p = Math.max(0, Math.min(1, raw));

      // Per-chapter continuous local wipe progresses (ch0 always full base, ch1 wipes 0.25..0.55, ch2 wipes 0.62..0.92)
      const ch1 = Math.max(0, Math.min(1, (p - 0.22) / 0.30));
      const ch2 = Math.max(0, Math.min(1, (p - 0.58) / 0.30));
      stage.style.setProperty('--scroll-p', p.toFixed(4));
      stage.style.setProperty('--ch-p-1', ch1.toFixed(4));
      stage.style.setProperty('--ch-p-2', ch2.toFixed(4));

      const nextActive = ch2 > 0.45 ? 2 : ch1 > 0.45 ? 1 : 0;
      if (nextActive !== activeIdxRef.current) {
        activeIdxRef.current = nextActive;
        setActiveIdx(nextActive);
      }
    };

    const onScroll = () => {
      if (rafId === null) rafId = requestAnimationFrame(updateProgress);
    };

    updateProgress();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, []);

  const jumpToChapter = (idx: number) => {
    setActiveIdx(idx);
    activeIdxRef.current = idx;
    const el = stepRefs.current[idx];
    if (el) smoothScrollTo(el);
  };

  const activeChapter = CHAPTERS[activeIdx] ?? CHAPTERS[0];

  return (
    <section className="py-12 sm:py-16 border-t border-line">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 space-y-8">
        <SectionHeader index="01.5 · KỸ NGHỆ" title="Cấu trúc bên trong A1" meta="3 lớp cách ly" />

        {/* Desktop >= 1024px: Continuous Scroll-Coupled Split Storytelling */}
        <div ref={trackRef} className="hidden lg:grid lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-12 py-8">
            {CHAPTERS.map((ch, idx) => {
              const active = idx === activeIdx;
              return (
                <button
                  key={ch.id}
                  ref={(el) => {
                    stepRefs.current[idx] = el;
                  }}
                  type="button"
                  onClick={() => jumpToChapter(idx)}
                  aria-pressed={active}
                  className={cn(
                    'w-full min-h-[210px] text-left pl-5 border-l-2 py-6 transition-opacity duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal',
                    active ? 'border-signal opacity-100' : 'border-line opacity-45 hover:opacity-80',
                  )}
                >
                  <div className="flex items-baseline justify-between gap-2 font-mono text-xs tabular-nums">
                    <span className={active ? 'text-signal-text font-semibold' : 'text-ink-secondary'}>
                      CHƯƠNG {ch.index}
                    </span>
                    <span className="text-ink-secondary">{ch.metric}</span>
                  </div>
                  <h3 className="mt-2.5 text-xl font-semibold leading-snug text-ink">{ch.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-secondary">{ch.summary}</p>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-7 lg:sticky lg:top-[88px] lg:self-start">
            <div
              ref={stageRef}
              className="scrub-stage relative aspect-[16/9.2] w-full overflow-hidden rounded-card border border-obsidian-line bg-obsidian"
            >
              {/* Layer 0: Base AL-6061 schematic with subtle depth scale */}
              <div className="scrub-layer-0 absolute inset-0">
                <ChapterVisual chapterId="cnc" />
              </div>

              {/* Layer 1: Continuous horizontal machined shutter wipe */}
              <div className="scrub-layer-1 absolute inset-0">
                <ChapterVisual chapterId="port" />
              </div>

              {/* Layer 2: Continuous horizontal machined shutter wipe */}
              <div className="scrub-layer-2 absolute inset-0">
                <ChapterVisual chapterId="dac" />
              </div>

              {/* Foreground parallax telemetry datum */}
              <div className="scrub-datum pointer-events-none absolute top-4 left-4 right-4 flex items-center justify-between font-mono text-[11px] tabular-nums text-ink-on-dark-muted">
                <span className="inline-flex items-center gap-2 rounded bg-obsidian/85 px-2.5 py-1 border border-obsidian-line">
                  <span className="h-1.5 w-1.5 rounded-full bg-signal" aria-hidden="true" />
                  <span className="text-ink-on-dark">CHƯƠNG {activeChapter.index}</span>
                </span>
                <span className="rounded bg-obsidian/85 px-2.5 py-1 border border-obsidian-line text-ink-on-dark">
                  {activeChapter.metric}
                </span>
              </div>

              {/* Continuous scroll-coupled GPU hairline progress */}
              <div
                aria-hidden="true"
                className="scrub-progress-bar pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-signal"
              />
            </div>
          </div>
        </div>

        {/* Mobile / Tablet < 1024px: Clean stacked visual + copy pairs */}
        <div className="lg:hidden space-y-6">
          {CHAPTERS.map((ch) => (
            <div key={ch.id} className="scroll-view-reveal rounded-card border border-line bg-surface overflow-hidden">
              <div className="aspect-[16/9] w-full bg-obsidian">
                <ChapterVisual chapterId={ch.id} />
              </div>
              <div className="p-4 space-y-1.5">
                <div className="flex items-baseline justify-between font-mono text-[11px] tabular-nums text-ink-secondary">
                  <span className="text-signal-text font-semibold">CHƯƠNG {ch.index}</span>
                  <span>{ch.metric}</span>
                </div>
                <h3 className="text-base font-semibold text-ink leading-snug">{ch.title}</h3>
                <p className="text-sm text-ink-secondary leading-relaxed">{ch.summary}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
