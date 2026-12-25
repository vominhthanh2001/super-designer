/** Geometry-matched GPU translateX skeleton mirroring actual canvas nodes & bottom console. */
export function CanvasSkeleton() {
  return (
    <div className="absolute inset-0 p-6 flex items-center justify-center overflow-hidden">
      <div className="w-full max-w-[960px] flex items-center gap-10">
        {[0, 1, 2].map((col) => (
          <div key={col} className="flex flex-col gap-6 flex-1 min-w-[190px]">
            {(col === 2 ? [0, 1] : [0]).map((row) => (
              <div
                key={row}
                className="rounded-lg border border-line bg-surface p-3 space-y-2.5 h-[88px]"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="skeleton-track h-4 w-3/4 rounded" />
                  <div className="skeleton-track h-5 w-12 rounded-full" />
                </div>
                <div className="skeleton-track h-3 w-1/2 rounded" />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function ConsoleRowsSkeleton() {
  return (
    <div className="p-3 space-y-2">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="flex items-center gap-3 h-9 px-2">
          <div className="skeleton-track h-3.5 w-20 rounded shrink-0" />
          <div className="skeleton-track h-3.5 flex-1 rounded" />
          <div className="skeleton-track h-3.5 w-16 rounded shrink-0" />
          <div className="skeleton-track h-5 w-16 rounded-full shrink-0" />
        </div>
      ))}
    </div>
  );
}
