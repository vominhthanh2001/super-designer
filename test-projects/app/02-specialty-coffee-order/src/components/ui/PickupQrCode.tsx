import React, { useMemo } from 'react';

interface PickupQrCodeProps {
  seed: string;
  size?: number;
  label: string;
}

const GRID = 21;

function isFinderModule(r: number, c: number): boolean {
  const inTopLeft = r < 7 && c < 7;
  const inTopRight = r < 7 && c >= GRID - 7;
  const inBottomLeft = r >= GRID - 7 && c < 7;
  if (!inTopLeft && !inTopRight && !inBottomLeft) return false;

  const lr = inBottomLeft ? r - (GRID - 7) : r;
  const lc = inTopRight ? c - (GRID - 7) : c;
  if (lr === 0 || lr === 6 || lc === 0 || lc === 6) return true;
  if (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4) return true;
  return false;
}

function isFinderQuiet(r: number, c: number): boolean {
  return (
    (r < 8 && c < 8) ||
    (r < 8 && c >= GRID - 8) ||
    (r >= GRID - 8 && c < 8)
  );
}

export const PickupQrCode: React.FC<PickupQrCodeProps> = ({
  seed,
  size = 84,
  label,
}) => {
  const cells = useMemo(() => {
    let hash = 2166136261;
    for (let i = 0; i < seed.length; i++) {
      hash ^= seed.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }

    const filled: { r: number; c: number }[] = [];
    for (let r = 0; r < GRID; r++) {
      for (let c = 0; c < GRID; c++) {
        if (isFinderModule(r, c)) {
          filled.push({ r, c });
          continue;
        }
        if (isFinderQuiet(r, c)) continue;
        if (r === 6 || c === 6) {
          if ((r + c) % 2 === 0) filled.push({ r, c });
          continue;
        }
        const mix = Math.imul(hash ^ (r * 31 + c * 17), 2654435761) >>> 0;
        if ((mix & 7) < 4) {
          filled.push({ r, c });
        }
      }
    }
    return filled;
  }, [seed]);

  return (
    <div
      className="inline-flex items-center justify-center rounded-xl bg-surface-elevated border border-line-strong p-2 shrink-0"
      role="img"
      aria-label={label}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${GRID} ${GRID}`}
        shapeRendering="crispEdges"
        aria-hidden="true"
      >
        <rect width={GRID} height={GRID} fill="#FCFBF8" />
        {cells.map(({ r, c }) => (
          <rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} fill="#1B1714" />
        ))}
      </svg>
    </div>
  );
};
