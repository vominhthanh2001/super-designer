import { useRef } from 'react';

/**
 * Retains the last non-null payload across mounted exit transitions
 * so OverlaySurface exits smoothly with full content intact (never empty-shell collapse).
 */
export function useRetainedValue<T>(value: T | null): T | null {
  const retainedRef = useRef<T | null>(value);
  if (value !== null) {
    retainedRef.current = value;
  }
  return value ?? retainedRef.current;
}
