import { useRef } from 'react';

/**
 * Retains the last non-null value so exiting overlays/modals keep 100% intact
 * content throughout their exit animation instead of collapsing to an empty shell.
 */
export function useRetainedValue<T>(value: T | null): T | null {
  const ref = useRef<T | null>(value);
  if (value !== null) {
    ref.current = value;
  }
  return value ?? ref.current;
}
