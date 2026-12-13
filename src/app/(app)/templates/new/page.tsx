import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { createTemplate } from "@/app/actions/planner";
import { TemplateForm } from "@/components/template-form";

export const metadata: Metadata = { title: "New checklist" };
export const dynamic = "force-dynamic";

export default async function NewTemplatePage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const user = await requireUser();
  const [categories, params] = await Promise.all([
    prisma.category.findMany({ where: { userId: user.id }, orderBy: { name: "asc" } }),
    searchParams,
  ]);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link href="/templates" className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900"><ArrowLeft className="size-4" /> Back to templates</Link>
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Create a checklist</h1>
        <p className="mt-2 text-sm text-slate-500">Build a reusable template for anything you do repeatedly.</p>
      </div>
      <TemplateForm action={createTemplate} categories={categories} error={params.error} submitLabel="Create checklist" />
    </div>
  );
}
