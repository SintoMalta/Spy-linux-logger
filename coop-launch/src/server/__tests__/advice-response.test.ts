import { describe, expect, it } from "vitest";
import { Prisma } from "@prisma/client";
import { DomainError } from "@/server/programme/task-service";
import {
  adviceUpdateData,
  parseAdviceFollowUpDate,
} from "@/server/governance/advice";

describe("advice response fields", () => {
  const now = new Date("2026-12-03T11:00:00.000Z");

  it("stores the reply and the follow-up date", () => {
    expect(
      adviceUpdateData({
        status: "IN_PROGRESS",
        responseNotes: "Ask the lawyer to review the statute",
        followUpDate: "2030-01-15",
      }),
    ).toEqual({
      category: undefined,
      title: undefined,
      body: undefined,
      status: "IN_PROGRESS",
      responseNotes: "Ask the lawyer to review the statute",
      followUpDate: new Date("2030-01-15"),
      deletedAt: undefined,
    });
  });

  it("does not clear a reply or a date when the update does not mention them", () => {
    expect(adviceUpdateData({ title: "Renamed" })).toEqual({
      category: undefined,
      title: "Renamed",
      body: undefined,
      status: undefined,
      deletedAt: undefined,
    });
  });

  it("clears the follow-up date when the update sends null", () => {
    expect(adviceUpdateData({ followUpDate: null }).followUpDate).toBeNull();
  });

  it("rejects a follow-up date that is not a date", () => {
    expect(() => parseAdviceFollowUpDate("not-a-date")).toThrow(DomainError);
  });

  it("soft-deletes only when asked", () => {
    expect(adviceUpdateData({ softDelete: true, now }).deletedAt).toEqual(now);
    expect(adviceUpdateData({ status: "ACCEPTED" }).deletedAt).toBeUndefined();
  });

  it("exposes the columns the advice update route writes", () => {
    expect(Prisma.AdviceItemScalarFieldEnum.responseNotes).toBe("responseNotes");
    expect(Prisma.AdviceItemScalarFieldEnum.followUpDate).toBe("followUpDate");
  });
});
