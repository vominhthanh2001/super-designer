import { cn } from './cn';

export interface SkeletonProps {
  className?: string;
  tone?: 'light' | 'dark';
}

export function Skeleton({ className, tone = 'light' }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn('skeleton-shimmer rounded-[6px]', tone === 'dark' && 'skeleton-dark', className)}
    />
  );
}
