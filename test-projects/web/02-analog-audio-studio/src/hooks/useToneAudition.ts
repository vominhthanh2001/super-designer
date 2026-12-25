import { useCallback, useEffect, useRef, useState } from 'react';
import type { MasteringFormatId, MasteringModeId } from '../data/studioData';

interface AuditionParams {
  lowDb: number;
  midDb: number;
  highDb: number;
  modeId: MasteringModeId;
  formatId: MasteringFormatId;
}

/**
 * Builds a subtle asymmetric 2nd-harmonic Class-A tube or symmetric tape soft-clip transfer curve.
 */
function makeAnalogCurve(modeId: MasteringModeId): Float32Array<ArrayBuffer> {
  const samples = 1024;
  const curve = new Float32Array(new ArrayBuffer(samples * 4));
  for (let i = 0; i < samples; i++) {
    const x = (i * 2) / samples - 1;
    if (modeId === 'tube-class-a') {
      // Gentle even-order 2nd harmonic warmth (single-ended Class-A triode character)
      curve[i] = Math.tanh(x * 1.45 + 0.14 * x * x) / Math.tanh(1.59);
    } else if (modeId === 'tape-comp') {
      // Soft magnetic tape saturation rounding peaks smoothly
      curve[i] = Math.tanh(x * 2.15) / Math.tanh(2.15);
    } else {
      // Studio neutral linear path
      curve[i] = x;
    }
  }
  return curve;
}

// Warm acoustic/Rhodes voicing progression: Am9 -> Fmaj7 -> Dm9 -> Em7 (Hz)
const CHORDS: number[][] = [
  [110.0, 220.0, 261.63, 329.63, 493.88],
  [87.31, 174.61, 220.0, 261.63, 329.63],
  [73.42, 146.83, 220.0, 261.63, 329.63],
  [82.41, 164.81, 246.94, 293.66, 392.0],
];

/**
 * Optional browser-native Web Audio API acoustic tone preview.
 * Remains completely idle (0 timers, 0 AudioContext nodes) until the visitor clicks play.
 */
