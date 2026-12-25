import { useRef } from 'react';

/**
 * Retains the last non-null value so data-driven modals/drawers render
 * their full intact content throughout their mounted exit transition.
 */
export function useRetainedValue<T>(value: T | null | undefined): T | null {
  const lastRef = useRef<T | null>(value ?? null);
  if (value !== null && value !== undefined) {
    lastRef.current = value;
  }
  return value ?? lastRef.current;
}
