import React from 'react';

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  rounded?: 'sm' | 'md' | 'full';
}

const ROUND_MAP = {
  sm: 'rounded-[4px]',
  md: 'rounded-input',
  full: 'rounded-full',
};

export function Skeleton({ rounded = 'md', className = '', ...rest }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={`skeleton-shimmer ${ROUND_MAP[rounded]} ${className}`}
      {...rest}
    />
  );
}
