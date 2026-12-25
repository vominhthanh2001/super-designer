import React, { useEffect, useState } from 'react';

interface PageTransitionProps {
  transitionKey: string;
  children: React.ReactNode;
  className?: string;
}

/**
 * Quiet Read-mode issue transition (140ms pure opacity fade, 0 lateral slide).
 */
export const PageTransition: React.FC<PageTransitionProps> = ({
  transitionKey,
  children,
  className = '',
}) => {
  const [entered, setEntered] = useState(true);

  useEffect(() => {
    setEntered(false);
    const raf = window.requestAnimationFrame(() => {
      setEntered(true);
    });
    return () => window.cancelAnimationFrame(raf);
  }, [transitionKey]);

  return (
    <div
      className={`transition-opacity duration-150 ease-[cubic-bezier(0.25,1,0.5,1)] ${
        entered ? 'opacity-100' : 'opacity-0'
      } ${className}`}
    >
      {children}
    </div>
  );
};
