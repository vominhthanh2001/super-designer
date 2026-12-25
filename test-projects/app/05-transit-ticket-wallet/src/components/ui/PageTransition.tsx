import React from 'react';

interface PageTransitionProps {
  transitionKey: string;
  children: React.ReactNode;
  className?: string;
}

export const PageTransition: React.FC<PageTransitionProps> = ({
  transitionKey,
  children,
  className = '',
}) => {
  return (
    <div key={transitionKey} className={`page-settle ${className}`}>
      {children}
    </div>
  );
};
