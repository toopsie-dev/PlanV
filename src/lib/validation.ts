import { z } from "zod";

export const emailSchema = z.string().trim().toLowerCase().email().max(254);
export const passwordSchema = z.string().min(8).max(128);
export const nameSchema = z.string().trim().min(1).max(120);
export const optionalNotesSchema = z.string().trim().max(4000).optional().nullable();
export const timezoneSchema = z.string().trim().min(1).max(100).refine((value) => {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: value }).format();
    return true;
  } catch {
    return false;
  }
}, "Invalid timezone.");

export const categorySchema = z.object({
  name: nameSchema,
  color: z.enum(["blue", "violet", "orange", "emerald", "rose", "slate", "indigo"]).default("indigo"),
});

export const templateSchema = z.object({
  name: nameSchema,
  description: optionalNotesSchema,
  categoryId: z.string().trim().optional().nullable(),
  items: z.array(nameSchema).min(1).max(100),
  frequency: z.enum(["NONE", "DAILY", "WEEKLY", "MONTHLY", "CUSTOM_DAYS"]),
  interval: z.coerce.number().int().min(1).max(365).default(1),
  reminderDaysBefore: z.coerce.number().int().min(0).max(90).default(1),
});

export function parseTemplateItems(value: FormDataEntryValue | null): string[] {
  if (typeof value !== "string" || !value.trim()) return [];

  const trimmed = value.trim();
  if (trimmed.startsWith("[")) {
    try {
      const parsed: unknown = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        return parsed
          .filter((item): item is string => typeof item === "string")
          .map((item) => item.trim())
          .filter(Boolean);
      }
    } catch {
      return [];
    }
  }

  // Backward compatibility for any older newline-separated submissions.
  return value
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);
}
