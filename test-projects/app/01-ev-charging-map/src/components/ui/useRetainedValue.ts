import { useRef } from 'react';

/**
 * Retains the last non-null value while an overlay exit transition completes,
 * preventing empty-shell collapses during unmount.
 */
export function useRetainedValue<T>(value: T | null): T | null {
  const lastRef = useRef<T | null>(value);
  if (value !== null) {
    lastRef.current = value;
  }
  return value ?? lastRef.current;
}
