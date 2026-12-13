import { formatInTimeZone } from "date-fns-tz";

export function formatDate(
  date: Date | string | null | undefined,
  timezone = "Asia/Manila",
): string {
  if (!date) return "No date";
  return formatInTimeZone(new Date(date), timezone, "MMM d, yyyy");
}

export function titleCase(value: string): string {
  return value
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}
