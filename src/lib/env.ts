import { timingSafeEqual } from "node:crypto";

const INSECURE_VALUES = new Set([
  "replace-with-a-long-random-secret",
  "replace-with-another-random-secret",
  "change-me",
  "changeme",
  "secret",
  "password",
]);

function requireSecret(name: "AUTH_SECRET" | "CRON_SECRET"): string {
  const value = process.env[name];
  if (!value || value.length < 32 || INSECURE_VALUES.has(value.toLowerCase())) {
    throw new Error(`${name} must be set to a secure random value of at least 32 characters.`);
  }
  return value;
}

export function getAuthSecret(): string {
  return requireSecret("AUTH_SECRET");
}

export function getCronSecret(): string {
  return requireSecret("CRON_SECRET");
}

export function safeSecretEqual(provided: string, expected: string): boolean {
  const providedBuffer = Buffer.from(provided);
  const expectedBuffer = Buffer.from(expected);
  return (
    providedBuffer.length === expectedBuffer.length &&
    timingSafeEqual(providedBuffer, expectedBuffer)
  );
}
