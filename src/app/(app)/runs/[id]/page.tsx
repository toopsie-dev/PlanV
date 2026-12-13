import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock3,
  Save,
} from "lucide-react";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { completionPercentage } from "@/lib/recurrence";
import { formatDate, titleCase } from "@/lib/format";
import { CategoryBadge } from "@/components/category-badge";
import { ProgressBar } from "@/components/progress-bar";
import { completeRun, saveRunItemNotes, setRunItemStatus } from "@/app/actions/planner";

export const metadata: Metadata = { title: "Checklist run" };
export const dynamic = "force-dynamic";

export default async function RunPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string; success?: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const query = await searchParams;
  const run = await prisma.checklistRun.findFirst({
    where: { id, userId: user.id },
    include: {
      items: { orderBy: { position: "asc" } },
      template: { include: { category: true } },
    },
  });
  if (!run) notFound();

  const completed = run.items.filter((item) => item.status === "COMPLETED").length;
  const progress = completionPercentage(completed, run.items.length);
  const isCompleted = run.status === "COMPLETED";

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <Link href="/" className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900"><ArrowLeft className="size-4" /> Back to dashboard</Link>

      {query.error === "complete-all" && <p role="alert" className="rounded-xl border border-orange-200 bg-orange-50 px-4 py-3 text-sm text-orange-800">Complete every checklist item before finishing this run.</p>}
      {query.success && <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{query.success === "completed" ? "Checklist completed and saved to history." : "Changes saved."}</p>}

      <section className="card p-5 sm:p-7">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-start">
          <div>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              {run.template?.category && <CategoryBadge name={run.template.category.name} color={run.template.category.color} />}
              <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${isCompleted ? "bg-emerald-50 text-emerald-700" : "bg-orange-50 text-orange-700"}`}>
                {isCompleted ? <CheckCircle2 className="size-3" /> : <Clock3 className="size-3" />}
                {titleCase(run.status)}
              </span>
            </div>
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{run.title}</h1>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1.5"><CalendarDays className="size-3.5" /> Started {formatDate(run.startedAt, user.timezone)}</span>
              {run.completedAt && <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="size-3.5" /> Finished {formatDate(run.completedAt, user.timezone)}</span>}
            </div>
          </div>
          <div className="w-full lg:max-w-xs">
            <div className="mb-2 flex items-center justify-between text-sm"><span className="font-medium text-slate-600">Overall progress</span><span className="font-semibold text-slate-900">{progress}%</span></div>
            <ProgressBar value={progress} tone={isCompleted ? "emerald" : "orange"} />
            <p className="mt-2 text-xs text-slate-500">{completed} of {run.items.length} items complete</p>
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <section className="space-y-3">
          <h2 className="text-lg font-semibold tracking-tight">Checklist</h2>
          {run.items.map((item, index) => (
            <article key={item.id} className={`card p-4 transition sm:p-5 ${item.status === "COMPLETED" ? "border-emerald-200 bg-emerald-50/30" : ""}`}>
              <div className="flex items-start gap-3">
                <form action={setRunItemStatus} className="pt-0.5">
                  <input type="hidden" name="itemId" value={item.id} />
                  <input type="hidden" name="status" value={item.status === "COMPLETED" ? "PENDING" : "COMPLETED"} />
                  <button type="submit" disabled={isCompleted} aria-label={item.status === "COMPLETED" ? `Mark ${item.label} pending` : `Complete ${item.label}`} className={`flex size-7 items-center justify-center rounded-full border-2 transition disabled:cursor-default ${item.status === "COMPLETED" ? "border-emerald-600 bg-emerald-600 text-white" : "border-slate-300 text-transparent hover:border-emerald-500 hover:text-emerald-500"}`}>
                    <Check className="size-4" strokeWidth={3} />
                  </button>
                </form>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Item {index + 1}</p>
                      <h3 className={`mt-0.5 text-sm font-semibold sm:text-base ${item.status === "COMPLETED" ? "text-slate-500 line-through decoration-emerald-500/50" : "text-slate-900"}`}>{item.label}</h3>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      {item.status === "PENDING" && !isCompleted && (
                        <form action={setRunItemStatus}>
                          <input type="hidden" name="itemId" value={item.id} />
                          <input type="hidden" name="status" value="IN_PROGRESS" />
                          <button type="submit" className="text-[11px] font-semibold text-blue-600 hover:text-blue-800">Start</button>
                        </form>
                      )}
                      <span className={`rounded-full px-2 py-1 text-[10px] font-semibold ${item.status === "COMPLETED" ? "bg-emerald-100 text-emerald-700" : item.status === "IN_PROGRESS" ? "bg-blue-50 text-blue-700" : "bg-slate-100 text-slate-500"}`}>{titleCase(item.status)}</span>
                    </div>
                  </div>
                  {isCompleted ? (
                    item.notes && <p className="mt-3 rounded-xl bg-slate-50 p-3 text-sm leading-6 text-slate-600">{item.notes}</p>
                  ) : (
                    <details className="group mt-3">
                      <summary className="cursor-pointer text-xs font-medium text-slate-400 hover:text-slate-700">{item.notes ? "View / edit note" : "Add a note"}</summary>
                      <form action={saveRunItemNotes} className="mt-3 space-y-2">
                        <input type="hidden" name="itemId" value={item.id} />
                        <textarea name="notes" rows={2} maxLength={4000} defaultValue={item.notes ?? ""} className="field text-sm" placeholder="Add observations, measurements, or reminders…" />
                        <button type="submit" className="btn-secondary px-3 py-1.5 text-xs"><Save className="size-3" /> Save note</button>
                      </form>
                    </details>
                  )}
                </div>
              </div>
            </article>
          ))}
        </section>

        <aside className="space-y-5">
          {!isCompleted && (
            <div className="rounded-3xl bg-slate-950 p-5 text-white">
              <h2 className="font-semibold">Finish checklist</h2>
              <p className="mt-1 text-sm leading-6 text-slate-400">Once every item is complete, save this run to your history.</p>
              <form action={completeRun.bind(null, run.id)} className="mt-4">
                <button type="submit" className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-400 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-emerald-300"><CheckCircle2 className="size-4" /> Complete checklist</button>
              </form>
            </div>
          )}

        </aside>
      </div>
    </div>
  );
}
