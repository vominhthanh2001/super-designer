import React, { useEffect, useRef } from 'react';

interface PageTransitionProps {
  transitionKey: string;
  skipInitial?: boolean;
  className?: string;
  children: React.ReactNode;
}

export const PageTransition: React.FC<PageTransitionProps> = ({
  transitionKey,
  skipInitial = false,
  className = '',
  children,
}) => {
  const initialKeyRef = useRef(transitionKey);
  const hasMountedRef = useRef(false);

  useEffect(() => {
    hasMountedRef.current = true;
  }, []);

  const shouldAnimate =
    !skipInitial || hasMountedRef.current || transitionKey !== initialKeyRef.current;

  return (
    <div
      key={transitionKey}
      className={`${shouldAnimate ? 'page-transition-enter' : ''} ${className}`}
    >
      {children}
    </div>
  );
};
