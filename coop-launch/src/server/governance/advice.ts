import type { AdviceStatus } from "@prisma/client";
import { DomainError } from "@/server/programme/task-service";

export function adviceUpdateData(input: {
  category?: string;
  title?: string;
  body?: string;
  status?: AdviceStatus;
  responseNotes?: string;
  followUpDate?: string | null;
  softDelete?: boolean;
  now?: Date;
}) {
  return {
    category: input.category,
    title: input.title,
    body: input.body,
    status: input.status,
    ...(input.responseNotes !== undefined
      ? { responseNotes: input.responseNotes }
      : {}),
    ...(input.followUpDate !== undefined
      ? { followUpDate: parseAdviceFollowUpDate(input.followUpDate) }
      : {}),
    deletedAt: input.softDelete ? (input.now ?? new Date()) : undefined,
  };
}

export function parseAdviceFollowUpDate(value: string | null): Date | null {
  if (value === null || value === "") return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new DomainError("VALIDATION", "Follow-up date is not a date");
  }
  return date;
}
