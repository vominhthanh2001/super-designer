import React from 'react';

interface PageTransitionProps {
  stageKey: string;
  className?: string;
  children: React.ReactNode;
}

export const PageTransition: React.FC<PageTransitionProps> = ({
  stageKey,
  className = '',
  children,
}) => {
  return (
    <div key={stageKey} className={`page-stage-enter ${className}`}>
      {children}
    </div>
  );
};
