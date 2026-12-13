"use server";

import { Prisma } from "@prisma/client";
import type { ItemStatus } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { toZonedTime } from "date-fns-tz";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { nextRecurrenceDate } from "@/lib/recurrence";
import { advanceRecurrenceAfterCompletion } from "@/lib/recurrence-service";
import {
  categorySchema,
  nameSchema,
  optionalNotesSchema,
  parseTemplateItems,
  templateSchema,
  timezoneSchema,
} from "@/lib/validation";

function refreshPlanner(runId?: string) {
  revalidatePath("/");
  revalidatePath("/templates");
  revalidatePath("/history");
  if (runId) revalidatePath(`/runs/${runId}`);
}

function isUniqueConstraintError(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === "P2002";
}

export async function createCategory(formData: FormData): Promise<void> {
  const user = await requireUser();
  const parsed = categorySchema.safeParse({
    name: formData.get("name"),
    color: formData.get("color") ?? "indigo",
  });

  if (!parsed.success) redirect("/templates?error=category");

  await prisma.category.upsert({
    where: { userId_name: { userId: user.id, name: parsed.data.name } },
    create: { userId: user.id, ...parsed.data },
    update: { color: parsed.data.color },
  });

  refreshPlanner();
  redirect("/templates?success=category");
}

export async function createTemplate(formData: FormData): Promise<void> {
  const user = await requireUser();
  const parsed = templateSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description") || null,
    categoryId: formData.get("categoryId") || null,
    items: parseTemplateItems(formData.get("items")),
    frequency: formData.get("frequency") || "NONE",
    interval: formData.get("interval") || 1,
    reminderDaysBefore: formData.get("reminderDaysBefore") || 0,
  });

  if (!parsed.success) redirect("/templates/new?error=validation");

  const categoryId = parsed.data.categoryId || null;
  if (categoryId) {
    const category = await prisma.category.findFirst({
      where: { id: categoryId, userId: user.id },
      select: { id: true },
    });
    if (!category) redirect("/templates/new?error=category");
  }

  const now = new Date();
  const anchorDay = toZonedTime(now, user.timezone).getDate();
  const frequency = parsed.data.frequency;
  const recurrence = frequency === "NONE"
    ? undefined
    : {
        create: {
          frequency,
          interval: parsed.data.interval,
          nextDueAt: nextRecurrenceDate(
            now,
            frequency,
            parsed.data.interval,
            user.timezone,
            anchorDay,
          ),
          anchorDay,
          reminderDaysBefore: parsed.data.reminderDaysBefore,
        },
      };

  const template = await prisma.checklistTemplate.create({
    data: {
      userId: user.id,
      categoryId,
      name: parsed.data.name,
      description: parsed.data.description,
      items: {
        create: parsed.data.items.map((label, position) => ({ label, position })),
      },
      recurrence,
    },
  });

  refreshPlanner();
  redirect(`/templates/${template.id}?success=created`);
}

export async function updateTemplate(templateId: string, formData: FormData): Promise<void> {
  const user = await requireUser();
  const existing = await prisma.checklistTemplate.findFirst({
    where: { id: templateId, userId: user.id },
    include: { recurrence: true },
  });
  if (!existing) redirect("/templates");

  const parsed = templateSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description") || null,
    categoryId: formData.get("categoryId") || null,
    items: parseTemplateItems(formData.get("items")),
    frequency: formData.get("frequency") || "NONE",
    interval: formData.get("interval") || 1,
    reminderDaysBefore: formData.get("reminderDaysBefore") || 0,
  });

  if (!parsed.success) redirect(`/templates/${templateId}/edit?error=validation`);

  const categoryId = parsed.data.categoryId || null;
  if (categoryId) {
    const category = await prisma.category.findFirst({
      where: { id: categoryId, userId: user.id },
      select: { id: true },
    });
    if (!category) redirect(`/templates/${templateId}/edit?error=category`);
  }

  const now = new Date();
  const currentAnchorDay = toZonedTime(now, user.timezone).getDate();
  const scheduleChanged =
    !existing.recurrence ||
    existing.recurrence.frequency !== parsed.data.frequency ||
    existing.recurrence.interval !== parsed.data.interval;
  const frequency = parsed.data.frequency;
  const nextDueAt = frequency !== "NONE" && scheduleChanged
    ? nextRecurrenceDate(
        now,
        frequency,
        parsed.data.interval,
        user.timezone,
        currentAnchorDay,
      )
    : existing.recurrence?.nextDueAt ?? null;
  const anchorDay = scheduleChanged
    ? currentAnchorDay
    : existing.recurrence?.anchorDay ?? currentAnchorDay;
  const recurrence = frequency === "NONE"
    ? undefined
    : {
        create: {
          templateId,
          frequency,
          interval: parsed.data.interval,
          nextDueAt,
          anchorDay,
          reminderDaysBefore: parsed.data.reminderDaysBefore,
        },
        update: {
          frequency,
          interval: parsed.data.interval,
          nextDueAt,
          anchorDay,
          reminderDaysBefore: parsed.data.reminderDaysBefore,
        },
      };

  await prisma.$transaction([
    prisma.checklistTemplate.update({
      where: { id: templateId },
      data: {
        name: parsed.data.name,
        description: parsed.data.description,
        categoryId,
      },
    }),
    prisma.templateItem.deleteMany({ where: { templateId } }),
    prisma.templateItem.createMany({
      data: parsed.data.items.map((label, position) => ({
        templateId,
        label,
        position,
      })),
    }),
    !recurrence
      ? prisma.recurrenceRule.deleteMany({ where: { templateId } })
      : prisma.recurrenceRule.upsert({
          where: { templateId },
          create: recurrence.create,
          update: recurrence.update,
        }),
  ]);

  refreshPlanner();
  redirect(`/templates/${templateId}?success=updated`);
}

