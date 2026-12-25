import { useRef } from 'react';

/**
 * Retains the last non-null value so closing modals/drawers keep intact content
 * throughout their entire mounted exit animation (zero empty-shell flash).
 */
export function useRetainedValue<T>(value: T | null): T | null {
  const lastRef = useRef<T | null>(value);
  if (value !== null) {
    lastRef.current = value;
  }
  return value ?? lastRef.current;
}
