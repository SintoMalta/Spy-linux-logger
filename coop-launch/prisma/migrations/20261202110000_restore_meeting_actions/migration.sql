-- Creating or updating a meeting writes Meeting.actions. The init
-- migration created the table without that column, so Prisma rejected
-- every save. Add it only when missing (acceptance SQL already includes it).

ALTER TABLE "Meeting" ADD COLUMN IF NOT EXISTS "actions" TEXT NOT NULL DEFAULT '';
