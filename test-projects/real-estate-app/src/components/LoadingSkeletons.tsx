import { Skeleton } from './ui';

export function PropertyCardSkeleton() {
  return (
    <div
      className="rounded-card border border-hairline bg-surface overflow-hidden"
      aria-hidden="true"
    >
      <div className="aspect-[4/3] w-full skeleton-shimmer rounded-none" />
      <div className="p-3.5 space-y-2.5">
        <div className="flex items-baseline justify-between gap-2">
          <Skeleton className="h-5 w-24" />
          <Skeleton className="h-4 w-20" />
        </div>
        <div className="space-y-1.5">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
        </div>
        <div className="pt-1 flex items-center gap-2">
          <Skeleton className="h-3.5 w-16" />
          <Skeleton className="h-3.5 w-12" />
          <Skeleton className="h-3.5 w-24" />
        </div>
        <div className="pt-2 border-t border-hairline flex items-center justify-between">
          <Skeleton className="h-3.5 w-28" />
          <Skeleton className="h-7 w-20 rounded-[6px]" />
        </div>
      </div>
    </div>
  );
}

export function FeedSkeletonGrid() {
  return (
    <div
      className="grid grid-cols-1 sm:grid-cols-2 gap-4"
      aria-busy="true"
      aria-label="Đang tải danh sách bất động sản"
    >
      {Array.from({ length: 6 }).map((_, i) => (
        <PropertyCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function MapSkeleton() {
  return (
    <div
      className="relative h-full min-h-[380px] w-full rounded-card border border-hairline bg-[#EFEDE6] overflow-hidden"
      aria-busy="true"
      aria-label="Đang tải bản đồ vị trí"
    >
      <div className="absolute inset-0 skeleton-shimmer opacity-50 rounded-none" />
      <div className="absolute top-3 left-3 flex gap-1.5">
        <Skeleton className="h-8 w-20 rounded-input" />
        <Skeleton className="h-8 w-20 rounded-input" />
        <Skeleton className="h-8 w-20 rounded-input" />
      </div>
      <div className="absolute top-[30%] left-[28%]">
        <Skeleton className="h-7 w-16 rounded-full" />
      </div>
      <div className="absolute top-[46%] left-[54%]">
        <Skeleton className="h-7 w-16 rounded-full" />
      </div>
      <div className="absolute top-[64%] left-[40%]">
        <Skeleton className="h-7 w-16 rounded-full" />
      </div>
    </div>
  );
}
