import React from 'react';

export interface PageTransitionProps {
  transitionKey: string;
  children: React.ReactNode;
  className?: string;
}

/**
 * Crisp coding-terminal view switch: zero float, snappy GPU settle.
 */
export const PageTransition: React.FC<PageTransitionProps> = ({
  transitionKey,
  children,
  className = '',
}) => {
  return (
    <div key={transitionKey} className={`reveal-fade ${className}`}>
      {children}
    </div>
  );
};
