type Bucket = {
  count: number;
  resetAt: number;
};

const globalForRateLimit = globalThis as unknown as {
  plannerRateLimit?: Map<string, Bucket>;
};

const buckets = globalForRateLimit.plannerRateLimit ?? new Map<string, Bucket>();
globalForRateLimit.plannerRateLimit = buckets;

export function rateLimit(
  key: string,
  limit = 10,
  windowMs = 15 * 60 * 1000,
  now = Date.now(),
): boolean {
  if (buckets.size > 1000) {
    for (const [bucketKey, bucket] of buckets) {
      if (bucket.resetAt <= now) buckets.delete(bucketKey);
    }
  }

  const existing = buckets.get(key);
  if (!existing || existing.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }

  if (existing.count >= limit) return false;
  existing.count += 1;
  return true;
}

export function requestClientKey(forwardedFor: string | null): string {
  return forwardedFor?.split(",")[0]?.trim() || "local";
}