export async function archiveTemplate(templateId: string): Promise<void> {
  const user = await requireUser();
  await prisma.checklistTemplate.updateMany({
    where: { id: templateId, userId: user.id },
    data: { archived: true },
  });
  refreshPlanner();
  redirect("/templates?success=archived");
}

export async function restoreTemplate(templateId: string): Promise<void> {
  const user = await requireUser();
  await prisma.checklistTemplate.updateMany({
    where: { id: templateId, userId: user.id, archived: true },
    data: { archived: false },
  });
  refreshPlanner();
  redirect("/templates?success=restored");
}

export async function startRun(templateId: string): Promise<void> {
  const user = await requireUser();
  const template = await prisma.checklistTemplate.findFirst({
    where: { id: templateId, userId: user.id, archived: false },
    include: { items: { orderBy: { position: "asc" } } },
  });
  if (!template) redirect("/templates");

  const activeRun = await prisma.checklistRun.findFirst({
    where: { userId: user.id, templateId, status: "IN_PROGRESS" },
    select: { id: true },
  });
  if (activeRun) redirect(`/runs/${activeRun.id}`);

  let run: { id: string };
  try {
    run = await prisma.$transaction(async (tx) =>
      tx.checklistRun.create({
        data: {
          userId: user.id,
          templateId,
          title: template.name,
          items: {
            create: template.items.map((item, position) => ({
              label: item.label,
              position,
            })),
          },
        },
        select: { id: true },
      }),
    );
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      const existingRun = await prisma.checklistRun.findFirst({
        where: { templateId, status: "IN_PROGRESS" },
        select: { id: true },
      });
      if (existingRun) redirect(`/runs/${existingRun.id}`);
    }
    throw error;
  }

  refreshPlanner(run.id);
  redirect(`/runs/${run.id}`);
}

export async function setRunItemStatus(formData: FormData): Promise<void> {
  const user = await requireUser();
  const itemId = nameSchema.parse(formData.get("itemId"));
  const status = nameSchema.parse(formData.get("status"));

  if (!["PENDING", "IN_PROGRESS", "COMPLETED"].includes(status)) return;

  const item = await prisma.runItem.findFirst({
    where: { id: itemId, run: { userId: user.id } },
    select: {
      id: true,
      runId: true,
      run: { select: { status: true, templateId: true } },
    },
  });
  if (!item || item.run.status === "COMPLETED") return;

  let autoCompleted = false;

  await prisma.$transaction(async (tx) => {
    await tx.runItem.update({
      where: { id: item.id },
      data: { status: status as ItemStatus },
    });

    if (status === "COMPLETED") {
      const remainingItems = await tx.runItem.count({
        where: { runId: item.runId, status: { not: "COMPLETED" } },
      });

      if (remainingItems === 0) {
        const result = await tx.checklistRun.updateMany({
          where: { id: item.runId, status: "IN_PROGRESS" },
          data: { status: "COMPLETED", completedAt: new Date() },
        });
        autoCompleted = result.count > 0;

        if (autoCompleted) {
          await advanceRecurrenceAfterCompletion(
            tx,
            item.run.templateId,
            user.timezone,
          );
        }
      }
    }
  });

  refreshPlanner(item.runId);

  if (autoCompleted) {
    redirect(`/runs/${item.runId}?success=completed`);
  }
}

export async function saveRunItemNotes(formData: FormData): Promise<void> {
  const user = await requireUser();
  const itemId = nameSchema.parse(formData.get("itemId"));
  const notes = optionalNotesSchema.parse(formData.get("notes") || null);

  const item = await prisma.runItem.findFirst({
    where: { id: itemId, run: { userId: user.id } },
    select: { id: true, runId: true, run: { select: { status: true } } },
  });
  if (!item || item.run.status === "COMPLETED") return;

  await prisma.runItem.update({ where: { id: item.id }, data: { notes } });
  refreshPlanner(item.runId);
}

export async function completeRun(runId: string): Promise<void> {
  const user = await requireUser();
  const run = await prisma.checklistRun.findFirst({
    where: { id: runId, userId: user.id },
    select: { id: true, status: true, templateId: true },
  });
  if (!run) redirect("/");
  if (run.status === "COMPLETED") redirect(`/runs/${runId}?success=completed`);

  const completed = await prisma.$transaction(
    async (tx) => {
      const incompleteItems = await tx.runItem.count({
        where: { runId, status: { not: "COMPLETED" } },
      });
      if (incompleteItems > 0) return false;

      const result = await tx.checklistRun.updateMany({
        where: { id: runId, status: "IN_PROGRESS" },
        data: { status: "COMPLETED", completedAt: new Date() },
      });
      if (result.count === 0) return false;

      await advanceRecurrenceAfterCompletion(tx, run.templateId, user.timezone);
      return true;
    },
    { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
  );

  if (!completed) redirect(`/runs/${runId}?error=complete-all`);

  refreshPlanner(runId);
  redirect(`/runs/${runId}?success=completed`);
}

export async function saveProfile(formData: FormData): Promise<void> {
  const user = await requireUser();
  const name = nameSchema.parse(formData.get("name"));
  const timezone = timezoneSchema.parse(formData.get("timezone") ?? user.timezone);

  await prisma.user.update({
    where: { id: user.id },
    data: { name, timezone },
  });
  revalidatePath("/settings");
  revalidatePath("/");
  redirect("/settings?success=profile");
}
