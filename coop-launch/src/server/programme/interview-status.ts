export const INTERVIEW_DRAFT = "DRAFT" as const;
export const INTERVIEW_COMPLETED = "COMPLETED" as const;

export type InterviewLogStatus = typeof INTERVIEW_DRAFT | typeof INTERVIEW_COMPLETED;

/**
 * Saving a discovery interview records a talk that already happened.
 * Keep DRAFT only when the caller asks to leave it unfinished.
 */
export function statusForLoggedInterview(status?: string | null): InterviewLogStatus {
  if (status == null || status === "") return INTERVIEW_COMPLETED;
  if (status === INTERVIEW_DRAFT || status === INTERVIEW_COMPLETED) return status;
  throw new Error(`Invalid interview status: ${status}`);
}

export function interviewStatusLabel(status: string): string {
  return status === INTERVIEW_COMPLETED ? "Completed" : "Draft";
}
