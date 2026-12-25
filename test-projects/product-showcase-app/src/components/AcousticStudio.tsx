import { useEffect, useRef, useState } from 'react';
import { Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { BAND_FREQUENCIES, EQ_PRESETS, EqMode } from '../data/kineta';
import { SegmentedTabs } from './ui/SegmentedTabs';
import { SectionHeader, SurfaceCard } from './ui/SurfaceCard';
import { Button } from './ui/Button';
import { PageTransition } from './ui/PageTransition';
import { Collapsible } from './ui/Collapsible';
import { RevealRegion } from './ui/RevealRegion';

const EQ_TABS = EQ_PRESETS.map((p) => ({ value: p.id, label: p.label }));

function gainToScale(db: number): number {
  const clamped = Math.max(-8, Math.min(4, db));
  return (clamped + 10) / 14; // normalized 0.14 .. 1.0
}

export function AcousticStudio() {
  const [mode, setMode] = useState<EqMode>('reference');
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [level, setLevel] = useState(72);

  const barRefs = useRef<Array<HTMLDivElement | null>>([]);
  const meterRef = useRef<HTMLSpanElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const audioRef = useRef<{
    ctx: AudioContext;
    gain: GainNode;
    oscA: OscillatorNode;
    oscB: OscillatorNode;
    filter: BiquadFilterNode;
  } | null>(null);

  const preset = EQ_PRESETS.find((p) => p.id === mode) ?? EQ_PRESETS[0];

  const stopAudio = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (audioRef.current) {
      const { ctx, oscA, oscB } = audioRef.current;
      try {
        oscA.stop();
        oscB.stop();
        ctx.close();
      } catch {
        // Already stopped
      }
      audioRef.current = null;
    }
  };

  // Sync bars strictly to static preset shape when idle (0 running animations)
  useEffect(() => {
    if (!playing) {
      preset.gains.forEach((db, idx) => {
        const el = barRefs.current[idx];
        if (el) el.style.transform = `scaleY(${gainToScale(db).toFixed(3)})`;
      });
      if (meterRef.current) meterRef.current.textContent = preset.targetDb;
    }
  }, [preset, playing]);

  // Apply live audio parameter updates when playing
  useEffect(() => {
    if (!audioRef.current) return;
    const { ctx, gain, filter } = audioRef.current;
    const targetGain = muted ? 0 : (level / 100) * 0.045;
    gain.gain.setTargetAtTime(targetGain, ctx.currentTime, 0.04);
    const freqMap: Record<EqMode, number> = {
      reference: 1150,
      mastering: 2100,
      latenight: 620,
    };
    filter.frequency.setTargetAtTime(freqMap[mode], ctx.currentTime, 0.06);
  }, [mode, muted, level]);

  // Animation loop runs ONLY while playing — stops completely when paused/unmounted
  useEffect(() => {
    if (!playing) {
      stopAudio();
      return;
    }

    const reducedMotion =
      typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    try {
      const AudioCtx =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        const oscA = ctx.createOscillator();
        const oscB = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();
        oscA.type = 'triangle';
        oscB.type = 'sine';
        oscA.frequency.value = 110;
        oscB.frequency.value = 164.81;
        filter.type = 'lowpass';
        filter.frequency.value = mode === 'mastering' ? 2100 : mode === 'latenight' ? 620 : 1150;
        gain.gain.value = muted ? 0 : (level / 100) * 0.045;
        oscA.connect(filter);
        oscB.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        oscA.start();
        oscB.start();
        audioRef.current = { ctx, gain, oscA, oscB, filter };
      }
    } catch {
      // Fallback to silent visual analyzer if Web Audio is restricted
    }

    let lastTextTick = 0;
    const startTs = performance.now();

    const tick = (now: number) => {
      const t = (now - startTs) / 1000;
      const amp = muted ? 0.12 : Math.max(0.2, level / 100);
      let energySum = 0;

      preset.gains.forEach((db, idx) => {
        const base = gainToScale(db);
        const motion = reducedMotion
          ? 0
          : Math.sin(t * 4.2 + idx * 0.58) * 0.16 + Math.cos(t * 7.1 + idx * 0.32) * 0.09;
        const scale = Math.max(0.08, Math.min(1, base + motion * amp));
        const el = barRefs.current[idx];
        if (el) el.style.transform = `scaleY(${scale.toFixed(3)})`;
        energySum += scale;
      });

      if (meterRef.current && now - lastTextTick > 140) {
        const avg = energySum / preset.gains.length;
        const dbValue = -24 + avg * 20;
        meterRef.current.textContent = `${dbValue >= 0 ? '+' : ''}${dbValue.toFixed(1)} dB`;
        lastTextTick = now;
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => stopAudio();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, mode]);

  return (
    <section id="am-hoc" className="bg-obsidian text-ink-on-dark py-12 sm:py-16 scroll-mt-20">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 space-y-8">
        <SectionHeader
          tone="dark"
          index="02 · MÔ PHỎNG ÂM SẮC"
          title="Đường đáp tuyến EQ Studio"
          meta={playing ? 'Đang phát thử' : 'Tạm dừng'}
        />

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <SegmentedTabs
            tone="dark"
            options={EQ_TABS}
            value={mode}
            onChange={setMode}
            ariaLabel="Chế độ cân bằng âm học"
            fullWidth
            className="sm:w-auto"
          />
          <span className="hidden sm:inline font-mono text-xs text-ink-on-dark-muted tabular-nums">
            24 dải · 25 Hz – 20 kHz
          </span>
        </div>

        <RevealRegion direction="from-right">
        <SurfaceCard tone="obsidian" className="bg-obsidian-elev p-5 sm:p-7 space-y-6">
          {/* Readout strip */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-obsidian-line pb-5">
            <PageTransition transitionKey={mode} className="flex flex-wrap items-baseline gap-x-6 gap-y-2">
              <div>
                <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-ink-on-dark-muted">
                  Hồ sơ DSP
                </div>
                <div className="mt-0.5 text-base font-semibold text-ink-on-dark">{preset.tag}</div>
              </div>
              <div>
                <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-ink-on-dark-muted">
                  Mức đo RMS
                </div>
                <span
                  ref={meterRef}
                  className="mt-0.5 block font-mono text-base font-semibold text-ink-on-dark tabular-nums"
                >
                  {preset.targetDb}
                </span>
              </div>
              <div>
                <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-ink-on-dark-muted">
                  Sai số tuyến tính
                </div>
                <div className="mt-0.5 font-mono text-base font-semibold text-ink-on-dark tabular-nums">
                  {preset.ceiling}
                </div>
              </div>
            </PageTransition>

            <div className="flex flex-wrap items-center gap-2.5">
              <Button
                variant={playing ? 'secondary' : 'primary'}
                size="md"
                onClick={() => setPlaying((p) => !p)}
                aria-pressed={playing}
                className={playing ? 'bg-[#F4F3EE] text-obsidian border-transparent hover:bg-white' : ''}
              >
                {playing ? (
                  <>
                    <Pause className="h-4 w-4" aria-hidden="true" />
                    Tạm dừng
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4" aria-hidden="true" />
                    Nghe thử DSP
                  </>
                )}
              </Button>
              <Button
                variant="obsidian"
                size="icon"
                onClick={() => setMuted((m) => !m)}
                aria-label={muted ? 'Bật tiếng mô phỏng' : 'Tắt tiếng mô phỏng'}
                aria-pressed={muted}
              >
                {muted ? <VolumeX className="h-4 w-4" aria-hidden="true" /> : <Volume2 className="h-4 w-4" aria-hidden="true" />}
              </Button>
            </div>
          </div>

          {/* 24-band GPU-transformed spectrum bars */}
          <div className="space-y-2.5">
            <div className="flex items-end justify-between gap-[3px] sm:gap-1.5 h-[168px] sm:h-[210px] border-b border-obsidian-line pb-2 px-1">
              {preset.gains.map((db, idx) => (
                <div
                  key={BAND_FREQUENCIES[idx]}
                  className="relative flex-1 h-full flex items-end justify-center"
                >
                  <div
                    ref={(el) => {
                      barRefs.current[idx] = el;
                    }}
                    className="w-full max-w-[20px] h-full rounded-t-[2px] origin-bottom"
                    style={{
                      transform: `scaleY(${gainToScale(db).toFixed(3)})`,
                      backgroundColor: idx === 16 || idx === 17 || idx === 18 ? '#D94E1F' : db >= 0.8 ? '#F4F3EE' : '#7D827C',
                    }}
                  />
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between font-mono text-[10px] sm:text-[11px] text-ink-on-dark-muted tabular-nums px-1">
              <span>25 Hz</span>
              <span>125 Hz</span>
              <span>500 Hz</span>
              <span>1 kHz</span>
              <span>4 kHz</span>
              <span>10 kHz</span>
              <span>20 kHz</span>
            </div>
          </div>

          {/* Output level fader */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-2 border-t border-obsidian-line">
            <label
              htmlFor="studio-output-level"
              className="font-mono text-xs uppercase tracking-[0.04em] text-ink-on-dark-muted shrink-0"
            >
              Mức âm lượng đầu ra
            </label>
            <input
              id="studio-output-level"
              type="range"
              min={0}
              max={100}
              step={1}
              value={muted ? 0 : level}
              onChange={(e) => {
                setMuted(false);
                setLevel(Number(e.target.value));
              }}
              className="studio-fader w-full sm:flex-1"
            />
            <span className="font-mono text-xs text-ink-on-dark tabular-nums w-12 sm:text-right">
              {muted ? '0%' : `${level}%`}
            </span>
          </div>

          <div className="pt-1 border-t border-obsidian-line">
            <Collapsible tone="dark" title="Chi tiết 3 hồ sơ DSP nội bộ" meta="FIR tuyến tính pha" indent>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pb-1 text-xs leading-relaxed text-ink-on-dark-muted">
                <div>
                  <span className="block font-mono text-[11px] font-medium text-ink-on-dark">Reference · 0.0 dB</span>
                  Đáp tuyến phẳng cho thu âm và cân chỉnh phối khí chuẩn phòng kiểm âm gần.
                </div>
                <div>
                  <span className="block font-mono text-[11px] font-medium text-ink-on-dark">Mastering · +1.4 dB</span>
                  Nhấn nhẹ dải 1–4 kHz để tách lớp vocal, transient trống và đuôi reverb.
                </div>
                <div>
                  <span className="block font-mono text-[11px] font-medium text-ink-on-dark">Late-Night · -9.0 dB</span>
                  Hạ sub-bass và cắt bớt chói trên 6 kHz giữ cân bằng ở âm lượng nhỏ.
                </div>
              </div>
            </Collapsible>
          </div>
        </SurfaceCard>
        </RevealRegion>
      </div>
    </section>
  );
}
