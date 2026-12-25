import { useRef } from 'react';

/**
 * Freezes the last non-null value so closing modals/drawers animate out
 * with 100% intact content in a single rigid motion (zero empty-shell flash).
 */
export function useRetainedValue<T>(value: T | null | undefined, fallback: T): T {
  const retainedRef = useRef<T>(value ?? fallback);
  if (value !== null && value !== undefined) {
    retainedRef.current = value;
  }
  return value ?? retainedRef.current;
}
