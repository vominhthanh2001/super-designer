import { useRef } from 'react';

/**
 * Retains the last non-nullish value so mounted overlay exit transitions
 * animate intact content in one motion instead of collapsing an empty shell.
 */
export function useRetainedValue<T>(value: T | null | undefined): T | null {
  const retainedRef = useRef<T | null>(null);
  if (value !== null && value !== undefined) {
    retainedRef.current = value;
  }
  return value ?? retainedRef.current;
}
