import type { Metadata } from "next";
import Link from "next/link";
import { ArchiveRestore, ClipboardList, Pencil, Play, Plus, Repeat2 } from "lucide-react";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { CategoryBadge } from "@/components/category-badge";
import { EmptyState } from "@/components/empty-state";
import { createCategory, restoreTemplate, startRun } from "@/app/actions/planner";

export const metadata: Metadata = { title: "Templates" };
export const dynamic = "force-dynamic";

export default async function TemplatesPage({ searchParams }: { searchParams: Promise<{ success?: string; error?: string }> }) {
  const user = await requireUser();
  const params = await searchParams;
  const [templates, categories] = await Promise.all([
    prisma.checklistTemplate.findMany({
      where: { userId: user.id },
      include: {
        category: true,
        items: { orderBy: { position: "asc" } },
        recurrence: true,
        runs: { where: { status: "IN_PROGRESS" }, select: { id: true }, take: 1 },
      },
      orderBy: [{ category: { name: "asc" } }, { updatedAt: "desc" }],
    }),
    prisma.category.findMany({ where: { userId: user.id }, orderBy: { name: "asc" } }),
  ]);

  const activeTemplates = templates.filter((template) => !template.archived);
  const archivedTemplates = templates.filter((template) => template.archived);

  return (
    <div className="space-y-7">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-medium text-emerald-700">Reusable checklists</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">Templates</h1>
          <p className="mt-2 text-sm text-slate-500">Create once, then start a fresh checklist whenever you need it.</p>
        </div>
        <Link href="/templates/new" className="btn-primary self-start sm:self-auto"><Plus className="size-4" /> New checklist</Link>
      </section>

      {params.success && <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">Changes saved successfully.</p>}
      {params.error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">Something needs your attention. Please try again.</p>}

      <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
        <section className="space-y-4">
          {activeTemplates.length === 0 ? (
            <EmptyState icon={ClipboardList} title="No templates yet" description="Create your first reusable checklist for work, gaming, maintenance, or anything else." action={<Link href="/templates/new" className="btn-primary"><Plus className="size-4" /> Create checklist</Link>} />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {activeTemplates.map((template) => (
                <article key={template.id} className="card flex flex-col p-5">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    {template.category ? <CategoryBadge name={template.category.name} color={template.category.color} /> : <span />}
                    {template.recurrence?.enabled && <span title={`Repeats ${template.recurrence.frequency.toLowerCase()}`}><Repeat2 className="size-4 text-slate-400" /></span>}
                  </div>
                  <Link href={`/templates/${template.id}`} className="font-semibold text-slate-900 hover:text-emerald-700">{template.name}</Link>
                  <p className="mt-1 line-clamp-2 min-h-10 text-sm leading-5 text-slate-500">{template.description || "No description"}</p>
                  <ul className="mt-4 space-y-1.5 text-sm text-slate-600">
                    {template.items.slice(0, 3).map((item) => <li key={item.id} className="flex items-start gap-2"><span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-slate-300" />{item.label}</li>)}
                    {template.items.length > 3 && <li className="pl-3.5 text-xs text-slate-400">+ {template.items.length - 3} more items</li>}
                  </ul>
                  <div className="mt-auto flex items-center justify-between gap-2 border-t border-slate-100 pt-4">
                    <span className="text-xs font-medium text-slate-500">{template.items.length} items</span>
                    <div className="flex items-center gap-1">
                      <Link href={`/templates/${template.id}/edit`} aria-label={`Edit ${template.name}`} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"><Pencil className="size-4" /></Link>
                      {template.runs[0] ? (
                        <Link href={`/runs/${template.runs[0].id}`} className="btn-secondary px-3 py-1.5 text-xs">Continue</Link>
                      ) : (
                        <form action={startRun.bind(null, template.id)}><button className="btn-emerald px-3 py-1.5 text-xs" type="submit"><Play className="size-3 fill-current" /> Start</button></form>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          {archivedTemplates.length > 0 && (
            <section className="space-y-3 pt-4">
              <div>
                <h2 className="text-lg font-semibold tracking-tight">Archived</h2>
                <p className="text-sm text-slate-500">Restore a template when you need it again.</p>
              </div>
              <div className="card divide-y divide-slate-100 overflow-hidden">
                {archivedTemplates.map((template) => (
                  <div key={template.id} className="flex items-center gap-3 p-4">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-slate-700">{template.name}</p>
                      <p className="text-xs text-slate-400">{template.items.length} items</p>
                    </div>
                    <form action={restoreTemplate.bind(null, template.id)}>
                      <button type="submit" className="btn-secondary px-3 py-1.5 text-xs"><ArchiveRestore className="size-3.5" /> Restore</button>
                    </form>
                  </div>
                ))}
              </div>
            </section>
          )}
        </section>

        <aside className="space-y-4">
          <div className="card p-5">
            <h2 className="font-semibold text-slate-900">Add category</h2>
            <p className="mt-1 text-xs leading-5 text-slate-500">Group related checklists together.</p>
            <form action={createCategory} className="mt-4 space-y-3">
              <div>
                <label htmlFor="category-name" className="field-label">Name</label>
                <input id="category-name" name="name" className="field" required maxLength={120} placeholder="e.g. Home" />
              </div>
              <div>
                <label htmlFor="category-color" className="field-label">Color</label>
                <select id="category-color" name="color" className="field" defaultValue="emerald">
                  <option value="emerald">Emerald</option><option value="blue">Blue</option><option value="violet">Violet</option><option value="orange">Orange</option><option value="rose">Rose</option><option value="slate">Slate</option>
                </select>
              </div>
              <button className="btn-secondary w-full" type="submit"><Plus className="size-4" /> Add category</button>
            </form>
          </div>
          <div className="card p-5">
            <h2 className="font-semibold text-slate-900">Categories</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {categories.map((category) => <CategoryBadge key={category.id} name={category.name} color={category.color} />)}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
