import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CheckCircle2, History, Search } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { CategoryBadge } from "@/components/category-badge";
import { EmptyState } from "@/components/empty-state";

export const metadata: Metadata = { title: "History" };
export const dynamic = "force-dynamic";

const PAGE_SIZE = 20;

export default async function HistoryPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const user = await requireUser();
  const { q, page } = await searchParams;
  const query = q?.trim();
  const requestedPage = Number(page ?? "1");
  const currentPage = Number.isFinite(requestedPage) && requestedPage > 0
    ? Math.floor(requestedPage)
    : 1;

  const where = {
    userId: user.id,
    status: "COMPLETED" as const,
    ...(query ? { title: { contains: query, mode: "insensitive" as const } } : {}),
  };

  const [totalRuns, completedItems] = await Promise.all([
    prisma.checklistRun.count({ where }),
    prisma.runItem.count({ where: { run: { userId: user.id, status: "COMPLETED" } } }),
  ]);

  const totalPages = Math.max(1, Math.ceil(totalRuns / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const runs = await prisma.checklistRun.findMany({
    where,
    include: {
      template: { include: { category: true } },
      _count: { select: { items: true } },
    },
    orderBy: { completedAt: "desc" },
    skip: (safePage - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
  });

  function pageHref(targetPage: number) {
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    params.set("page", String(targetPage));
    return `/history?${params.toString()}`;
  }

  return (
    <div className="space-y-7">
      <section>
        <p className="text-sm font-medium text-emerald-700">Your track record</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">History</h1>
        <p className="mt-2 text-sm text-slate-500">Review completed checklists and item notes.</p>
      </section>

      <div className="grid grid-cols-2 gap-3 sm:max-w-lg">
        <div className="card p-5"><p className="text-2xl font-semibold">{totalRuns}</p><p className="mt-1 text-xs text-slate-500">Completed runs{query ? " found" : ""}</p></div>
        <div className="card p-5"><p className="text-2xl font-semibold">{completedItems}</p><p className="mt-1 text-xs text-slate-500">Items completed</p></div>
      </div>

      <form className="relative max-w-md">
        <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
        <input name="q" defaultValue={query} className="field pl-10" placeholder="Search completed checklists…" aria-label="Search history" />
      </form>

      {runs.length === 0 ? (
        <EmptyState
          icon={History}
          title={query ? "No matching history" : "No completed checklists yet"}
          description={query ? "Try a different search term." : "Finish a checklist and it will be saved here with its item notes."}
          action={!query ? <Link href="/" className="btn-primary">Go to dashboard</Link> : undefined}
        />
      ) : (
        <div className="card divide-y divide-slate-100 overflow-hidden">
          {runs.map((run) => (
            <Link key={run.id} href={`/runs/${run.id}`} className="group flex items-center gap-3 p-4 transition hover:bg-slate-50 sm:gap-4 sm:p-5">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600"><CheckCircle2 className="size-5" /></div>
              <div className="min-w-0 flex-1">
                <div className="mb-1 flex flex-wrap items-center gap-2">
                  {run.template?.category && <CategoryBadge name={run.template.category.name} color={run.template.category.color} />}
                  <span className="text-[11px] text-slate-400">{formatDate(run.completedAt, user.timezone)}</span>
                </div>
                <h2 className="truncate text-sm font-semibold text-slate-900 group-hover:text-emerald-700">{run.title}</h2>
                <p className="mt-1 text-xs text-slate-500">{run._count.items} items completed</p>
              </div>
              <ArrowRight className="size-4 shrink-0 text-slate-300 group-hover:text-emerald-600" />
            </Link>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <nav className="flex items-center justify-between gap-3" aria-label="History pagination">
          {safePage > 1 ? (
            <Link href={pageHref(safePage - 1)} className="btn-secondary"><ArrowLeft className="size-4" /> Previous</Link>
          ) : <span />}
          <span className="text-xs font-medium text-slate-500">Page {safePage} of {totalPages}</span>
          {safePage < totalPages ? (
            <Link href={pageHref(safePage + 1)} className="btn-secondary">Next <ArrowRight className="size-4" /></Link>
          ) : <span />}
        </nav>
      )}
    </div>
  );
}
