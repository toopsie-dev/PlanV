import type { Prisma } from "@prisma/client";
import { nextRecurrenceDate } from "./recurrence";

export async function advanceRecurrenceAfterCompletion(
  tx: Prisma.TransactionClient,
  templateId: string | null,
  timezone: string,
  now = new Date(),
): Promise<void> {
  if (!templateId) return;

  const rule = await tx.recurrenceRule.findUnique({ where: { templateId } });
  if (!rule?.enabled) return;

  let nextDueAt = nextRecurrenceDate(
    rule.nextDueAt ?? now,
    rule.frequency,
    rule.interval,
    timezone,
    rule.anchorDay,
  );
  let iterations = 0;

  while (nextDueAt <= now && iterations < 100) {
    nextDueAt = nextRecurrenceDate(
      nextDueAt,
      rule.frequency,
      rule.interval,
      timezone,
      rule.anchorDay,
    );
    iterations += 1;
  }

  if (nextDueAt.getTime() !== rule.nextDueAt?.getTime()) {
    await tx.recurrenceRule.update({
      where: { id: rule.id },
      data: { nextDueAt },
    });
  }
}
