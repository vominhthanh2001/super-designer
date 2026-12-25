interface SkeletonProps {
  className?: string;
}

export function SkeletonBlock({ className = '' }: SkeletonProps) {
  return <div aria-hidden="true" className={`shimmer-surface rounded-xl ${className}`} />;
}

export function SyncingFeedSkeleton() {
  return (
    <div className="space-y-3.5" aria-busy="true" aria-label="Đang đồng bộ dữ liệu sinh trắc học">
      {/* Readiness summary geometry match */}
      <div className="rounded-2xl bg-surface border border-line p-4 specular-top">
        <div className="flex items-center gap-4">
          <SkeletonBlock className="h-[88px] w-[88px] rounded-full shrink-0" />
          <div className="flex-1 space-y-2.5">
            <SkeletonBlock className="h-4 w-28 rounded-md" />
            <SkeletonBlock className="h-3.5 w-full rounded-md" />
            <SkeletonBlock className="h-3.5 w-4/5 rounded-md" />
          </div>
        </div>
      </div>

      {/* Hypnogram / Chart geometry match */}
      <div className="rounded-2xl bg-surface border border-line p-4 specular-top space-y-3">
        <div className="flex items-center justify-between">
          <SkeletonBlock className="h-4 w-36 rounded-md" />
          <SkeletonBlock className="h-4 w-24 rounded-md" />
        </div>
        <SkeletonBlock className="h-[172px] w-full rounded-xl" />
      </div>

      {/* Habit rows geometry match */}
      <div className="rounded-2xl bg-surface border border-line p-4 specular-top space-y-2.5">
        <SkeletonBlock className="h-4 w-40 rounded-md" />
        <SkeletonBlock className="h-[52px] w-full rounded-xl" />
        <SkeletonBlock className="h-[52px] w-full rounded-xl" />
        <SkeletonBlock className="h-[52px] w-full rounded-xl" />
      </div>
    </div>
  );
}
