import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Clock3,
  History,
  Play,
  Plus,
  Repeat2,
} from "lucide-react";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { completionPercentage, isDueSoon, zonedDayBounds } from "@/lib/recurrence";
import { formatDate, titleCase } from "@/lib/format";
import { CategoryBadge } from "@/components/category-badge";
import { EmptyState } from "@/components/empty-state";
import { ProgressBar } from "@/components/progress-bar";
import { startRun } from "@/app/actions/planner";

export const metadata: Metadata = { title: "Dashboard" };
export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await requireUser();
  const { start: startOfToday, end: endOfToday } = zonedDayBounds(new Date(), user.timezone);

  const [activeRuns, completedToday, templates, recurrences, recentRuns, totalCompleted] = await Promise.all([
    prisma.checklistRun.findMany({
      where: { userId: user.id, status: "IN_PROGRESS" },
      include: {
        items: true,
        template: { include: { category: true } },
      },
      orderBy: { startedAt: "desc" },
    }),
    prisma.checklistRun.count({
      where: { userId: user.id, status: "COMPLETED", completedAt: { gte: startOfToday, lt: endOfToday } },
    }),
    prisma.checklistTemplate.findMany({
      where: { userId: user.id, archived: false },
      include: {
        category: true,
        _count: { select: { items: true } },
        recurrence: true,
      },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.recurrenceRule.findMany({
      where: { template: { userId: user.id, archived: false }, enabled: true },
      include: { template: { include: { category: true } } },
    }),
    prisma.checklistRun.findMany({
      where: { userId: user.id, status: "COMPLETED" },
      include: { template: { include: { category: true } } },
      orderBy: { completedAt: "desc" },
      take: 5,
    }),
    prisma.checklistRun.count({ where: { userId: user.id, status: "COMPLETED" } }),
  ]);

  const activeTemplateIds = new Set(activeRuns.map((run) => run.templateId));
  const dueReminders = recurrences.filter((rule) =>
    isDueSoon(rule.nextDueAt, rule.reminderDaysBefore, new Date(), user.timezone),
  );

  const availableTemplates = templates.filter((template) => !activeTemplateIds.has(template.id));
  const greetingName = user.name.split(" ")[0];
  const today = new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric" }).format(new Date());

  return (
    <div className="space-y-7">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-medium text-slate-500">{today}</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-950">Good to see you, {greetingName}.</h1>
          <p className="mt-2 text-sm text-slate-500">Here’s what needs your attention today.</p>
        </div>
        <Link href="/templates/new" className="btn-primary self-start sm:self-auto">
          <Plus className="size-4" /> New checklist
        </Link>
      </section>

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: "Active checklists", value: activeRuns.length, description: "In progress", icon: ClipboardList, color: "bg-blue-50 text-blue-600 ring-blue-100", valueColor: "text-blue-700" },
          { label: "Completed today", value: completedToday, description: completedToday > 0 ? "Nice work today" : "Ready when you are", icon: CheckCircle2, color: "bg-emerald-50 text-emerald-600 ring-emerald-100", valueColor: "text-emerald-700" },
          { label: "Due reminders", value: dueReminders.length, description: dueReminders.length > 0 ? "Needs attention" : "You’re all caught up", icon: CalendarClock, color: "bg-orange-50 text-orange-600 ring-orange-100", valueColor: "text-orange-700" },
          { label: "Total completed", value: totalCompleted, description: "All time", icon: History, color: "bg-violet-50 text-violet-600 ring-violet-100", valueColor: "text-violet-700" },
        ].map(({ label, value, description, icon: Icon, color, valueColor }) => (
          <div key={label} className="card stat group overflow-hidden p-4 transition duration-200 hover:-translate-y-0.5 hover:shadow-md sm:p-5">
            <p className="stat-title text-xs font-medium text-slate-500">{label}</p>
            <p className="stat-desc mt-1 text-[11px] text-slate-400">{description}</p>
            <div className="mt-4 flex items-center justify-between gap-3">
              <div className={`flex size-12 shrink-0 items-center justify-center rounded-2xl ring-1 ring-inset transition duration-200 group-hover:scale-105 sm:size-14 ${color}`}>
                <Icon className="size-6 sm:size-7" />
              </div>
              <p className={`stat-value text-right text-4xl font-semibold tracking-tight ${valueColor}`}>{value}</p>
            </div>
          </div>
        ))}
      </section>

      <div className="grid gap-6 xl:grid-cols-[1.55fr_1fr]">
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold tracking-tight">In progress</h2>
              <p className="text-sm text-slate-500">Continue where you left off.</p>
            </div>
            <span className="rounded-full bg-slate-200/70 px-2.5 py-1 text-xs font-semibold text-slate-600">{activeRuns.length}</span>
          </div>
          {activeRuns.length === 0 ? (
            <EmptyState
              icon={Play}
              title="No active checklists"
              description="Start a template below and your progress will appear here."
            />
          ) : (
            <div className="space-y-3">
              {activeRuns.map((run) => {
                const completed = run.items.filter((item) => item.status === "COMPLETED").length;
                const progress = completionPercentage(completed, run.items.length);
                return (
                  <Link key={run.id} href={`/runs/${run.id}`} className="card group block p-5 transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <div className="mb-2 flex flex-wrap items-center gap-2">
                          {run.template?.category && <CategoryBadge name={run.template.category.name} color={run.template.category.color} />}
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400"><Clock3 className="size-3" /> Started {formatDate(run.startedAt, user.timezone)}</span>
                        </div>
                        <h3 className="truncate font-semibold text-slate-900 group-hover:text-emerald-700">{run.title}</h3>
                        <p className="mt-1 text-sm text-slate-500">{completed} of {run.items.length} items completed</p>
                      </div>
                      <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-slate-950 text-white transition group-hover:bg-emerald-600"><ArrowRight className="size-4" /></div>
                    </div>
                    <div className="mt-4 flex items-center gap-3">
                      <ProgressBar value={progress} />
                      <span className="w-9 text-right text-xs font-semibold text-slate-600">{progress}%</span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        <section className="space-y-4">
          <div>
            <h2 className="text-lg font-semibold tracking-tight">Reminders</h2>
            <p className="text-sm text-slate-500">Upcoming and due maintenance.</p>
          </div>
          <div className="card divide-y divide-slate-100 overflow-hidden">
            {dueReminders.length === 0 ? (
              <div className="p-6 text-center">
                <CalendarClock className="mx-auto mb-3 size-7 text-slate-300" />
                <p className="text-sm font-medium text-slate-700">You’re all caught up</p>
                <p className="mt-1 text-xs text-slate-500">No reminders are due right now.</p>
              </div>
            ) : (
              dueReminders.map((rule) => {
                const dueLabel = formatDate(rule.nextDueAt, user.timezone);
                return (
                  <div key={rule.id} className="flex items-center gap-3 p-4">
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                      <Repeat2 className="size-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-slate-800">{rule.template.name}</p>
                      <p className="text-xs text-orange-600">{dueLabel}</p>
                    </div>
                    {!activeTemplateIds.has(rule.templateId) && (
                      <form action={startRun.bind(null, rule.templateId)}>
                        <button className="btn-secondary px-3 py-1.5 text-xs" type="submit">Start</button>
                      </form>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </section>
      </div>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold tracking-tight">Ready to start</h2>
            <p className="text-sm text-slate-500">Your reusable checklists.</p>
          </div>
          <Link href="/templates" className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-700 hover:text-emerald-800">View all <ArrowRight className="size-4" /></Link>
        </div>
        {templates.length === 0 ? (
          <EmptyState
            icon={ClipboardList}
            title="No checklists yet"
            description="Create your first reusable checklist to get started."
            action={<Link href="/templates/new" className="btn-primary"><Plus className="size-4" /> New checklist</Link>}
          />
        ) : availableTemplates.length === 0 ? (
          <div className="card p-6 text-sm text-slate-500">All available templates are already in progress.</div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {availableTemplates.slice(0, 6).map((template) => (
              <div key={template.id} className="card flex flex-col p-5">
                <div className="mb-3 flex items-center justify-between gap-2">
                  {template.category ? <CategoryBadge name={template.category.name} color={template.category.color} /> : <span />}
                  {template.recurrence?.enabled && <Repeat2 className="size-4 text-slate-400" />}
                </div>
                <h3 className="font-semibold text-slate-900">{template.name}</h3>
                <p className="mt-1 line-clamp-2 min-h-10 text-sm leading-5 text-slate-500">{template.description || `${template._count.items} checklist items`}</p>
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
                  <span className="text-xs font-medium text-slate-500">{template._count.items} items</span>
                  <form action={startRun.bind(null, template.id)}>
                    <button type="submit" className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:text-emerald-800"><Play className="size-3.5 fill-current" /> Start</button>
                  </form>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {recentRuns.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold tracking-tight">Recent history</h2>
            <Link href="/history" className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-700">View history <ArrowRight className="size-4" /></Link>
          </div>
          <div className="card divide-y divide-slate-100 overflow-hidden">
            {recentRuns.map((run) => (
              <Link key={run.id} href={`/runs/${run.id}`} className="flex items-center gap-3 p-4 transition hover:bg-slate-50">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600"><CheckCircle2 className="size-4" /></div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-slate-800">{run.title}</p>
                  <p className="text-xs text-slate-500">{run.template?.category ? `${run.template.category.name} · ` : ""}{run.completedAt ? formatDate(run.completedAt, user.timezone) : ""}</p>
                </div>
                <span className="hidden text-xs font-medium text-slate-400 sm:block">{titleCase(run.status)}</span>
                <ArrowRight className="size-4 text-slate-300" />
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
