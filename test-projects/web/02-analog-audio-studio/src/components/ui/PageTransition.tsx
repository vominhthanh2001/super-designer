import type { ReactNode } from 'react';

interface PageTransitionProps {
  as?: 'div' | 'tbody';
  className?: string;
  children: ReactNode;
}

/**
 * Quiet functional view/filter transition (130ms opacity + <=3px settle, zero lateral slide).
 * Use inside Tier 2 Core Functional zones; reserve RevealRegion for Tier 1 Showcase zones.
 */
export function PageTransition({
  as: Tag = 'div',
  className = '',
  children,
}: PageTransitionProps) {
  return <Tag className={`page-transition ${className}`}>{children}</Tag>;
}
