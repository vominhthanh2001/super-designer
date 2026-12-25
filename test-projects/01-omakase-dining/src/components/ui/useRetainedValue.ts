import { useRef } from 'react';

export function useRetainedValue<T>(value: T | null | undefined): T | null {
  const retainedRef = useRef<T | null>(null);
  if (value !== null && value !== undefined) {
    retainedRef.current = value;
  }
  return value ?? retainedRef.current;
}
