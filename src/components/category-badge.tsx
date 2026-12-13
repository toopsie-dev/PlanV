const colors: Record<string, string> = {
  blue: "bg-blue-50 text-blue-700 ring-blue-100",
  violet: "bg-violet-50 text-violet-700 ring-violet-100",
  orange: "bg-orange-50 text-orange-700 ring-orange-100",
  emerald: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  rose: "bg-rose-50 text-rose-700 ring-rose-100",
  slate: "bg-slate-100 text-slate-600 ring-slate-200",
  indigo: "bg-indigo-50 text-indigo-700 ring-indigo-100",
};

export function CategoryBadge({ name, color = "slate" }: { name: string; color?: string }) {
  return (
    <span className={`badge badge-sm h-auto min-h-6 border-0 px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset ${colors[color] ?? colors.slate}`}>
      {name}
    </span>
  );
}
