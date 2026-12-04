-- Creating a founder ask records FounderActionRequest.kind. The init
-- migration created the table without that column, so Prisma rejected any
-- write that set the ask type (and the create route stopped sending it).
-- Add the enum and column only when missing (acceptance SQL already
-- includes them).

DO $$ BEGIN
  CREATE TYPE "FounderActionKind" AS ENUM (
    'INTRODUCTION',
    'CONTACT',
    'ANSWER',
    'REVIEW_CANDIDATE',
    'REVIEW_FINDING',
    'ATTEND',
    'APPROVE',
    'OTHER'
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

ALTER TABLE "FounderActionRequest"
  ADD COLUMN IF NOT EXISTS "kind" "FounderActionKind" NOT NULL DEFAULT 'OTHER';
