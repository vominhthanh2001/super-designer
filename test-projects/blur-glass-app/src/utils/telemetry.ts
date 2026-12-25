export interface EffectsSnapshot {
  visibleBlurs: number;
  heavyBlurs: number;
  scrollingBlurs: number;
  willChangeCount: number;
  blendCount: number;
  fixedBgCount: number;
  dropShadowFilterCount: number;
  runningAnimations: number;
  infiniteAnimations: number;
  blurDetails: Array<{ label: string; radiusPx: number }>;
}

export interface BenchmarkResult extends EffectsSnapshot {
  avgFps: number;
  p95FrameMs: number;
  maxFrameMs: number;
  droppedOver20ms: number;
  longOver50ms: number;
}

export function inspectEffects(): EffectsSnapshot {
  const els = Array.from(document.querySelectorAll<HTMLElement>('*'));
  let visibleBlurs = 0;
  let heavyBlurs = 0;
  let scrollingBlurs = 0;
  let willChangeCount = 0;
  let blendCount = 0;
  let fixedBgCount = 0;
  let dropShadowFilterCount = 0;
  const blurDetails: Array<{ label: string; radiusPx: number }> = [];

  for (const el of els) {
    const s = getComputedStyle(el);
    if (s.display === 'none' || s.visibility === 'hidden' || s.opacity === '0') continue;
    const bf =
      s.backdropFilter ||
      (s as CSSStyleDeclaration & { webkitBackdropFilter?: string }).webkitBackdropFilter ||
      'none';
    const f = s.filter || 'none';
    if (bf !== 'none' && bf !== '') {
      visibleBlurs++;
      const px = parseFloat((bf.match(/blur\(([0-9.]+)px\)/) || [])[1] || '0');
      if (px > 12) heavyBlurs++;
      if (/auto|scroll/.test(`${s.overflowY} ${s.overflowX}`) || el.tagName === 'TR' || el.tagName === 'THEAD') {
        scrollingBlurs++;
      }
      const label = el.dataset.opticalName || el.tagName.toLowerCase();
      blurDetails.push({ label, radiusPx: px });
    }
    if (/blur\(([0-9.]+)px\)/.test(f)) {
      const px = parseFloat((f.match(/blur\(([0-9.]+)px\)/) || [])[1] || '0');
      if (px >= 20) heavyBlurs++;
    }
    if (/drop-shadow/.test(f)) dropShadowFilterCount++;
    if (s.willChange && s.willChange !== 'auto') willChangeCount++;
    if (s.mixBlendMode && s.mixBlendMode !== 'normal') blendCount++;
    if (s.backgroundAttachment === 'fixed') fixedBgCount++;
  }

  const activeAnims = document.getAnimations
    ? document.getAnimations().filter((a) => a.playState === 'running')
    : [];
  const infiniteAnims = activeAnims.filter(
    (a) => a.effect?.getComputedTiming?.().iterations === Infinity
  );

  return {
    visibleBlurs,
    heavyBlurs,
    scrollingBlurs,
    willChangeCount,
    blendCount,
    fixedBgCount,
    dropShadowFilterCount,
    runningAnimations: activeAnims.length,
    infiniteAnimations: infiniteAnims.length,
    blurDetails,
  };
}

export async function runFpsBenchmark(durationMs = 2000): Promise<BenchmarkResult> {
  const frames: number[] = [];
  let last = performance.now();
  const start = last;

  await new Promise<void>((resolve) => {
    function tick(now: number) {
      frames.push(now - last);
      last = now;
      if (now - start < durationMs) {
        requestAnimationFrame(tick);
      } else {
        resolve();
      }
    }
    requestAnimationFrame(tick);
  });

  const usable = frames.length > 1 ? frames.slice(1) : frames;
  const sorted = [...usable].sort((a, b) => a - b);
  const avgMs = usable.reduce((a, b) => a + b, 0) / Math.max(1, usable.length);
  const p95Ms = sorted[Math.floor(sorted.length * 0.95)] || 0;
  const maxMs = sorted[sorted.length - 1] || 0;

  return {
    avgFps: Number((1000 / Math.max(1, avgMs)).toFixed(1)),
    p95FrameMs: Number(p95Ms.toFixed(1)),
    maxFrameMs: Number(maxMs.toFixed(1)),
    droppedOver20ms: usable.filter((d) => d > 20).length,
    longOver50ms: usable.filter((d) => d > 50).length,
    ...inspectEffects(),
  };
}
