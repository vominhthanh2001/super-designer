import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

export interface SpatialFlightItem {
  id: string;
  label: string;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
}

interface SpatialFlightTokenProps {
  flight: SpatialFlightItem;
  onArrive: (id: string) => void;
}

const SpatialFlightToken: React.FC<SpatialFlightTokenProps> = ({ flight, onArrive }) => {
  const tokenRef = useRef<HTMLDivElement | null>(null);
  const onArriveRef = useRef(onArrive);
  onArriveRef.current = onArrive;

  useEffect(() => {
    const el = tokenRef.current;
    const reduced =
      typeof window === 'undefined' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!el || reduced || typeof el.animate !== 'function') {
      onArriveRef.current(flight.id);
      return;
    }

    const dx = flight.toX - flight.fromX;
    // Gentle editorial upward lift mid-arc without cartoonish bounce
    const arcMidX = flight.fromX + dx * 0.48;
    const arcMidY = Math.min(flight.fromY, flight.toY) - Math.min(54, Math.max(22, Math.abs(dx) * 0.12));

    const anim = el.animate(
      [
        {
          transform: `translate3d(${flight.fromX}px, ${flight.fromY}px, 0) translate(-50%, -50%) scale(1)`,
          opacity: 0.96,
        },
        {
          transform: `translate3d(${arcMidX}px, ${arcMidY}px, 0) translate(-50%, -50%) scale(0.92)`,
          opacity: 1,
          offset: 0.55,
        },
        {
          transform: `translate3d(${flight.toX}px, ${flight.toY}px, 0) translate(-50%, -50%) scale(0.56)`,
          opacity: 0.12,
        },
      ],
      {
        duration: 460,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        fill: 'forwards',
      }
    );

    let finished = false;
    const done = () => {
      if (finished) return;
      finished = true;
      onArriveRef.current(flight.id);
    };

    anim.onfinish = done;
    anim.oncancel = done;
    return () => {
      anim.cancel();
    };
  }, [flight.id, flight.fromX, flight.fromY, flight.toX, flight.toY]);

  return (
    <div
      ref={tokenRef}
      aria-hidden="true"
      className="fixed left-0 top-0 inline-flex items-center gap-1.5 rounded-[3px] border border-laterite bg-paper-mount px-2 py-1 shadow-popover will-change-transform"
      style={{
        transform: `translate3d(${flight.fromX}px, ${flight.fromY}px, 0) translate(-50%, -50%)`,
      }}
    >
      <span className="h-2 w-2 shrink-0 bg-laterite" />
      <span className="tabular-mono text-[11px] font-medium leading-none text-ink-primary">
        {flight.label}
      </span>
    </div>
  );
};

interface SpatialFlightLayerProps {
  flights: SpatialFlightItem[];
  onArrive: (id: string) => void;
}

export const SpatialFlightLayer: React.FC<SpatialFlightLayerProps> = ({
  flights,
  onArrive,
}) => {
  if (flights.length === 0 || typeof document === 'undefined') return null;

  return createPortal(
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[80] overflow-hidden"
    >
      {flights.map((flight) => (
        <SpatialFlightToken key={flight.id} flight={flight} onArrive={onArrive} />
      ))}
    </div>,
    document.body
  );
};
