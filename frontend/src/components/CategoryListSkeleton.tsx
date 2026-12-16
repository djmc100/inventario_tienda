export function CategoryListSkeleton() {
  return (
    <div className="space-y-3">
      {[1, 2, 3].map((i) => (
        <div key={i} className="flex items-center justify-between rounded-lg border border-slate-100 bg-white p-4 shadow-sm">
          <div className="h-5 w-32 animate-pulse rounded bg-slate-200" />
          <div className="flex gap-2">
            <div className="h-8 w-20 animate-pulse rounded bg-slate-200" />
            <div className="h-8 w-20 animate-pulse rounded bg-slate-200" />
          </div>
        </div>
      ))}
    </div>
  );
}