import { describe, expect, it } from "vitest";
import { Prisma } from "@prisma/client";
import { DomainError } from "@/server/programme/task-service";
import {
  founderActionCreateData,
  parseFounderActionKind,
} from "@/server/programme/founder-actions";

describe("founder ask kind", () => {
  it("stores the ask type on create", () => {
    expect(
      founderActionCreateData({
        title: "  Call intro  ",
        detail: "  Malta contractor  ",
        kind: "INTRODUCTION",
        assigneeId: "founder-1",
        createdById: "coord-1",
      }),
    ).toEqual({
      title: "Call intro",
      detail: "Malta contractor",
      kind: "INTRODUCTION",
      assigneeId: "founder-1",
      createdById: "coord-1",
      status: "OPEN",
    });
  });

  it("defaults a missing type to other", () => {
    expect(parseFounderActionKind(undefined)).toBe("OTHER");
    expect(parseFounderActionKind("")).toBe("OTHER");
    expect(
      founderActionCreateData({
        title: "Ask",
        assigneeId: "founder-1",
        createdById: "coord-1",
      }).kind,
    ).toBe("OTHER");
  });

  it("rejects an ask type that is not recognised", () => {
    expect(() => parseFounderActionKind("REGISTRATION_SUBMITTED")).toThrow(DomainError);
  });

  it("exposes the kind column the founder ask create route writes", () => {
    expect(Prisma.FounderActionRequestScalarFieldEnum.kind).toBe("kind");
  });
});
