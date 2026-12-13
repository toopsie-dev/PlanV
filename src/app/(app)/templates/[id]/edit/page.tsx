import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { updateTemplate } from "@/app/actions/planner";
import { TemplateForm } from "@/components/template-form";

export const metadata: Metadata = { title: "Edit checklist" };
export const dynamic = "force-dynamic";

export default async function EditTemplatePage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const query = await searchParams;
  const [template, categories] = await Promise.all([
    prisma.checklistTemplate.findFirst({
      where: { id, userId: user.id },
      include: { items: { orderBy: { position: "asc" } }, recurrence: true },
    }),
    prisma.category.findMany({ where: { userId: user.id }, orderBy: { name: "asc" } }),
  ]);
  if (!template) notFound();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link href={`/templates/${id}`} className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900"><ArrowLeft className="size-4" /> Back to checklist</Link>
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Edit checklist</h1>
        <p className="mt-2 text-sm text-slate-500">Changes apply to future runs. Existing history stays unchanged.</p>
      </div>
      <TemplateForm action={updateTemplate.bind(null, id)} categories={categories} template={template} items={template.items} recurrence={template.recurrence} error={query.error} submitLabel="Save changes" />
    </div>
  );
}
