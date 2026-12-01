-- Listing suppliers includes discussions, and logging a talk writes
-- SupplierDiscussion. The acceptance migration created the table; the
-- current schema dropped the model, so Prisma rejected every list and save.

CREATE TABLE IF NOT EXISTS "SupplierDiscussion" (
    "id" TEXT NOT NULL,
    "supplierId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "occurredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SupplierDiscussion_pkey" PRIMARY KEY ("id")
);

DO $$ BEGIN
  ALTER TABLE "SupplierDiscussion"
    ADD CONSTRAINT "SupplierDiscussion_supplierId_fkey"
    FOREIGN KEY ("supplierId") REFERENCES "Supplier"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  ALTER TABLE "SupplierDiscussion"
    ADD CONSTRAINT "SupplierDiscussion_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;
