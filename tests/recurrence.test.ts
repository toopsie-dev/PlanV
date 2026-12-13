import { describe, expect, it } from "vitest";
import {
  completionPercentage,
  isDueSoon,
  nextRecurrenceDate,
  zonedDayBounds,
} from "../src/lib/recurrence";

describe("nextRecurrenceDate", () => {
  it("adds daily intervals", () => {
    expect(nextRecurrenceDate(new Date("2026-12-13T10:00:00Z"), "DAILY", 2, "UTC").toISOString()).toBe("2026-12-15T10:00:00.000Z");
  });

  it("adds weekly intervals", () => {
    expect(nextRecurrenceDate(new Date("2026-12-13T10:00:00Z"), "WEEKLY", 1, "UTC").toISOString()).toBe("2026-12-20T10:00:00.000Z");
  });

  it("clamps monthly dates when needed", () => {
    expect(nextRecurrenceDate(new Date("2026-01-31T10:00:00Z"), "MONTHLY", 1, "UTC", 31).toISOString()).toBe("2026-02-28T10:00:00.000Z");
  });

  it("preserves the monthly anchor after a short month", () => {
    const february = nextRecurrenceDate(new Date("2026-01-31T10:00:00Z"), "MONTHLY", 1, "UTC", 31);
    expect(nextRecurrenceDate(february, "MONTHLY", 1, "UTC", 31).toISOString()).toBe("2026-03-31T10:00:00.000Z");
  });

  it("calculates recurrence in the requested timezone", () => {
    const result = nextRecurrenceDate(new Date("2026-12-13T10:00:00Z"), "DAILY", 1, "Asia/Manila");
    expect(result.toISOString()).toBe("2026-12-14T10:00:00.000Z");
  });
});

describe("isDueSoon", () => {
  const now = new Date("2026-12-13T10:00:00Z");

  it("includes dates inside the reminder window", () => {
    expect(isDueSoon(new Date("2026-12-18T10:00:00Z"), 5, now, "UTC")).toBe(true);
  });

  it("excludes dates outside the reminder window", () => {
    expect(isDueSoon(new Date("2026-12-20T10:00:00Z"), 5, now, "UTC")).toBe(false);
  });

  it("handles missing dates", () => {
    expect(isDueSoon(null, 5, now, "UTC")).toBe(false);
  });
});

describe("zonedDayBounds", () => {
  it("returns local midnight boundaries for a timezone", () => {
    const { start, end } = zonedDayBounds(new Date("2026-12-13T10:00:00Z"), "Asia/Manila");
    expect(start.toISOString()).toBe("2026-12-12T16:00:00.000Z");
    expect(end.toISOString()).toBe("2026-12-13T16:00:00.000Z");
  });
});

describe("completionPercentage", () => {
  it("returns a rounded percentage", () => {
    expect(completionPercentage(2, 3)).toBe(67);
  });

  it("handles empty checklists", () => {
    expect(completionPercentage(0, 0)).toBe(0);
  });
});
