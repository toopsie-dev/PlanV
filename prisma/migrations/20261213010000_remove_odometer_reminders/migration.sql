-- Remove mileage-based recurrence before narrowing the enum.
DELETE FROM "RecurrenceRule" WHERE "frequency" = 'ODOMETER';

ALTER TABLE "User" DROP COLUMN "currentOdometer";
ALTER TABLE "RecurrenceRule" DROP COLUMN "odometerInterval";
ALTER TABLE "RecurrenceRule" DROP COLUMN "lastOdometer";

CREATE TYPE "RecurrenceFrequency_new" AS ENUM ('DAILY', 'WEEKLY', 'MONTHLY', 'CUSTOM_DAYS');

ALTER TABLE "RecurrenceRule"
  ALTER COLUMN "frequency" TYPE "RecurrenceFrequency_new"
  USING ("frequency"::text::"RecurrenceFrequency_new");

DROP TYPE "RecurrenceFrequency";
ALTER TYPE "RecurrenceFrequency_new" RENAME TO "RecurrenceFrequency";
