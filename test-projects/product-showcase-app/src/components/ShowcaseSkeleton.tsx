import { Skeleton } from './ui/Skeleton';

export function ShowcaseSkeleton() {
  return (
    <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-12" aria-label="Đang tải dữ liệu sản phẩm">
      {/* Hero Skeleton matching exact proportions */}
      <div className="space-y-6">
        <div className="flex flex-col gap-3 max-w-[680px]">
          <Skeleton className="h-4 w-44" />
          <Skeleton className="h-10 sm:h-12 w-full" />
          <Skeleton className="h-5 w-3/4" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-11 w-32" />
          <Skeleton className="h-11 w-36" />
          <Skeleton className="h-11 w-36" />
        </div>
        <div className="rounded-card border border-line bg-surface overflow-hidden">
          <Skeleton className="aspect-[16/10] sm:aspect-[16/9] w-full rounded-none" />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 p-3 sm:p-4 border-t border-line">
            <Skeleton className="h-[52px]" />
            <Skeleton className="h-[52px]" />
            <Skeleton className="h-[52px]" />
            <Skeleton className="h-[52px]" />
          </div>
        </div>
      </div>

      {/* Configurator Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-8 border-t border-line">
        <div className="lg:col-span-8 space-y-4">
          <Skeleton className="h-7 w-56" />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Skeleton className="h-[92px] rounded-card" />
            <Skeleton className="h-[92px] rounded-card" />
            <Skeleton className="h-[92px] rounded-card" />
          </div>
          <Skeleton className="h-[220px] rounded-card" />
        </div>
        <div className="lg:col-span-4">
          <Skeleton className="h-[340px] rounded-card" />
        </div>
      </div>
    </div>
  );
}
