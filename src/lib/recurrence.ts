import type { RecurrenceFrequency } from "@prisma/client";
import { addDays, addMonths, addWeeks, setDate, startOfDay } from "date-fns";
import { fromZonedTime, toZonedTime } from "date-fns-tz";

export function nextRecurrenceDate(
  from: Date,
  frequency: RecurrenceFrequency,
  interval: number,
  timezone = "Asia/Manila",
  anchorDay?: number | null,
): Date {
  const zoned = toZonedTime(from, timezone);
  const safeInterval = Math.max(1, Math.trunc(interval));
  let next: Date;

  switch (frequency) {
    case "DAILY":
      next = addDays(zoned, safeInterval);
      break;
    case "WEEKLY":
      next = addWeeks(zoned, safeInterval);
      break;
    case "MONTHLY": {
      const targetMonth = addMonths(setDate(zoned, 1), safeInterval);
      const lastDay = new Date(
        targetMonth.getFullYear(),
        targetMonth.getMonth() + 1,
        0,
      ).getDate();
      next = setDate(targetMonth, Math.min(anchorDay ?? zoned.getDate(), lastDay));
      break;
    }
    case "CUSTOM_DAYS":
      next = addDays(zoned, safeInterval);
      break;
  }

  return fromZonedTime(next, timezone);
}

export function isDueSoon(
  dueAt: Date | null,
  reminderDaysBefore: number,
  now = new Date(),
  timezone = "Asia/Manila",
): boolean {
  if (!dueAt) return false;

  const dueDay = startOfDay(toZonedTime(dueAt, timezone));
  const reminderWindow = addDays(
    startOfDay(toZonedTime(now, timezone)),
    Math.max(0, reminderDaysBefore),
  );

  return dueDay <= reminderWindow;
}

export function zonedDayBounds(now = new Date(), timezone = "Asia/Manila") {
  const zonedNow = toZonedTime(now, timezone);
  const start = fromZonedTime(startOfDay(zonedNow), timezone);
  const end = fromZonedTime(startOfDay(addDays(zonedNow, 1)), timezone);
  return { start, end };
}

export function completionPercentage(completed: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((completed / total) * 100);
}