export function useToneAudition(params: AuditionParams) {
  const [isPlaying, setIsPlaying] = useState(false);

  const ctxRef = useRef<AudioContext | null>(null);
  const lowFilterRef = useRef<BiquadFilterNode | null>(null);
  const midFilterRef = useRef<BiquadFilterNode | null>(null);
  const highFilterRef = useRef<BiquadFilterNode | null>(null);
  const airFilterRef = useRef<BiquadFilterNode | null>(null);
  const shaperRef = useRef<WaveShaperNode | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const intervalRef = useRef<number | null>(null);
  const stepRef = useRef(0);

  const applyParams = useCallback((p: AuditionParams) => {
    const ctx = ctxRef.current;
    if (!ctx) return;
    const now = ctx.currentTime;

    const modeLow = p.modeId === 'tube-class-a' ? 1.1 : p.modeId === 'tape-comp' ? 1.5 : 0;
    const modeMid = p.modeId === 'tube-class-a' ? 0.4 : p.modeId === 'tape-comp' ? -0.3 : 0;
    const modeHigh = p.modeId === 'tube-class-a' ? 0.6 : p.modeId === 'tape-comp' ? -0.7 : 0;

    lowFilterRef.current?.gain.setTargetAtTime(p.lowDb + modeLow, now, 0.04);
    midFilterRef.current?.gain.setTargetAtTime(p.midDb + modeMid, now, 0.04);
    highFilterRef.current?.gain.setTargetAtTime(p.highDb + modeHigh, now, 0.04);

    if (airFilterRef.current) {
      const cutoff =
        p.formatId === 'vinyl-180g' ? 11500 : p.formatId === 'tape-quarter' ? 13200 : 18000;
      airFilterRef.current.frequency.setTargetAtTime(cutoff, now, 0.05);
    }

    if (shaperRef.current) {
      shaperRef.current.curve = makeAnalogCurve(p.modeId);
    }
  }, []);

  const triggerChord = useCallback((ctx: AudioContext, destination: AudioNode) => {
    const chord = CHORDS[stepRef.current % CHORDS.length];
    stepRef.current += 1;
    const baseTime = ctx.currentTime + 0.02;

    chord.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const harmonic = ctx.createOscillator();
      const noteGain = ctx.createGain();

      osc.type = idx === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, baseTime);

      harmonic.type = 'sine';
      harmonic.frequency.setValueAtTime(freq * 2, baseTime);

      const harmonicGain = ctx.createGain();
      harmonicGain.gain.setValueAtTime(idx === 0 ? 0.08 : 0.12, baseTime);

      const onset = baseTime + idx * 0.055;
      const peak = idx === 0 ? 0.2 : 0.11;
      noteGain.gain.setValueAtTime(0.0001, onset);
      noteGain.gain.exponentialRampToValueAtTime(peak, onset + 0.045);
      noteGain.gain.exponentialRampToValueAtTime(0.0008, onset + 2.15);

      osc.connect(noteGain);
      harmonic.connect(harmonicGain);
      harmonicGain.connect(noteGain);
      noteGain.connect(destination);

      osc.start(onset);
      harmonic.start(onset);
      osc.stop(onset + 2.25);
      harmonic.stop(onset + 2.25);
    });
  }, []);

  const stop = useCallback(() => {
    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    const ctx = ctxRef.current;
    const master = masterGainRef.current;
    if (ctx && master) {
      try {
        master.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.03);
      } catch {
        // Ignore already-closed audio context
      }
      window.setTimeout(() => {
        ctx.close().catch(() => {});
      }, 120);
    }
    ctxRef.current = null;
    lowFilterRef.current = null;
    midFilterRef.current = null;
    highFilterRef.current = null;
    airFilterRef.current = null;
    shaperRef.current = null;
    masterGainRef.current = null;
    setIsPlaying(false);
  }, []);

  const start = useCallback(() => {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    stop();

    const ctx = new AudioCtx();
    const inputGain = ctx.createGain();
    inputGain.gain.setValueAtTime(0.85, ctx.currentTime);

    const low = ctx.createBiquadFilter();
    low.type = 'lowshelf';
    low.frequency.value = 110;

    const mid = ctx.createBiquadFilter();
    mid.type = 'peaking';
    mid.frequency.value = 1200;
    mid.Q.value = 1.1;

    const high = ctx.createBiquadFilter();
    high.type = 'highshelf';
    high.frequency.value = 6500;

    const air = ctx.createBiquadFilter();
    air.type = 'lowpass';
    air.frequency.value = 18000;

    const shaper = ctx.createWaveShaper();
    shaper.oversample = '2x';

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, ctx.currentTime);
    master.gain.exponentialRampToValueAtTime(0.55, ctx.currentTime + 0.08);

    inputGain.connect(low);
    low.connect(mid);
    mid.connect(high);
    high.connect(shaper);
    shaper.connect(air);
    air.connect(master);
    master.connect(ctx.destination);

    ctxRef.current = ctx;
    lowFilterRef.current = low;
    midFilterRef.current = mid;
    highFilterRef.current = high;
    airFilterRef.current = air;
    shaperRef.current = shaper;
    masterGainRef.current = master;
    stepRef.current = 0;

    applyParams(params);
    triggerChord(ctx, inputGain);
    intervalRef.current = window.setInterval(() => {
      if (ctxRef.current && ctxRef.current.state === 'running') {
        triggerChord(ctxRef.current, inputGain);
      }
    }, 2200);

    setIsPlaying(true);
  }, [applyParams, params, stop, triggerChord]);

  const toggle = useCallback(() => {
    if (isPlaying) stop();
    else start();
  }, [isPlaying, start, stop]);

  useEffect(() => {
    if (isPlaying) {
      applyParams(params);
    }
  }, [applyParams, isPlaying, params]);

  useEffect(() => {
    return () => {
      stop();
    };
  }, [stop]);

  return { isPlaying, toggle, stop };
}
