import { describe, expect, it } from "vitest";
import { Prisma } from "@prisma/client";
import { supplierDiscussionData } from "@/server/economic/supplier-discussion";

describe("supplier discussion", () => {
  it("stores the talk on the supplier and the person who logged it", () => {
    expect(supplierDiscussionData("sup-1", "user-1", "Called about cement lead times")).toEqual({
      supplierId: "sup-1",
      userId: "user-1",
      summary: "Called about cement lead times",
    });
  });

  it("exposes the SupplierDiscussion model the suppliers route reads and writes", () => {
    expect(Prisma.SupplierDiscussionScalarFieldEnum.supplierId).toBe("supplierId");
    expect(Prisma.SupplierDiscussionScalarFieldEnum.userId).toBe("userId");
    expect(Prisma.SupplierDiscussionScalarFieldEnum.summary).toBe("summary");
  });
});
