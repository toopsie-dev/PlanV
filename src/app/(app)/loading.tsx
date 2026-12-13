export default function Loading() {
  return (
    <div className="space-y-6" aria-label="Loading planner">
      <div className="h-20 animate-pulse rounded-3xl bg-slate-200/60" />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[0, 1, 2, 3].map((item) => <div key={item} className="h-32 animate-pulse rounded-3xl bg-slate-200/60" />)}
      </div>
      <div className="h-72 animate-pulse rounded-3xl bg-slate-200/60" />
    </div>
  );
}
