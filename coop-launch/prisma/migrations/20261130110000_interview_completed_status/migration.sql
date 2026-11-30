-- The interview log still records a status, but the current schema dropped the column.
-- Create it when missing. Rows that existed before the column were logged talks.

DO $$ BEGIN
  CREATE TYPE "InterviewStatus" AS ENUM ('DRAFT', 'COMPLETED');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'Interview'
      AND column_name = 'status'
  ) THEN
    ALTER TABLE "Interview"
      ADD COLUMN "status" "InterviewStatus" NOT NULL DEFAULT 'DRAFT';
    UPDATE "Interview" SET "status" = 'COMPLETED';
  END IF;
END $$;
