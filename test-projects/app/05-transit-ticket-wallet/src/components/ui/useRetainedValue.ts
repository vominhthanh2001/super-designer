import { useRef } from 'react';

/**
 * Retains the last non-null value so data-driven modals/sheets keep their
 * full content rendered intact throughout the entire mounted exit animation.
 */
export function useRetainedValue<T>(value: T | null | undefined): T | null {
  const retainedRef = useRef<T | null>(value ?? null);
  if (value !== null && value !== undefined) {
    retainedRef.current = value;
  }
  return value ?? retainedRef.current;
}
