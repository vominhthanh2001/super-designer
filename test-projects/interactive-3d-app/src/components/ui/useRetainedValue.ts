import { useRef } from 'react';

/**
 * Retains the last non-null value so closing overlays/modals keep intact
 * content throughout their exit animation (prevents 2-stage empty-shell collapse).
 */
export function useRetainedValue<T>(value: T | null | undefined, open: boolean): T | undefined {
  const ref = useRef<T | undefined>(value ?? undefined);
  if (open && value !== null && value !== undefined) {
    ref.current = value;
  }
  return open && value !== null && value !== undefined ? value : ref.current;
}
