CREATE TABLE "AppState" (
    "id" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "AppState_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "User" ADD COLUMN "timezone" TEXT NOT NULL DEFAULT 'Asia/Manila';

ALTER TABLE "RecurrenceRule" ADD COLUMN "anchorDay" INTEGER;
UPDATE "RecurrenceRule"
SET "anchorDay" = EXTRACT(DAY FROM ("nextDueAt" AT TIME ZONE 'Asia/Manila'))
WHERE "nextDueAt" IS NOT NULL;

DROP TABLE "Attachment";

ALTER TABLE "ChecklistRun" DROP COLUMN "notes";
ALTER TABLE "ChecklistRun" DROP COLUMN "odometer";
ALTER TABLE "ChecklistRun" DROP COLUMN "cost";

CREATE UNIQUE INDEX "ChecklistRun_one_active_per_template"
ON "ChecklistRun" ("templateId")
WHERE "status" = 'IN_PROGRESS' AND "templateId" IS NOT NULL;
