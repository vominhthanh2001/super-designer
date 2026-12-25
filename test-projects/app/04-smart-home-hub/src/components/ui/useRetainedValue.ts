import { useRef } from 'react';

/**
 * Retains the last non-null value so mounted exit animations on drawers/sheets
 * keep full intact content visible throughout the entire closing motion.
 */
export function useRetainedValue<T>(value: T | null): T | null {
  const retainedRef = useRef<T | null>(value);
  if (value !== null) {
    retainedRef.current = value;
  }
  return value ?? retainedRef.current;
}
