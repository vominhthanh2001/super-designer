import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CameraOff,
  Check,
  CheckCircle2,
  Delete,
  Fingerprint,
  KeyRound,
  RefreshCw,
  ScanFace,
  ShieldCheck,
  SwitchCamera,
} from 'lucide-react';
import { formatInitials, GATE_OPTIONS, TIER_META } from '../data/fixtures';
import type { AuthMethod, Employee } from '../types';
import { Button, Combobox, CopyableValue, PageTransition, RevealRegion, SegmentedTabs } from './ui';

export type BiometricMode = 'face' | 'fingerprint' | 'pin';
type ScanStage =
  | 'idle'
  | 'positioning'
  | 'liveness'
  | 'matching'
  | 'logging'
  | 'verified'
  | 'failed';

type ScenarioMode =
  | 'success'
  | 'low_light'
  | 'low_confidence'
  | 'wet_sensor';

export interface BiometricCommitPayload {
  employeeId: string;
  method: AuthMethod;
  gate: string;
  branch: string;
  action: 'check_in' | 'check_out';
  confidence: number | null;
  timeStr: string;
  lowConfidenceFlag?: boolean;
}

interface BiometricPanelProps {
  employees: Employee[];
  initialMode?: BiometricMode;
  onCommit: (payload: BiometricCommitPayload) => void;
  onInspectEmployee: (employeeId: string) => void;
}

const FACE_STAGES = [
  { key: 'positioning', label: 'Định vị mặt' },
  { key: 'liveness', label: 'Thực thể sống' },
  { key: 'matching', label: 'Đối chiếu vector' },
  { key: 'logging', label: 'Ghi nhận công' },
] as const;

function currentTimeHHMMSS(): string {
  const now = new Date();
  return [
    String(now.getHours()).padStart(2, '0'),
    String(now.getMinutes()).padStart(2, '0'),
    String(now.getSeconds()).padStart(2, '0'),
  ].join(':');
}

