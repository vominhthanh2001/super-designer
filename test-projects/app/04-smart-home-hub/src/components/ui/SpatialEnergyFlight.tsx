import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { formatSignedHourlyDelta } from '../../data/smartHomeData';
import type { EnergyFeedbackEvent } from '../../types';

interface FlightToken {
  id: number;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  label: string;
  tone: 'save' | 'rise' | 'neutral';
}

interface SpatialEnergyFlightProps {
  feedback: EnergyFeedbackEvent | null;
  getTargetRect: () => DOMRect | null;
}

const FlightChip: React.FC<{ token: FlightToken; onDone: (id: number) => void }> = ({
  token,
  onDone,
}) => {
  const [node, setNode] = useState<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!node) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || typeof node.animate !== 'function') {
      onDone(token.id);
      return;
    }

    const dx = token.endX - token.startX;
    const dy = token.endY - token.startY;
    // Gentle upward arc toward the live energy meter
    const midX = token.startX + dx * 0.45 + (dx >= 0 ? -12 : 12);
    const midY = token.startY + dy * 0.55 - 18;

    const anim = node.animate(
      [
        {
          transform: `translate3d(${token.startX}px, ${token.startY}px, 0) translate3d(-50%, -50%, 0) scale3d(0.88, 0.88, 1)`,
          opacity: 0.95,
        },
        {
          transform: `translate3d(${midX}px, ${midY}px, 0) translate3d(-50%, -50%, 0) scale3d(1.04, 1.04, 1)`,
          opacity: 1,
          offset: 0.52,
        },
        {
          transform: `translate3d(${token.endX}px, ${token.endY}px, 0) translate3d(-50%, -50%, 0) scale3d(0.76, 0.76, 1)`,
          opacity: 0,
        },
      ],
      {
        duration: 390,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        fill: 'forwards',
      }
    );

    const done = () => onDone(token.id);
    anim.addEventListener('finish', done, { once: true });
    anim.addEventListener('cancel', done, { once: true });
    const fallback = window.setTimeout(done, 460);

    return () => {
      window.clearTimeout(fallback);
      anim.cancel();
    };
  }, [node, onDone, token]);

  const toneClass =
    token.tone === 'save'
      ? 'border-status-ok-dot/35 bg-status-ok-bg text-status-ok-ink'
      : token.tone === 'rise'
        ? 'border-status-warn-dot/35 bg-status-warn-bg text-status-warn-ink'
        : 'border-accent/35 bg-accent-soft text-accent-ink';

  return (
    <div
      ref={setNode}
      aria-hidden="true"
      className={`fixed left-0 top-0 inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[11.5px] font-semibold leading-[1.35] tabular-nums shadow-pill will-change-transform ${toneClass}`}
    >
      {token.label}
    </div>
  );
};

/**
 * GPU-only (transform + opacity) spatial flight token visually linking a tapped
 * scene or device switch directly to the live energy spend meter.
 */
export const SpatialEnergyFlight: React.FC<SpatialEnergyFlightProps> = ({
  feedback,
  getTargetRect,
}) => {
  const [tokens, setTokens] = useState<FlightToken[]>([]);

  useEffect(() => {
    if (!feedback?.sourceRect) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const targetRect = getTargetRect();
    if (!targetRect || (targetRect.width === 0 && targetRect.height === 0)) return;

    const startX = feedback.sourceRect.left + feedback.sourceRect.width / 2;
    const startY = feedback.sourceRect.top + feedback.sourceRect.height / 2;
    const endX = targetRect.left + targetRect.width * 0.72;
    const endY = targetRect.top + targetRect.height / 2;

    // Skip imperceptible zero-distance flights
    if (Math.hypot(endX - startX, endY - startY) < 20) return;

    const hasCostDelta = Math.abs(feedback.deltaHourlyUsd) >= 0.005;
    const label = hasCostDelta
      ? formatSignedHourlyDelta(feedback.deltaHourlyUsd)
      : feedback.deltaActive > 0
        ? `+${feedback.deltaActive} active`
        : feedback.deltaActive < 0
          ? `${feedback.deltaActive} active`
          : 'Synced';

    const tone: FlightToken['tone'] = hasCostDelta
      ? feedback.deltaHourlyUsd < 0
        ? 'save'
        : 'rise'
      : 'neutral';

    setTokens((prev) => [
      ...prev.slice(-2),
      { id: feedback.seq, startX, startY, endX, endY, label, tone },
    ]);
  }, [feedback, getTargetRect]);

  if (tokens.length === 0 || typeof document === 'undefined') return null;

  return createPortal(
    <div className="pointer-events-none fixed inset-0 z-[65] overflow-hidden" aria-hidden="true">
      {tokens.map((token) => (
        <FlightChip
          key={token.id}
          token={token}
          onDone={(id) => setTokens((prev) => prev.filter((item) => item.id !== id))}
        />
      ))}
    </div>,
    document.body
  );
};
