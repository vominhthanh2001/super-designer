import React from 'react';

interface PageTransitionProps {
  viewKey: string;
  className?: string;
  children: React.ReactNode;
}

export const PageTransition: React.FC<PageTransitionProps> = ({
  viewKey,
  className = '',
  children,
}) => {
  return (
    <div key={viewKey} className={`page-fade ${className}`}>
      {children}
    </div>
  );
};