export const BiometricPanel: React.FC<BiometricPanelProps> = ({
  employees,
  initialMode = 'face',
  onCommit,
  onInspectEmployee,
}) => {
  const [mode, setMode] = useState<BiometricMode>(initialMode);
  const [selectedEmpId, setSelectedEmpId] = useState<string>(employees[16]?.id ?? employees[0]?.id ?? '');
  const [selectedGateId, setSelectedGateId] = useState<string>(GATE_OPTIONS[0].id);
  const [punchAction, setPunchAction] = useState<'check_in' | 'check_out'>('check_in');
  const [scenario, setScenario] = useState<ScenarioMode>('success');

  // Face / Webcam state
  const [useRealCamera, setUseRealCamera] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Shared biometric machine state
  const [stage, setStage] = useState<ScanStage>('idle');
  const [confidence, setConfidence] = useState<number | null>(null);
  const [failMessage, setFailMessage] = useState<string>('');
  const [showFallbackCta, setShowFallbackCta] = useState(false);
  const [verifiedTime, setVerifiedTime] = useState<string>('');
  const [autoResetSec, setAutoResetSec] = useState<number>(5);
  const [lightLevel, setLightLevel] = useState<number>(78);

  // Fingerprint state
  const [fpHoldPct, setFpHoldPct] = useState<number>(0);
  const [fpHolding, setFpHolding] = useState<boolean>(false);
  const [fpFails, setFpFails] = useState<number>(0);
  const holdTimerRef = useRef<number | null>(null);

  // PIN fallback state
  const [pinValue, setPinValue] = useState<string>('');
  const [pinError, setPinError] = useState<string>('');
  const [pinBusy, setPinBusy] = useState<boolean>(false);

  const timersRef = useRef<number[]>([]);
  const lockedRef = useRef<boolean>(false);

  const selectedEmployee = employees.find((e) => e.id === selectedEmpId) ?? employees[0];
  const selectedGate = GATE_OPTIONS.find((g) => g.id === selectedGateId) ?? GATE_OPTIONS[0];

  const clearScheduled = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    if (holdTimerRef.current !== null) {
      window.clearInterval(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const resetMachine = useCallback(() => {
    clearScheduled();
    lockedRef.current = false;
    setStage('idle');
    setConfidence(null);
    setFailMessage('');
    setShowFallbackCta(false);
    setFpHoldPct(0);
    setFpHolding(false);
    setFpFails(0);
    setPinError('');
    setAutoResetSec(5);
    setLightLevel(78);
  }, [clearScheduled]);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    return () => {
      clearScheduled();
      stopCamera();
    };
  }, [clearScheduled, stopCamera]);

  // Handle real webcam toggling
  useEffect(() => {
    if (!useRealCamera || mode !== 'face') {
      stopCamera();
      return;
    }
    let cancelled = false;
    setCameraError(null);

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError('Trình duyệt không hỗ trợ camera. Đang dùng chế độ Kiosk mô phỏng.');
      setUseRealCamera(false);
      return;
    }

    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } } })
      .then((stream) => {
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      })
      .catch(() => {
        if (!cancelled) {
          setCameraError('Quyền camera bị chặn. Cấp quyền hoặc chuyển Vân tay / Mã PIN.');
          setUseRealCamera(false);
          setShowFallbackCta(true);
        }
      });

    return () => {
      cancelled = true;
      stopCamera();
    };
  }, [useRealCamera, mode, stopCamera]);

  // Auto reset countdown after verified kiosk check-in
  useEffect(() => {
    if (stage !== 'verified') return;
    setAutoResetSec(5);
    const interval = window.setInterval(() => {
      setAutoResetSec((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          resetMachine();
          return 5;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [stage, resetMachine]);

  const schedule = (fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
  };

  const commitScan = useCallback(
    (method: AuthMethod, score: number | null, lowConfidenceFlag = false) => {
      const timeStr = currentTimeHHMMSS();
      setVerifiedTime(timeStr);
      setConfidence(score);
      setStage('verified');
      lockedRef.current = false;
      setFpFails(0);

      onCommit({
        employeeId: selectedEmployee.id,
        method,
        gate: selectedGate.name,
        branch: selectedGate.branch,
        action: punchAction,
        confidence: score,
        timeStr,
        lowConfidenceFlag,
      });
    },
    [onCommit, punchAction, selectedEmployee.id, selectedGate.branch, selectedGate.name]
  );

  // Start Face ID multi-stage pipeline
  const startFaceScan = () => {
    if (lockedRef.current || !selectedEmployee) return;
    clearScheduled();
    lockedRef.current = true;
    setFailMessage('');
    setShowFallbackCta(false);
    setConfidence(null);
    setStage('positioning');
    setLightLevel(scenario === 'low_light' ? 24 : 84);

    // Reveal fallback CTA within 1.8s if stalled/poor light
    schedule(() => {
      setShowFallbackCta(true);
    }, 1800);

    schedule(() => {
      if (scenario === 'low_light') {
        setStage('failed');
        setFailMessage('Ánh sáng yếu hoặc che mặt. Di chuyển ra chỗ sáng hoặc chuyển Vân tay.');
        setConfidence(41.2);
        lockedRef.current = false;
        return;
      }
      setStage('liveness');
      setConfidence(62.4);

      schedule(() => {
        setStage('matching');
        const targetScore = scenario === 'low_confidence' ? 72.6 : 99.1 + ((selectedEmployee.id.charCodeAt(7) || 2) % 8) * 0.1;
        setConfidence(Number(targetScore.toFixed(1)));

        schedule(() => {
          if (scenario === 'low_confidence') {
            setStage('logging');
            schedule(() => {
              commitScan('face', 72.6, true);
            }, 420);
          } else {
            setStage('logging');
            schedule(() => {
              commitScan('face', Number(targetScore.toFixed(1)), false);
            }, 420);
          }
        }, 720);
      }, 760);
    }, 820);
  };

  // Finish Fingerprint evaluation
  const completeFingerprintScan = useCallback(() => {
    if (holdTimerRef.current !== null) {
      window.clearInterval(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    setFpHolding(false);
    setFpHoldPct(100);
    setStage('matching');

    schedule(() => {
      if (scenario === 'wet_sensor') {
        const nextFails = fpFails + 1;
        setFpFails(nextFails);
        setStage('failed');
        setConfidence(38.4);
        setShowFallbackCta(true);
        lockedRef.current = false;
        if (nextFails >= 2) {
          setFailMessage(`Sai mẫu vân tay (${nextFails}/3). Tự chuyển sang mã PIN dự phòng.`);
          schedule(() => {
            setMode('pin');
            setStage('idle');
            setFpHoldPct(0);
            setPinError('');
          }, 1500);
        } else {
          setFailMessage(`Cảm biến ẩm hoặc lệch ngón (${nextFails}/3). Lau tay và chạm lại.`);
        }
        return;
      }

      setStage('logging');
      schedule(() => {
        commitScan('fingerprint', 97.8, false);
      }, 360);
    }, 520);
  }, [commitScan, fpFails, scenario]);

  const startFpHold = () => {
    if (lockedRef.current || stage === 'matching' || stage === 'logging' || stage === 'verified') {
      return;
    }
    clearScheduled();
    lockedRef.current = true;
    setFailMessage('');
    setFpHolding(true);
    setStage('positioning');
    setFpHoldPct(12);

    schedule(() => setShowFallbackCta(true), 1600);

    const startAt = Date.now();
    const duration = 1050;
    holdTimerRef.current = window.setInterval(() => {
      const elapsed = Date.now() - startAt;
      const pct = Math.min(100, Math.round((elapsed / duration) * 100));
      setFpHoldPct(pct);
      if (pct >= 100) {
        completeFingerprintScan();
      }
    }, 35);
  };

  const cancelFpHold = () => {
    if (!fpHolding) return;
    if (fpHoldPct < 96) {
      if (holdTimerRef.current !== null) {
        window.clearInterval(holdTimerRef.current);
        holdTimerRef.current = null;
      }
      setFpHolding(false);
      setFpHoldPct(0);
      setStage('idle');
      lockedRef.current = false;
      setFailMessage('Nhấc ngón tay quá sớm. Giữ chạm khoảng 1 giây.');
    }
  };

  // PIN keypad submit
  const submitPin = useCallback(
    (code: string) => {
      if (code.length < 6 || pinBusy || !selectedEmployee) return;
      setPinBusy(true);
      setPinError('');

      schedule(() => {
        setPinBusy(false);
        // Accept employee PIN OR universal demo kiosk override PIN '123456'
        if (code === selectedEmployee.pinCode || code === '123456') {
          setPinValue('');
          commitScan('pin', null, false);
        } else {
          setPinError(`Mã PIN không khớp. Mã thử nghiệm: ${selectedEmployee.pinCode} hoặc 123456.`);
          setPinValue('');
        }
      }, 360);
    },
    [commitScan, pinBusy, selectedEmployee]
  );

  const handlePinDigit = (d: string) => {
    if (pinBusy || pinValue.length >= 6) return;
    const next = pinValue + d;
    setPinValue(next);
    setPinError('');
    if (next.length === 6) {
      submitPin(next);
    }
  };

  const switchMode = (nextMode: BiometricMode) => {
    resetMachine();
    setMode(nextMode);
  };

  const isScanning =
    stage === 'positioning' || stage === 'liveness' || stage === 'matching' || stage === 'logging';

  const activeStageIdx =
    stage === 'positioning'
      ? 0
      : stage === 'liveness'
      ? 1
      : stage === 'matching'
      ? 2
      : stage === 'logging'
      ? 3
      : stage === 'verified'
      ? 4
      : -1;

  // Fingerprint progress ring math (SVG radius = 64 -> circumference ≈ 402.12)
  const fpCirc = 2 * Math.PI * 64;
  const fpOffset = fpCirc - (fpCirc * fpHoldPct) / 100;

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      {/* Left: Hardware / Kiosk Viewfinder */}
      <RevealRegion direction="from-left" className="lg:col-span-7">
      <section className="overflow-hidden rounded-card border border-line bg-surface">
        {/* Top segmented mode switcher */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3">
          <SegmentedTabs
            value={mode}
            onChange={switchMode}
            ariaLabel="Phương thức chấm công"
            options={[
              { id: 'face', label: 'Khuôn mặt', icon: ScanFace },
              { id: 'fingerprint', label: 'Vân tay', icon: Fingerprint },
              { id: 'pin', label: 'Mã PIN', icon: KeyRound },
            ]}
          />

          <div className="flex items-center gap-2 font-mono text-[11px] text-ink-muted tabular-nums">
            <span
              className={`h-2 w-2 rounded-full ${
                stage === 'failed' ? 'bg-bad-dot' : 'bg-ok-dot'
              }`}
              aria-hidden="true"
            />
            <span>{selectedGate.name} · {useRealCamera ? 'Webcam trực tiếp' : 'Sẵn sàng'}</span>
          </div>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-5">
          <PageTransition transitionKey={mode}>
          {mode === 'face' && (
            <div className="space-y-4">
              {/* Isolated Dark Optical Viewfinder (luminance steps, ZERO glowing orbs) */}
              <div className="relative h-[332px] w-full overflow-hidden rounded-card border border-kiosk-line bg-kiosk sm:h-[344px]">
                {useRealCamera && (
                  <video
                    ref={videoRef}
                    muted
                    playsInline
                    className="h-full w-full -scale-x-100 object-cover opacity-85"
                  />
                )}

                {/* Subtle grid telemetry surface for Kiosk simulation */}
                {!useRealCamera && (
                  <div
                    className="absolute inset-0 bg-kiosk-surface"
                    style={{
                      backgroundImage:
                        'linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px)',
                      backgroundSize: '28px 28px',
                    }}
                  />
                )}

                {/* Top telemetry bar inside viewfinder */}
                <div className="absolute inset-x-0 top-0 flex items-center justify-between px-3.5 py-2.5 font-mono text-[11px] text-[#B8C4BF] tabular-nums">
                  <span>
                    {stage === 'idle'
                      ? 'SẴN SÀNG · 30 FPS'
                      : stage === 'positioning'
                      ? 'ĐỊNH VỊ KHUÔN MẶT'
                      : stage === 'liveness'
                      ? 'KIỂM TRA LIVENESS'
                      : stage === 'matching'
                      ? 'ĐỐI CHIẾU VECTOR'
                      : stage === 'logging'
                      ? 'ĐANG GHI NHẬN'
                      : stage === 'verified'
                      ? 'ĐÃ XÁC THỰC'
                      : 'CẦN THỬ LẠI'}
                  </span>
                  <span>
                    ÁNH SÁNG {lightLevel}%
                    {confidence !== null ? ` · ${confidence.toFixed(1)}%` : ''}
                  </span>
                </div>

                {/* Face Reticle Center (shifted up slightly to clear bottom guidance strip) */}
                <div className="absolute inset-0 flex -translate-y-1.5 items-center justify-center">
                  <div
                    className={`relative h-[214px] w-[170px] overflow-hidden rounded-[84px] border transition-colors duration-200 ${
                      stage === 'verified'
                        ? 'border-[#34D399]'
                        : stage === 'failed'
                        ? 'border-[#F87171]'
                        : isScanning
                        ? 'border-[#5EEAD4]'
                        : 'border-[#485751]'
                    }`}
                  >
                    {/* Subtle simulated vector silhouette when no real webcam */}
                    {!useRealCamera && stage !== 'verified' && (
                      <svg
                        viewBox="0 0 120 150"
                        className={`h-full w-full transition-opacity duration-200 ${
                          scenario === 'low_light' && stage === 'failed'
                            ? 'opacity-25'
                            : isScanning
                            ? 'opacity-70'
                            : 'opacity-40'
                        }`}
                        aria-hidden="true"
                      >
                        <ellipse cx="60" cy="56" rx="28" ry="34" fill="none" stroke="#89A097" strokeWidth="1.25" />
                        <path
                          d="M20 144 C24 112 42 100 60 100 C78 100 96 112 100 144"
                          fill="none"
                          stroke="#89A097"
                          strokeWidth="1.25"
                        />
                        {isScanning && (
                          <>
                            <circle cx="49" cy="51" r="2" fill="#5EEAD4" />
                            <circle cx="71" cy="51" r="2" fill="#5EEAD4" />
                            <path d="M51 70 Q60 76 69 70" fill="none" stroke="#5EEAD4" strokeWidth="1.25" />
                            <line x1="36" y1="51" x2="84" y2="51" stroke="#5EEAD4" strokeWidth="0.6" strokeDasharray="3 3" />
                          </>
                        )}
                      </svg>
                    )}

                    {/* Laser sweep only active while scanning */}
                    {isScanning && (
                      <div
                        className="animate-scan-sweep absolute inset-x-0 top-0 h-[2px] bg-[#5EEAD4]"
                        aria-hidden="true"
                      />
                    )}

                    {/* Verified state inside reticle */}
                    {stage === 'verified' && (
                      <div className="animate-fade-in flex h-full flex-col items-center justify-center bg-kiosk-elevated/95 px-4 text-center">
                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#15803D]/25 text-[#4ADE80]">
                          <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
                        </div>
                        <p className="mt-2.5 text-sm font-semibold text-white">
                          {confidence?.toFixed(1)}% khớp
                        </p>
                        <p className="mt-0.5 font-mono text-xs text-[#B8C4BF] tabular-nums">
                          {verifiedTime}
                        </p>
                      </div>
                    )}

                    {/* Failed overlay */}
                    {stage === 'failed' && (
                      <div className="animate-fade-in flex h-full flex-col items-center justify-center bg-kiosk/90 px-4 text-center">
                        <AlertTriangle className="h-7 w-7 text-[#F87171]" aria-hidden="true" />
                        <p className="mt-2 text-xs font-medium text-[#FECACA]">
                          Không nhận diện được
                        </p>
                      </div>
                    )}
                  </div>

                  {/* SVG Corner Reticle with contraction lock-on (GPU transform only) */}
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center" aria-hidden="true">
                    <svg
                      viewBox="0 0 184 226"
                      className={`reticle-frame h-[226px] w-[184px] ${
                        stage === 'positioning' ? 'animate-reticle-detect' : ''
                      }`}
                      style={{
                        transform:
                          stage === 'matching' || stage === 'logging' || stage === 'verified'
                            ? 'scale(0.96)'
                            : stage === 'failed'
                            ? 'scale(1.05)'
                            : 'scale(1)',
                      }}
                      fill="none"
                      stroke={
                        stage === 'verified'
                          ? '#34D399'
                          : stage === 'failed'
                          ? '#F87171'
                          : isScanning
                          ? '#5EEAD4'
                          : '#A7BCB4'
                      }
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M2 22V8a6 6 0 0 1 6-6h14" />
                      <path d="M162 2h14a6 6 0 0 1 6 6v14" />
                      <path d="M2 204v14a6 6 0 0 0 6 6h14" />
                      <path d="M162 224h14a6 6 0 0 0 6-6v-14" />
                    </svg>
                  </div>
                </div>

                {/* Bottom guidance strip */}
                <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-kiosk/85 px-3.5 py-2 text-xs text-[#DDE5E2]">
                  <span>
                    {stage === 'idle' && 'Đưa khuôn mặt vào khung oval'}
                    {stage === 'positioning' && 'Giữ yên đầu, nhìn thẳng camera'}
                    {stage === 'liveness' && 'Kiểm tra chớp mắt tự nhiên…'}
                    {stage === 'matching' && 'Đang đối chiếu mẫu vector sinh trắc…'}
                    {stage === 'logging' && 'Đang ghi nhận vào nhật ký công…'}
                    {stage === 'verified' &&
                      `${selectedEmployee.fullName} · Lượt mới sau ${autoResetSec}s`}
                    {stage === 'failed' && failMessage}
                  </span>
                  <button
                    type="button"
                    onClick={() => setUseRealCamera((v) => !v)}
                    className="ml-3 inline-flex min-h-[44px] shrink-0 items-center gap-1 rounded-input border border-[#3B4B45] bg-kiosk-elevated px-3 text-[11px] font-medium text-[#E5ECE9] transition-colors duration-150 hover:border-[#5EEAD4]/60 sm:min-h-[30px] sm:px-2.5"
                  >
                    {useRealCamera ? (
                      <>
                        <CameraOff className="h-3.5 w-3.5" aria-hidden="true" />
                        Tắt cam
                      </>
                    ) : (
                      <>
                        <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                        Webcam thật
                      </>
                    )}
                  </button>
                </div>
              </div>

              {cameraError && (
                <div className="flex items-start gap-2 rounded-input border border-warn/30 bg-warn-bg px-3 py-2 text-xs text-warn">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{cameraError}</span>
                </div>
              )}

              {/* Discrete 4-stage pipeline */}
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {FACE_STAGES.map((st, idx) => {
                  const done = activeStageIdx > idx;
                  const active = activeStageIdx === idx;
                  const failedAt = stage === 'failed' && idx === 0;
                  return (
                    <div
                      key={st.key}
                      className={`flex items-center gap-2 rounded-input border px-2.5 py-2 text-xs ${
                        done
                          ? 'border-ok/30 bg-ok-bg text-ok'
                          : failedAt
                          ? 'border-bad/30 bg-bad-bg text-bad'
                          : active
                          ? 'border-accent bg-accent-soft text-accent'
                          : 'border-line bg-subtle text-ink-muted'
                      }`}
                    >
                      <span className="font-mono text-[11px] font-semibold tabular-nums">
                        {done ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : `${idx + 1}.`}
                      </span>
                      <span className="truncate font-medium">{st.label}</span>
                    </div>
                  );
                })}
              </div>

              {/* Action row + fallback within 1.5–2s */}
              <div className="flex flex-wrap items-center gap-2.5">
                {stage === 'verified' ? (
                  <>
                    <Button variant="primary" size="md" onClick={resetMachine} className="flex-1">
                      <RefreshCw className="h-4 w-4" aria-hidden="true" />
                      Quét lượt khác ngay
                    </Button>
                    <Button variant="secondary" size="md" onClick={() => onInspectEmployee(selectedEmployee.id)}>
                      Mở hồ sơ
                    </Button>
                  </>
                ) : (
                  <Button
                    variant="primary"
                    size="md"
                    disabled={isScanning}
                    onClick={startFaceScan}
                    className="min-w-[180px] flex-1"
                  >
                    <ScanFace className="h-4 w-4" aria-hidden="true" />
                    {isScanning
                      ? 'Đang xác thực…'
                      : stage === 'failed'
                      ? 'Quét lại khuôn mặt'
                      : `Quét mặt · ${punchAction === 'check_in' ? 'Vào ca' : 'Tan ca'}`}
                  </Button>
                )}

                {stage !== 'verified' && (showFallbackCta || stage === 'failed') && (
                  <>
                    <button
                      type="button"
                      onClick={() => switchMode('fingerprint')}
                      className="animate-fade-in inline-flex min-h-[44px] items-center gap-1.5 rounded-input border border-line-strong bg-surface px-3.5 text-sm font-medium text-ink transition-colors duration-150 hover:bg-subtle active:scale-[0.98]"
                    >
                      <Fingerprint className="h-4 w-4 text-accent" aria-hidden="true" />
                      Vân tay
                    </button>
                    <button
                      type="button"
                      onClick={() => switchMode('pin')}
                      className="animate-fade-in inline-flex min-h-[44px] items-center gap-1.5 rounded-input border border-line-strong bg-surface px-3.5 text-sm font-medium text-ink transition-colors duration-150 hover:bg-subtle active:scale-[0.98]"
                    >
                      <KeyRound className="h-4 w-4 text-ink-secondary" aria-hidden="true" />
                      Mã PIN
                    </button>
                  </>
                )}
              </div>
            </div>
          )}

          {mode === 'fingerprint' && (
            <div className="space-y-4">
              <div className="flex min-h-[300px] flex-col items-center justify-center rounded-card border border-kiosk-line bg-kiosk px-5 py-7 text-center sm:min-h-[320px]">
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#B8C4BF] tabular-nums">
                  Cảm biến quang học · {fpFails > 0 ? `Lần thử lỗi ${fpFails}/3` : 'Độ nhạy cao'}
                </p>

                {/* Tactile press-and-hold sensor button */}
                <button
                  type="button"
                  onPointerDown={startFpHold}
                  onPointerUp={cancelFpHold}
                  onPointerLeave={cancelFpHold}
                  onPointerCancel={cancelFpHold}
                  disabled={stage === 'matching' || stage === 'logging' || stage === 'verified'}
                  className="relative mt-6 flex h-[156px] w-[156px] select-none items-center justify-center rounded-full focus-visible:outline-[#5EEAD4] disabled:cursor-default"
                  aria-label="Giữ chạm để quét vân tay"
                >
                  {/* Contact ripple rings active only while holding or matching */}
                  {(fpHolding || stage === 'matching') && (
                    <>
                      <span
                        className="animate-fp-ripple absolute inset-2 rounded-full border border-[#5EEAD4]/55"
                        aria-hidden="true"
                      />
                      <span
                        className="animate-fp-ripple absolute inset-2 rounded-full border border-[#5EEAD4]/35"
                        style={{ animationDelay: '0.45s' }}
                        aria-hidden="true"
                      />
                    </>
                  )}

                  {/* SVG Progress Ring */}
                  <svg className="absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 156 156" aria-hidden="true">
                    <circle
                      cx="78"
                      cy="78"
                      r="64"
                      fill="#161C1A"
                      stroke="#2C3733"
                      strokeWidth="5"
                    />
                    <circle
                      cx="78"
                      cy="78"
                      r="64"
                      fill="none"
                      stroke={
                        stage === 'verified'
                          ? '#34D399'
                          : stage === 'failed'
                          ? '#F87171'
                          : '#5EEAD4'
                      }
                      strokeWidth="5"
                      strokeLinecap="round"
                      strokeDasharray={fpCirc}
                      strokeDashoffset={fpOffset}
                    />
                  </svg>

                  {/* Center Icon */}
                  <div className="relative z-10 flex flex-col items-center">
                    {stage === 'verified' ? (
                      <CheckCircle2 className="h-12 w-12 text-[#4ADE80]" aria-hidden="true" />
                    ) : stage === 'failed' ? (
                      <AlertTriangle className="h-11 w-11 text-[#F87171]" aria-hidden="true" />
                    ) : (
                      <Fingerprint
                        className={`h-14 w-14 transition-colors duration-150 ${
                          fpHolding || stage === 'matching' || stage === 'logging'
                            ? 'text-[#5EEAD4]'
                            : 'text-[#8FA59C]'
                        }`}
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                    )}
                    <span className="mt-1.5 font-mono text-xs font-medium text-[#E5ECE9] tabular-nums">
                      {stage === 'verified'
                        ? '97.8%'
                        : stage === 'matching' || stage === 'logging'
                        ? 'ĐỐI CHIẾU'
                        : fpHoldPct > 0
                        ? `${fpHoldPct}%`
                        : 'GIỮ 1 GIÂY'}
                    </span>
                  </div>
                </button>

                <p className="mt-5 max-w-sm text-sm font-medium text-white">
                  {stage === 'idle' && 'Nhấn giữ bàn cảm biến khoảng 1 giây'}
                  {stage === 'positioning' && 'Đang lấy mẫu vân tay… giữ nguyên lực'}
                  {stage === 'matching' && 'Đang đối chiếu vân tay đã đăng ký…'}
                  {stage === 'logging' && 'Đang ghi nhận lượt chấm công…'}
                  {stage === 'verified' &&
                    `Đã ghi nhận ${selectedEmployee.fullName} lúc ${verifiedTime}`}
                  {stage === 'failed' && failMessage}
                </p>

                {stage === 'verified' && (
                  <p className="mt-1 font-mono text-xs text-[#B8C4BF] tabular-nums">
                    Tự làm mới sau {autoResetSec}s
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {stage === 'verified' ? (
                  <button
                    type="button"
                    onClick={resetMachine}
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-input bg-accent px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-accent-hover active:scale-[0.98]"
                  >
                    <RefreshCw className="h-4 w-4" aria-hidden="true" />
                    Quét lượt tiếp theo
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={isScanning}
                    onClick={() => {
                      if (lockedRef.current) return;
                      clearScheduled();
                      lockedRef.current = true;
                      setFailMessage('');
                      setStage('positioning');
                      setFpHoldPct(32);
                      schedule(() => setFpHoldPct(68), 320);
                      schedule(() => completeFingerprintScan(), 700);
                    }}
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-input bg-accent px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-accent-hover active:scale-[0.98] disabled:opacity-65"
                  >
                    <Fingerprint className="h-4 w-4" aria-hidden="true" />
                    Chạm quét tự động
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => switchMode('pin')}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-input border border-line-strong bg-surface px-3.5 text-sm font-medium text-ink transition-colors duration-150 hover:bg-subtle active:scale-[0.98]"
                >
                  <KeyRound className="h-4 w-4" aria-hidden="true" />
                  Dùng mã PIN
                </button>
                <button
                  type="button"
                  onClick={() => switchMode('face')}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-input border border-line-strong bg-surface px-3.5 text-sm font-medium text-ink transition-colors duration-150 hover:bg-subtle active:scale-[0.98]"
                >
                  <SwitchCamera className="h-4 w-4" aria-hidden="true" />
                  Quét mặt
                </button>
              </div>
            </div>
          )}

          {mode === 'pin' && (
            <div className="space-y-4">
              {stage === 'verified' ? (
                <div className="flex min-h-[300px] flex-col items-center justify-center rounded-card border border-ok/30 bg-ok-bg px-6 py-8 text-center">
                  <CheckCircle2 className="h-10 w-10 text-ok-dot" aria-hidden="true" />
                  <p className="mt-3 text-base font-semibold text-ink">
                    Đã ghi nhận bằng mã PIN dự phòng
                  </p>
                  <p className="mt-1 font-mono text-sm text-ink-secondary tabular-nums">
                    {selectedEmployee.fullName} · {verifiedTime}
                  </p>
                  <button
                    type="button"
                    onClick={resetMachine}
                    className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-input bg-accent px-5 text-sm font-medium text-white transition-colors duration-150 hover:bg-accent-hover active:scale-[0.98]"
                  >
                    Chấm lượt mới
                  </button>
                </div>
              ) : (
                <div className="mx-auto max-w-[300px] py-2">
                  <div className="text-center">
                    <p className="text-sm font-semibold text-ink">Nhập mã PIN 6 chữ số</p>
                    <p className="mt-1 font-mono text-xs text-ink-muted tabular-nums">
                      Mã thử nghiệm: {selectedEmployee.pinCode} (hoặc 123456)
                    </p>
                  </div>

                  {/* 6-slot indicator */}
                  <div className="mt-4 flex justify-center gap-2.5" aria-label="Tiến độ mã PIN">
                    {Array.from({ length: 6 }).map((_, i) => (
                      <span
                        key={i}
                        className={`h-3.5 w-3.5 rounded-full border transition-colors duration-150 ${
                          i < pinValue.length
                            ? 'border-accent bg-accent'
                            : 'border-line-strong bg-recessed'
                        }`}
                      />
                    ))}
                  </div>

                  {pinError && (
                    <p className="mt-3 text-center text-xs font-medium text-bad" role="alert">
                      {pinError}
                    </p>
                  )}

                  {/* Numeric keypad >= 48px touch targets */}
                  <div className="mt-5 grid grid-cols-3 gap-2.5">
                    {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
                      <button
                        key={digit}
                        type="button"
                        disabled={pinBusy}
                        onClick={() => handlePinDigit(digit)}
                        className="flex h-12 items-center justify-center rounded-input border border-line bg-subtle font-mono text-lg font-medium text-ink transition-colors duration-100 hover:bg-recessed active:scale-[0.97]"
                      >
                        {digit}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => switchMode('face')}
                      className="flex h-12 items-center justify-center rounded-input border border-line bg-surface text-xs font-medium text-ink-secondary transition-colors duration-100 hover:bg-subtle"
                    >
                      Quét mặt
                    </button>
                    <button
                      type="button"
                      disabled={pinBusy}
                      onClick={() => handlePinDigit('0')}
                      className="flex h-12 items-center justify-center rounded-input border border-line bg-subtle font-mono text-lg font-medium text-ink transition-colors duration-100 hover:bg-recessed active:scale-[0.97]"
                    >
                      0
                    </button>
                    <button
                      type="button"
                      disabled={pinBusy || pinValue.length === 0}
                      onClick={() => setPinValue((v) => v.slice(0, -1))}
                      className="flex h-12 items-center justify-center rounded-input border border-line bg-surface text-ink-secondary transition-colors duration-100 hover:bg-subtle disabled:opacity-40"
                      aria-label="Xóa một số"
                    >
                      <Delete className="h-5 w-5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
          </PageTransition>
        </div>
      </section>
      </RevealRegion>

      {/* Right: Terminal Configuration & Live Match Card */}
      <RevealRegion direction="from-right" delayMs={50} className="lg:col-span-5">
      <aside className="flex flex-col gap-4">
        <div className="rounded-card border border-line bg-surface p-4 sm:p-5">
          <h2 className="text-sm font-semibold text-ink">Cấu hình phiên quét Kiosk</h2>
          <div className="mt-4 space-y-3.5">
            {/* Employee selector */}
            <div>
              <span className="text-xs font-medium text-ink-secondary">Nhân sự giả lập quét</span>
              <Combobox
                value={selectedEmpId}
                onChange={(val) => {
                  resetMachine();
                  setSelectedEmpId(val);
                  setPinValue('');
                }}
                searchable
                ariaLabel="Nhân sự giả lập quét"
                options={employees.map((emp) => ({
                  value: emp.id,
                  label: `${emp.id} · ${emp.fullName}`,
                  hint: `${emp.tier} · ${emp.department}`,
                }))}
                className="mt-1.5"
              />
            </div>

            {/* Gate & Action */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <span className="text-xs font-medium text-ink-secondary">Thiết bị / Cổng</span>
                <Combobox
                  value={selectedGateId}
                  onChange={setSelectedGateId}
                  ariaLabel="Thiết bị hoặc cổng"
                  options={GATE_OPTIONS.map((g) => ({
                    value: g.id,
                    label: `${g.name} (${g.branch})`,
                  }))}
                  className="mt-1.5"
                />
              </div>

              <fieldset>
                <legend className="text-xs font-medium text-ink-secondary">Loại ghi nhận</legend>
                <div className="mt-1.5 grid h-11 grid-cols-2 items-center rounded-input border border-line-strong bg-recessed p-[3px] sm:h-9">
                  <button
                    type="button"
                    onClick={() => setPunchAction('check_in')}
                    className={`h-full rounded-[5px] text-xs font-medium leading-[1.4] transition-colors duration-150 ${
                      punchAction === 'check_in'
                        ? 'bg-surface text-ink shadow-sm'
                        : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    Vào ca
                  </button>
                  <button
                    type="button"
                    onClick={() => setPunchAction('check_out')}
                    className={`h-full rounded-[5px] text-xs font-medium leading-[1.4] transition-colors duration-150 ${
                      punchAction === 'check_out'
                        ? 'bg-surface text-ink shadow-sm'
                        : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    Tan ca
                  </button>
                </div>
              </fieldset>
            </div>

            {/* Test scenarios */}
            <div>
              <span className="text-xs font-medium text-ink-secondary">Kịch bản kiểm thử</span>
              <Combobox
                value={scenario}
                onChange={(val) => {
                  resetMachine();
                  setScenario(val);
                }}
                ariaLabel="Kịch bản kiểm thử"
                options={[
                  { value: 'success', label: 'Khớp chuẩn (99.1% Face / 97.8% Vân tay)' },
                  { value: 'low_light', label: 'Ánh sáng yếu / che mặt (hiện lối thoát)' },
                  { value: 'low_confidence', label: 'Độ tin cậy thấp (72.6% · đẩy ngoại lệ)' },
                  { value: 'wet_sensor', label: 'Tay ướt / sai vân tay (2/3 tự mở PIN)' },
                ]}
                className="mt-1.5"
              />
            </div>
          </div>
        </div>

        {/* Selected Employee Summary Card (flat hairline divider, NO nested card boxes) */}
        {selectedEmployee && (
          <div className="rounded-card border border-line bg-surface p-4 sm:p-5">
            <div className="flex items-center gap-3">
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${selectedEmployee.avatarTone}`}
              >
                {formatInitials(selectedEmployee.fullName)}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-ink">
                  {selectedEmployee.fullName}
                </p>
                <p className="flex items-center gap-1 truncate font-mono text-xs text-ink-muted">
                  <CopyableValue value={selectedEmployee.id} label="mã NV" className="font-mono text-xs text-ink-muted" />
                  <span>· {selectedEmployee.tier} {TIER_META[selectedEmployee.tier].shortLabel}</span>
                </p>
              </div>
              <ShieldCheck
                className={`h-4 w-4 shrink-0 ${
                  selectedEmployee.faceEnrolled ? 'text-ok-dot' : 'text-warn-dot'
                }`}
                aria-hidden="true"
              />
            </div>

            <dl className="mt-4 divide-y divide-line border-t border-line text-xs">
              <div className="flex items-center justify-between py-2">
                <dt className="text-ink-muted">Ca hiện tại</dt>
                <dd className="font-mono font-medium text-ink tabular-nums">
                  {selectedEmployee.shiftStart}–{selectedEmployee.shiftEnd}
                </dd>
              </div>
              <div className="flex items-center justify-between py-2">
                <dt className="text-ink-muted">Mẫu khuôn mặt</dt>
                <dd className="font-medium text-ink">
                  {selectedEmployee.faceEnrolled
                    ? `Đã đăng ký (${selectedEmployee.faceTemplateDate})`
                    : 'Chưa đăng ký'}
                </dd>
              </div>
              <div className="flex items-center justify-between py-2">
                <dt className="text-ink-muted">Mẫu vân tay</dt>
                <dd className="font-mono font-medium text-ink tabular-nums">
                  {selectedEmployee.fingerprintsEnrolled}/3 ngón
                  {selectedEmployee.fingerprintQuality
                    ? ` · ${selectedEmployee.fingerprintQuality.toFixed(1)}%`
                    : ''}
                </dd>
              </div>
              <div className="flex items-center justify-between py-2">
                <dt className="text-ink-muted">Giờ vào / ra hôm nay</dt>
                <dd className="font-mono font-medium text-ink tabular-nums">
                  {selectedEmployee.checkIn ?? '--:--'} → {selectedEmployee.checkOut ?? '--:--'}
                </dd>
              </div>
            </dl>
          </div>
        )}
      </aside>
      </RevealRegion>
    </div>
  );
};
