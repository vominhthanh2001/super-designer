interface SkeletonBlockProps {
  className?: string;
}

export function SkeletonBlock({ className = 'h-4 w-full' }: SkeletonBlockProps) {
  return <div className={`shimmer-bar rounded-lg ${className}`} aria-hidden="true" />;
}
