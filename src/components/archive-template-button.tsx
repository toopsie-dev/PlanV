"use client";

import { Archive } from "lucide-react";
import { archiveTemplate } from "@/app/actions/planner";

export function ArchiveTemplateButton({ templateId, name }: { templateId: string; name: string }) {
  return (
    <form
      action={archiveTemplate.bind(null, templateId)}
      onSubmit={(event) => {
        if (!window.confirm(`Archive “${name}”? You can restore it later from Templates.`)) {
          event.preventDefault();
        }
      }}
    >
      <button type="submit" className="inline-flex items-center gap-2 text-xs font-medium text-slate-400 hover:text-rose-600">
        <Archive className="size-3.5" /> Archive template
      </button>
    </form>
  );
}
