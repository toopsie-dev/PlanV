import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CalendarDays, Pencil, Play, Repeat2 } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatDate, titleCase } from "@/lib/format";
import { CategoryBadge } from "@/components/category-badge";
import { startRun } from "@/app/actions/planner";
import { ArchiveTemplateButton } from "@/components/archive-template-button";

export const metadata: Metadata = { title: "Checklist details" };
export const dynamic = "force-dynamic";

export default async function TemplateDetailPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ success?: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const query = await searchParams;
  const template = await prisma.checklistTemplate.findFirst({
    where: { id, userId: user.id, archived: false },
    include: {
      category: true,
      items: { orderBy: { position: "asc" } },
      recurrence: true,
      runs: { orderBy: { startedAt: "desc" }, take: 5 },
    },
  });
  if (!template) notFound();
  const activeRun = template.runs.find((run) => run.status === "IN_PROGRESS");

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <Link href="/templates" className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900"><ArrowLeft className="size-4" /> Back to templates</Link>
      {query.success && <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">Checklist saved successfully.</p>}

      <section className="card overflow-hidden">
        <div className="border-b border-slate-100 p-5 sm:p-7">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
            <div>
              <div className="mb-3 flex items-center gap-2">
                {template.category && <CategoryBadge name={template.category.name} color={template.category.color} />}
                {template.recurrence?.enabled && <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-400"><Repeat2 className="size-3.5" /> Recurring</span>}
              </div>
              <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{template.name}</h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">{template.description || "No description provided."}</p>
            </div>
            <div className="flex shrink-0 gap-2">
              <Link href={`/templates/${id}/edit`} className="btn-secondary"><Pencil className="size-4" /> Edit</Link>
              {activeRun ? (
                <Link href={`/runs/${activeRun.id}`} className="btn-primary">Continue <ArrowRight className="size-4" /></Link>
              ) : (
                <form action={startRun.bind(null, id)}><button type="submit" className="btn-emerald"><Play className="size-4 fill-current" /> Start checklist</button></form>
              )}
            </div>
          </div>
        </div>
        <div className="grid gap-6 p-5 sm:p-7 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <h2 className="mb-4 font-semibold text-slate-900">Checklist items <span className="ml-1 text-sm font-normal text-slate-400">({template.items.length})</span></h2>
            <ol className="space-y-2.5">
              {template.items.map((item, index) => (
                <li key={item.id} className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50/60 px-4 py-3">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-white text-xs font-semibold text-slate-500 ring-1 ring-slate-200">{index + 1}</span>
                  <span className="text-sm font-medium text-slate-700">{item.label}</span>
                </li>
              ))}
            </ol>
          </div>
          <aside className="space-y-4">
            <div className="rounded-2xl bg-slate-950 p-5 text-white">
              <h2 className="text-sm font-semibold">Schedule</h2>
              {template.recurrence?.enabled ? (
                <div className="mt-4 space-y-3 text-sm">
                  <div className="flex items-center gap-2 text-slate-300">
                    <CalendarDays className="size-4 text-emerald-400" />
                    {`${titleCase(template.recurrence.frequency)} · every ${template.recurrence.interval}`}
                  </div>
                  {template.recurrence.nextDueAt && <p className="text-xs text-slate-400">Next due: {formatDate(template.recurrence.nextDueAt, user.timezone)}</p>}
                  <p className="text-xs text-slate-400">Reminder: {template.recurrence.reminderDaysBefore} day(s) before due</p>
                </div>
              ) : <p className="mt-2 text-sm leading-6 text-slate-400">No repeat schedule. Start this checklist whenever you need it.</p>}
            </div>
            <div className="rounded-2xl border border-slate-200 p-5">
              <h2 className="text-sm font-semibold text-slate-900">Recent runs</h2>
              {template.runs.length === 0 ? <p className="mt-2 text-sm text-slate-500">No runs yet.</p> : (
                <div className="mt-3 space-y-2">
                  {template.runs.map((run) => <Link key={run.id} href={`/runs/${run.id}`} className="flex items-center justify-between rounded-xl px-2 py-2 text-sm hover:bg-slate-50"><span className="text-slate-600">{formatDate(run.startedAt, user.timezone)}</span><span className={run.status === "COMPLETED" ? "text-xs font-medium text-emerald-600" : "text-xs font-medium text-orange-600"}>{titleCase(run.status)}</span></Link>)}
                </div>
              )}
            </div>
            <ArchiveTemplateButton templateId={id} name={template.name} />
          </aside>
        </div>
      </section>
    </div>
  );
}
