import { PlanVMark } from "@/components/planv-mark";

export function Logo({
  compact = false,
  tone = "dark",
  showTagline = true,
}: {
  compact?: boolean;
  tone?: "dark" | "light";
  showTagline?: boolean;
}) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-emerald-400 text-slate-950 shadow-lg shadow-emerald-950/20">
        <PlanVMark className="size-5" />
      </div>
      {!compact && (
        <div>
          <p className={`text-lg font-semibold tracking-tight ${tone === "dark" ? "text-white" : "text-slate-950"}`}>PlanV</p>
          {showTagline && (
            <p className={`text-xs ${tone === "dark" ? "text-slate-400" : "text-slate-500"}`}>Plan it. Own it. Win it.</p>
          )}
        </div>
      )}
    </div>
  );
}
