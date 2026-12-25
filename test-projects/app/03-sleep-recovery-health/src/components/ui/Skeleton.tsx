interface SkeletonProps {
  className?: string;
}

export function SkeletonBlock({ className = '' }: SkeletonProps) {
  return <div aria-hidden="true" className={`shimmer-surface rounded-xl ${className}`} />;
}

export function SyncingFeedSkeleton() {
  return (
    <div className="space-y-3.5" aria-busy="true" aria-label="Đang cập nhật dữ liệu từ vòng tay">
      {/* Verdict-First Hero geometry match */}
      <div className="rounded-2xl bg-surface border border-line p-4 specular-top space-y-3.5">
        <div className="flex items-center justify-between">
          <SkeletonBlock className="h-4 w-28 rounded-md" />
          <SkeletonBlock className="h-6 w-28 rounded-full" />
        </div>
        <div className="space-y-2">
          <SkeletonBlock className="h-7 w-4/5 rounded-md" />
          <SkeletonBlock className="h-4 w-full rounded-md" />
        </div>
        <SkeletonBlock className="h-10 w-full rounded-xl" />
        <div className="grid grid-cols-3 gap-2">
          <SkeletonBlock className="h-12 w-full rounded-xl" />
          <SkeletonBlock className="h-12 w-full rounded-xl" />
          <SkeletonBlock className="h-12 w-full rounded-xl" />
        </div>
      </div>

      {/* Sleep story card geometry match */}
      <div className="rounded-2xl bg-surface border border-line p-4 specular-top space-y-3">
        <div className="space-y-1.5">
          <SkeletonBlock className="h-5 w-48 rounded-md" />
          <SkeletonBlock className="h-3.5 w-32 rounded-md" />
        </div>
        <SkeletonBlock className="h-[164px] w-full rounded-xl" />
      </div>

      {/* Habit rows geometry match */}
      <div className="rounded-2xl bg-surface border border-line p-4 specular-top space-y-2.5">
        <SkeletonBlock className="h-5 w-40 rounded-md" />
        <SkeletonBlock className="h-[54px] w-full rounded-xl" />
        <SkeletonBlock className="h-[54px] w-full rounded-xl" />
      </div>
    </div>
  );
}
