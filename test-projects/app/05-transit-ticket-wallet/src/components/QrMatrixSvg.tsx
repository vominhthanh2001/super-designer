import React, { useMemo } from 'react';

interface QrMatrixSvgProps {
  payload: string;
  size?: number;
  className?: string;
}

const GRID_SIZE = 25;

function fnv1a(str: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

function buildQrModules(payload: string): boolean[][] {
  const grid: boolean[][] = Array.from({ length: GRID_SIZE }, () =>
    Array<boolean>(GRID_SIZE).fill(false)
  );
  const reserved: boolean[][] = Array.from({ length: GRID_SIZE }, () =>
    Array<boolean>(GRID_SIZE).fill(false)
  );

  const stampFinder = (row: number, col: number) => {
    for (let r = -1; r <= 7; r++) {
      for (let c = -1; c <= 7; c++) {
        const rr = row + r;
        const cc = col + c;
        if (rr < 0 || rr >= GRID_SIZE || cc < 0 || cc >= GRID_SIZE) continue;
        reserved[rr][cc] = true;
        if (r === -1 || r === 7 || c === -1 || c === 7) {
          grid[rr][cc] = false;
        } else if (
          r === 0 ||
          r === 6 ||
          c === 0 ||
          c === 6 ||
          (r >= 2 && r <= 4 && c >= 2 && c <= 4)
        ) {
          grid[rr][cc] = true;
        } else {
          grid[rr][cc] = false;
        }
      }
    }
  };

  // Three 7x7 finder patterns
  stampFinder(0, 0);
  stampFinder(0, GRID_SIZE - 7);
  stampFinder(GRID_SIZE - 7, 0);

  // Version 2 5x5 alignment pattern centered at (18, 18)
  const alignCenter = 18;
  for (let r = -2; r <= 2; r++) {
    for (let c = -2; c <= 2; c++) {
      const rr = alignCenter + r;
      const cc = alignCenter + c;
      reserved[rr][cc] = true;
      grid[rr][cc] =
        Math.abs(r) === 2 || Math.abs(c) === 2 || (r === 0 && c === 0);
    }
  }

  // Timing patterns
  for (let i = 8; i < GRID_SIZE - 8; i++) {
    reserved[6][i] = true;
    reserved[i][6] = true;
    grid[6][i] = i % 2 === 0;
    grid[i][6] = i % 2 === 0;
  }

  // Dark module
  reserved[GRID_SIZE - 8][8] = true;
  grid[GRID_SIZE - 8][8] = true;

  // Deterministic PRNG seeded by payload
  let state = fnv1a(payload) ^ 0x5bf03635;
  const nextBit = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return (state >>> 31) === 1;
  };

  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      if (reserved[r][c]) continue;
      // Slight balance weighting so modules look dense and authentic
      const b1 = nextBit();
      const b2 = ((r + c) % 3 === 0) ? nextBit() : b1;
      grid[r][c] = b1 || (b2 && ((r * 7 + c * 13) % 5 === 0));
    }
  }

  return grid;
}

export const QrMatrixSvg: React.FC<QrMatrixSvgProps> = ({
  payload,
  size = 196,
  className = '',
}) => {
  const rects = useMemo(() => {
    const modules = buildQrModules(payload);
    const out: { x: number; y: number }[] = [];
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        if (modules[r][c]) out.push({ x: c, y: r });
      }
    }
    return out;
  }, [payload]);

  return (
    <svg
      width={size}
      height={size}
      viewBox={`-2 -2 ${GRID_SIZE + 4} ${GRID_SIZE + 4}`}
      shapeRendering="crispEdges"
      role="img"
      aria-label={`Mã QR kiểm soát cửa cho ${payload}`}
      className={`block ${className}`}
    >
      <rect
        x={-2}
        y={-2}
        width={GRID_SIZE + 4}
        height={GRID_SIZE + 4}
        fill="#FCFBF8"
      />
      {rects.map((cell) => (
        <rect
          key={`${cell.x}-${cell.y}`}
          x={cell.x}
          y={cell.y}
          width={1}
          height={1}
          fill="#14171C"
        />
      ))}
    </svg>
  );
};
