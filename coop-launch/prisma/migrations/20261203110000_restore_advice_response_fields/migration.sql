-- Updating an advice item writes AdviceItem.responseNotes and
-- AdviceItem.followUpDate. The init migration created the table without
-- those columns, so Prisma rejected the save. Add them only when missing
-- (acceptance SQL already includes them).

ALTER TABLE "AdviceItem" ADD COLUMN IF NOT EXISTS "responseNotes" TEXT NOT NULL DEFAULT '';
ALTER TABLE "AdviceItem" ADD COLUMN IF NOT EXISTS "followUpDate" TIMESTAMP(3);
