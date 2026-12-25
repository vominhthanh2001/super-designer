import type { ReactNode } from 'react';

interface PageTransitionProps {
  viewKey: string;
  children: ReactNode;
  className?: string;
}

export function PageTransition({ viewKey, children, className = '' }: PageTransitionProps) {
  return (
    <div key={viewKey} className={['page-enter', className].filter(Boolean).join(' ')}>
      {children}
    </div>
  );
}
