/** Geometry-matched skeleton mirroring the PULSE GRID control-room layout (CLS < 0.05). */
export function BoardSkeleton() {
  return (
    <div className="space-y-4" role="status" aria-label="Đang tải dữ liệu telemetry">
      {/* Inline summary strip skeleton */}
      <div className="grid grid-cols-2 sm:grid-cols-5 rounded-lg border border-line bg-surface divide-y sm:divide-y-0 sm:divide-x divide-line">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="px-4 py-3 space-y-2">
            <div className="h-3 w-20 rounded skeleton-track" />
            <div className="h-5 w-24 rounded skeleton-track" />
          </div>
        ))}
      </div>

      {/* Primary split stage skeleton */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <div className="xl:col-span-4 space-y-4">
          <div className="rounded-lg border border-line bg-surface p-4 space-y-3 h-[340px]">
            <div className="h-4 w-36 rounded skeleton-track" />
            <div className="h-[200px] w-full rounded skeleton-track" />
            <div className="grid grid-cols-3 gap-2">
              <div className="h-7 rounded skeleton-track" />
              <div className="h-7 rounded skeleton-track" />
              <div className="h-7 rounded skeleton-track" />
            </div>
          </div>
          <div className="rounded-lg border border-line bg-surface p-4 space-y-3 h-[260px]">
            <div className="h-9 w-full rounded skeleton-track" />
            <div className="h-10 w-full rounded skeleton-track" />
            <div className="h-24 w-full rounded skeleton-track" />
          </div>
        </div>
        <div className="xl:col-span-8 rounded-lg border border-line bg-surface p-4 space-y-3 h-[616px]">
          <div className="flex items-center justify-between">
            <div className="h-4 w-44 rounded skeleton-track" />
            <div className="h-4 w-32 rounded skeleton-track" />
          </div>
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-[112px] w-full rounded skeleton-track" />
          ))}
          <div className="h-[58px] w-full rounded skeleton-track" />
        </div>
      </div>

      {/* Table skeleton */}
      <div className="rounded-lg border border-line bg-surface overflow-hidden">
        <div className="h-14 border-b border-line px-4 flex items-center justify-between gap-3">
          <div className="h-9 w-56 rounded skeleton-track" />
          <div className="h-9 w-40 rounded skeleton-track" />
        </div>
        <div className="divide-y divide-line">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-[52px] px-4 flex items-center gap-4">
              <div className="h-4 w-5 rounded skeleton-track" />
              <div className="h-4 w-52 rounded skeleton-track" />
              <div className="h-4 w-28 rounded skeleton-track hidden sm:block" />
              <div className="h-4 w-16 rounded skeleton-track ml-auto" />
              <div className="h-6 w-20 rounded-full skeleton-track" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
