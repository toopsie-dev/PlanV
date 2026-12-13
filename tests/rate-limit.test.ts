import { describe, expect, it } from "vitest";
import { rateLimit, requestClientKey } from "../src/lib/rate-limit";

describe("rateLimit", () => {
  it("allows requests up to the limit", () => {
    const key = `test-${Date.now()}-${Math.random()}`;
    expect(rateLimit(key, 2, 1000, 100)).toBe(true);
    expect(rateLimit(key, 2, 1000, 200)).toBe(true);
    expect(rateLimit(key, 2, 1000, 300)).toBe(false);
  });

  it("resets after the window", () => {
    const key = `test-${Date.now()}-${Math.random()}`;
    expect(rateLimit(key, 1, 1000, 100)).toBe(true);
    expect(rateLimit(key, 1, 1000, 200)).toBe(false);
    expect(rateLimit(key, 1, 1000, 1200)).toBe(true);
  });
});

describe("requestClientKey", () => {
  it("uses the first forwarded address", () => {
    expect(requestClientKey("203.0.113.1, 10.0.0.1")).toBe("203.0.113.1");
  });

  it("falls back to local", () => {
    expect(requestClientKey(null)).toBe("local");
  });
});
