export const FOUNDER_ACTION_KINDS = [
  "INTRODUCTION",
  "CONTACT",
  "ANSWER",
  "REVIEW_CANDIDATE",
  "REVIEW_FINDING",
  "ATTEND",
  "APPROVE",
  "OTHER",
] as const;

export type FounderActionKindName = (typeof FOUNDER_ACTION_KINDS)[number];

const KIND_LABELS: Record<FounderActionKindName, string> = {
  INTRODUCTION: "Introduction",
  CONTACT: "Contact",
  ANSWER: "Answer",
  REVIEW_CANDIDATE: "Review a candidate",
  REVIEW_FINDING: "Review a finding",
  ATTEND: "Attend",
  APPROVE: "Approve",
  OTHER: "Other",
};

export function isFounderActionKind(value: string): value is FounderActionKindName {
  return (FOUNDER_ACTION_KINDS as readonly string[]).includes(value);
}

export function plainFounderActionKind(value: string) {
  return isFounderActionKind(value) ? KIND_LABELS[value] : value;
}
