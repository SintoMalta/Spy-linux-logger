import { describe, expect, it } from "vitest";
import { Prisma } from "@prisma/client";
import { meetingCreateData, meetingUpdateData } from "@/server/governance/meeting";

describe("meeting actions", () => {
  it("stores an empty actions note when the caller omits one", () => {
    const when = new Date("2026-12-02T09:00:00.000Z");
    expect(
      meetingCreateData({
        title: "Week 1 kick-off",
        scheduledAt: when,
        location: "Online",
        notes: "Seed meeting",
      }),
    ).toEqual({
      title: "Week 1 kick-off",
      scheduledAt: when,
      location: "Online",
      notes: "Seed meeting",
      actions: "",
    });
  });

  it("keeps the actions text that was typed", () => {
    const when = new Date("2026-12-02T09:00:00.000Z");
    expect(
      meetingCreateData({
        title: "Adviser call",
        scheduledAt: when,
        actions: "Send the statute draft",
      }).actions,
    ).toBe("Send the statute draft");
  });

  it("does not clear actions on an update that did not mention them", () => {
    expect(meetingUpdateData({ title: "Renamed" })).toEqual({
      title: "Renamed",
      scheduledAt: undefined,
      location: undefined,
      notes: undefined,
      deletedAt: undefined,
    });
    expect(meetingUpdateData({ actions: "Call the founder" }).actions).toBe(
      "Call the founder",
    );
  });

  it("exposes Meeting.actions, which the meetings route writes", () => {
    expect(Prisma.MeetingScalarFieldEnum.actions).toBe("actions");
  });
});
