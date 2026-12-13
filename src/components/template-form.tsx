import type { ChecklistTemplate, Category, RecurrenceRule } from "@prisma/client";
import { Save } from "lucide-react";
import { ChecklistItemManager } from "@/components/checklist-item-manager";

export function TemplateForm({
  action,
  categories,
  template,
  items,
  recurrence,
  error,
  submitLabel,
}: {
  action: (formData: FormData) => Promise<void>;
  categories: Category[];
  template?: ChecklistTemplate;
  items?: { label: string }[];
  recurrence?: RecurrenceRule | null;
  error?: string;
  submitLabel: string;
}) {
  return (
    <form action={action} className="space-y-6">
      {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">Please check the form fields and try again.</p>}
      <div className="card space-y-5 p-5 sm:p-6">
        <div>
          <label htmlFor="name" className="field-label">Checklist name</label>
          <input id="name" name="name" className="field" required maxLength={120} defaultValue={template?.name} placeholder="e.g. Motorcycle PMS and Deep Clean" />
        </div>
        <div>
          <label htmlFor="description" className="field-label">Description <span className="font-normal text-slate-400">(optional)</span></label>
          <textarea id="description" name="description" className="field min-h-24 resize-y" maxLength={4000} defaultValue={template?.description ?? ""} placeholder="What is this checklist for?" />
        </div>
        <div>
          <label htmlFor="categoryId" className="field-label">Category</label>
          <select id="categoryId" name="categoryId" className="field" defaultValue={template?.categoryId ?? ""}>
            <option value="">No category</option>
            {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
          </select>
        </div>
        <div>
          <span className="field-label">Checklist items</span>
          <ChecklistItemManager key={template?.id ?? "new"} initialItems={items?.map((item) => item.label)} />
        </div>
      </div>

      <div className="card space-y-5 p-5 sm:p-6">
        <div>
          <h2 className="font-semibold text-slate-900">Repeat schedule</h2>
          <p className="mt-1 text-sm text-slate-500">Optional. Recurring checklists appear as reminders when due.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="frequency" className="field-label">Frequency</label>
            <select id="frequency" name="frequency" className="field" defaultValue={recurrence?.frequency ?? "NONE"}>
              <option value="NONE">No recurrence</option>
              <option value="DAILY">Daily</option>
              <option value="WEEKLY">Weekly</option>
              <option value="MONTHLY">Monthly</option>
              <option value="CUSTOM_DAYS">Every X days</option>
            </select>
          </div>
          <div>
            <label htmlFor="interval" className="field-label">Interval</label>
            <input id="interval" name="interval" type="number" min={1} max={365} className="field" defaultValue={recurrence?.interval ?? 1} />
            <p className="mt-1 text-xs text-slate-500">Used for daily, weekly, monthly, or custom-day schedules.</p>
          </div>
          <div>
            <label htmlFor="reminderDaysBefore" className="field-label">Remind days before due</label>
            <input id="reminderDaysBefore" name="reminderDaysBefore" type="number" min={0} max={90} className="field" defaultValue={recurrence?.reminderDaysBefore ?? 1} />
          </div>
        </div>
      </div>

      <div className="flex items-center justify-end gap-3">
        <a href={template ? `/templates/${template.id}` : "/templates"} className="btn-secondary">Cancel</a>
        <button type="submit" className="btn-primary"><Save className="size-4" /> {submitLabel}</button>
      </div>
    </form>
  );
}
