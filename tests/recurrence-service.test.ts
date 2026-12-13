import type { Prisma } from "@prisma/client";
import { describe, expect, it, vi } from "vitest";
import { advanceRecurrenceAfterCompletion } from "../src/lib/recurrence-service";

function fakeTransaction(rule: Record<string, unknown>) {
  const update = vi.fn().mockResolvedValue(rule);
  const findUnique = vi.fn().mockResolvedValue(rule);
  const tx = {
    recurrenceRule: { findUnique, update },
  } as unknown as Prisma.TransactionClient;
  return { tx, update, findUnique };
}

describe("advanceRecurrenceAfterCompletion", () => {
  it("advances a future schedule when completed early", async () => {
    const { tx, update } = fakeTransaction({
      id: "rule-1",
      enabled: true,
      frequency: "WEEKLY",
      interval: 1,
      nextDueAt: new Date("2026-12-20T10:00:00Z"),
      anchorDay: 20,
    });

    await advanceRecurrenceAfterCompletion(tx, "template-1", "UTC", new Date("2026-12-13T10:00:00Z"));

    expect(update).toHaveBeenCalledWith({
      where: { id: "rule-1" },
      data: { nextDueAt: new Date("2026-12-27T10:00:00Z") },
    });
  });

  it("skips disabled rules", async () => {
    const { tx, update } = fakeTransaction({ id: "rule-1", enabled: false });
    await advanceRecurrenceAfterCompletion(tx, "template-1", "UTC");
    expect(update).not.toHaveBeenCalled();
  });

  it("does nothing without a template", async () => {
    const { tx, findUnique } = fakeTransaction({ id: "rule-1", enabled: true });
    await advanceRecurrenceAfterCompletion(tx, null, "UTC");
    expect(findUnique).not.toHaveBeenCalled();
  });
});
