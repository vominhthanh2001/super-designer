import { useRef } from 'react';

/**
 * Retains the last non-null value so closing modals/drawers animate out
 * rigidly with intact content in 1 single fluid motion (zero 2-stage collapse).
 */
export function useRetainedValue<T>(value: T | null): T | null {
  const retainedRef = useRef<T | null>(value);
  if (value !== null) {
    retainedRef.current = value;
  }
  return value ?? retainedRef.current;
}
