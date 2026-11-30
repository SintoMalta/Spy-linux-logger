import { describe, expect, it } from "vitest";
import { Prisma } from "@prisma/client";
import {
  interviewStatusLabel,
  statusForLoggedInterview,
} from "@/server/programme/interview-status";

describe("logged interview status", () => {
  it("counts a saved interview as completed when no status is sent", () => {
    expect(statusForLoggedInterview(undefined)).toBe("COMPLETED");
    expect(statusForLoggedInterview(null)).toBe("COMPLETED");
    expect(statusForLoggedInterview("")).toBe("COMPLETED");
  });

  it("keeps an explicit draft unfinished", () => {
    expect(statusForLoggedInterview("DRAFT")).toBe("DRAFT");
    expect(statusForLoggedInterview("COMPLETED")).toBe("COMPLETED");
  });

  it("rejects a status the interview record cannot store", () => {
    expect(() => statusForLoggedInterview("DONE")).toThrow(/Invalid interview status/);
  });

  it("labels completed interviews for the interviews page", () => {
    expect(interviewStatusLabel("COMPLETED")).toBe("Completed");
    expect(interviewStatusLabel("DRAFT")).toBe("Draft");
  });

  it("exposes the status column the interview log writes", () => {
    expect(Prisma.InterviewScalarFieldEnum.status).toBe("status");
  });
});
