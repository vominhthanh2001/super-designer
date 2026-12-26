import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Plane, TrainFront, TramFront } from 'lucide-react';
import { TransitMode } from '../../data/transitData';

export interface PassFlightPacket {
  id: string;
  mode: TransitMode;
  label: string;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
}

interface SpatialPassFlightProps {
  flights: PassFlightPacket[];
  onComplete: (id: string) => void;
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

const FlightToken: React.FC<{
  packet: PassFlightPacket;
  onComplete: (id: string) => void;
}> = ({ packet, onComplete }) => {
  const tokenRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = tokenRef.current;
    if (!el || prefersReducedMotion() || typeof el.animate !== 'function') {
      onComplete(packet.id);
      return;
    }

    const dx = packet.toX - packet.fromX;
    const dy = packet.toY - packet.fromY;
    const arcLift = Math.min(-18, -Math.min(48, Math.hypot(dx, dy) * 0.16));

    const anim = el.animate(
      [
        {
          transform: 'translate3d(-50%, -50%, 0) scale(0.92)',
          opacity: 0.96,
        },
        {
          transform: `translate3d(calc(-50% + ${Math.round(dx * 0.48)}px), calc(-50% + ${Math.round(
            dy * 0.48 + arcLift
          )}px), 0) scale(1.06)`,
          opacity: 1,
          offset: 0.45,
        },
        {
          transform: `translate3d(calc(-50% + ${Math.round(dx)}px), calc(-50% + ${Math.round(
            dy
          )}px), 0) scale(0.54)`,
          opacity: 0.12,
        },
      ],
      {
        duration: 390,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        fill: 'forwards',
      }
    );

    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      onComplete(packet.id);
    };

    anim.onfinish = finish;
    anim.oncancel = finish;
    const fallback = window.setTimeout(finish, 460);

    return () => {
      window.clearTimeout(fallback);
      anim.cancel();
    };
  }, [packet, onComplete]);

  return (
    <div
      ref={tokenRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        left: `${packet.fromX}px`,
        top: `${packet.fromY}px`,
        transform: 'translate3d(-50%, -50%, 0)',
        willChange: 'transform, opacity',
      }}
      className="z-[100] pointer-events-none inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-graphite text-graphite-ink border border-accent-bright/60 shadow-popover"
    >
      <span className="text-accent-bright shrink-0">
        {packet.mode === 'flight' ? (
          <Plane className="w-3.5 h-3.5" strokeWidth={1.7} />
        ) : packet.mode === 'metro' ? (
          <TramFront className="w-3.5 h-3.5" strokeWidth={1.7} />
        ) : (
          <TrainFront className="w-3.5 h-3.5" strokeWidth={1.7} />
        )}
      </span>
      <span className="font-mono text-[11px] font-bold tracking-[0.04em] leading-none whitespace-nowrap">
        {packet.label}
      </span>
    </div>
  );
};

export const SpatialPassFlight: React.FC<SpatialPassFlightProps> = ({
  flights,
  onComplete,
}) => {
  if (flights.length === 0 || typeof document === 'undefined') return null;

  return createPortal(
    <>
      {flights.map((packet) => (
        <FlightToken key={packet.id} packet={packet} onComplete={onComplete} />
      ))}
    </>,
    document.body
  );
};
