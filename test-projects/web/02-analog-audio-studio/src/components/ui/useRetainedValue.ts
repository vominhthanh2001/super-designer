import { useRef } from 'react';

/**
 * Retains the last non-null value so closing an overlay keeps its full content
 * intact throughout the exit transition (single-stage rigid exit, zero empty shell).
 */
export function useRetainedValue<T>(value: T | null | undefined): T | null {
  const retainedRef = useRef<T | null>(value ?? null);
  if (value !== null && value !== undefined) {
    retainedRef.current = value;
  }
  return value ?? retainedRef.current;
}
