import { afterEach, describe, expect, it } from "vitest";
import { getAuthSecret, getCronSecret, safeSecretEqual } from "../src/lib/env";

const originalAuthSecret = process.env.AUTH_SECRET;
const originalCronSecret = process.env.CRON_SECRET;

afterEach(() => {
  if (originalAuthSecret === undefined) delete process.env.AUTH_SECRET;
  else process.env.AUTH_SECRET = originalAuthSecret;
  if (originalCronSecret === undefined) delete process.env.CRON_SECRET;
  else process.env.CRON_SECRET = originalCronSecret;
});

describe("environment secret validation", () => {
  it("rejects placeholder auth secrets", () => {
    process.env.AUTH_SECRET = "replace-with-a-long-random-secret";
    expect(() => getAuthSecret()).toThrow();
  });

  it("rejects short cron secrets", () => {
    process.env.CRON_SECRET = "change-me";
    expect(() => getCronSecret()).toThrow();
  });

  it("accepts secure random values", () => {
    process.env.AUTH_SECRET = "a".repeat(64);
    process.env.CRON_SECRET = "b".repeat(64);
    expect(getAuthSecret()).toBe("a".repeat(64));
    expect(getCronSecret()).toBe("b".repeat(64));
  });
});

describe("safeSecretEqual", () => {
  it("compares equal values", () => {
    expect(safeSecretEqual("Bearer secret", "Bearer secret")).toBe(true);
  });

  it("rejects different values", () => {
    expect(safeSecretEqual("Bearer secret", "Bearer other")).toBe(false);
  });
});
